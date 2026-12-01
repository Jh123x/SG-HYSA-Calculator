#!/usr/bin/env node
/**
 * Narration helper for the walkthrough capture pipeline.
 *
 * Preferred provider: Microsoft Edge's neural TTS (`@andresaya/edge-tts`),
 * which needs no API key and produces a much more natural voice than the
 * macOS system voices. The audio is generated once at capture time and
 * committed, so production visitors never need a TTS service.
 *
 * Fallbacks: macOS `say` + `afconvert`, Linux `espeak-ng`, then a silent WAV.
 * Set `WALKTHROUGH_TTS_PROVIDER=system` to skip the network provider.
 * Set `WALKTHROUGH_TTS_VOICE` to change the Edge voice
 * (default: en-SG-LunaNeural).
 */

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EdgeTTS } from "@andresaya/edge-tts";

const PROVIDER = process.env.WALKTHROUGH_TTS_PROVIDER ?? "edge";
const EDGE_VOICE = process.env.WALKTHROUGH_TTS_VOICE ?? "en-SG-LunaNeural";
const SAY_VOICE = process.env.WALKTHROUGH_SAY_VOICE ?? "Samantha";
const EDGE_TIMEOUT_MS = 30_000;

function hasCommand(command) {
  try {
    execFileSync("which", [command], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function estimateMs(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(12_000, Math.max(2_200, Math.round((words / 2.55) * 1000) + 700));
}

function wavDurationMs(path) {
  const buffer = readFileSync(path);
  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === "fmt ") byteRate = buffer.readUInt32LE(offset + 16);
    if (id === "data") {
      dataSize = size;
      break;
    }
    offset += 8 + size + (size % 2);
  }
  if (byteRate > 0 && dataSize > 0) return Math.round((dataSize / byteRate) * 1000);
  return estimateMs("");
}

function writeSilentWav(path, durationMs) {
  const sampleRate = 16_000;
  const samples = Math.max(1, Math.round((durationMs / 1000) * sampleRate));
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataSize, 40);
  writeFileSync(path, buffer);
  return durationMs;
}

function parseAfinfo(output) {
  const match = output.match(/estimated duration:\s*([\d.]+)\s*sec/i);
  if (!match) return null;
  return Math.round(Number(match[1]) * 1000);
}

function systemEngine() {
  if (process.platform === "darwin" && hasCommand("say") && hasCommand("afconvert")) {
    return "say";
  }
  if (hasCommand("espeak-ng")) return "espeak-ng";
  return "silent";
}

/** Human-readable provider description for the capture log. */
export function ttsEngine() {
  return PROVIDER === "system" ? systemEngine() : `edge-tts (${EDGE_VOICE})`;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function synthesizeWithEdge(text, outDir, safeId) {
  if (PROVIDER === "system") return null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const tts = new EdgeTTS();
      const result = await tts.generate(text, EDGE_VOICE, {
        timeout: EDGE_TIMEOUT_MS,
      });
      const fileName = `${safeId}.mp3`;
      writeFileSync(join(outDir, fileName), Buffer.from(result.audio));
      return {
        fileName,
        durationMs:
          Math.round((result.duration ?? 0) * 1000) || estimateMs(text),
        engine: `edge-tts (${EDGE_VOICE})`,
      };
    } catch (error) {
      const message = error.message.split("\n")[0];
      const rateLimited = /429|rate.?limit|too many/i.test(message);
      if (rateLimited && attempt < 2) {
        const wait = 2_000 * (attempt + 1);
        console.warn(
          `  edge-tts rate-limited "${safeId}"; retrying in ${wait / 1000}s`,
        );
        await sleep(wait);
        continue;
      }
      console.warn(
        `  warning: edge-tts failed for "${safeId}" (${message}); falling back to local TTS`,
      );
      return null;
    }
  }

  return null;
}

/**
 * Synthesize one step's narration.
 *
 * @param {{ text: string, outDir: string, id: string }} options
 * @returns {Promise<{ fileName: string, durationMs: number, engine: string }>}
 */
export async function synthesize({ text, outDir, id }) {
  const safeId = id.replace(/[^a-z0-9_-]/gi, "-");

  const edgeResult = await synthesizeWithEdge(text, outDir, safeId);
  if (edgeResult) return edgeResult;

  const engine = systemEngine();
  const tmp = mkdtempSync(join(tmpdir(), "hysa-tts-"));

  try {
    if (engine === "say") {
      const aiff = join(tmp, "speech.aiff");
      const out = join(outDir, `${safeId}.m4a`);
      try {
        execFileSync("say", ["-v", SAY_VOICE, "-r", "180", "-o", aiff, text], {
          stdio: "ignore",
        });
      } catch {
        // Unknown voice on this Mac — fall back to the default voice.
        execFileSync("say", ["-r", "180", "-o", aiff, text], { stdio: "ignore" });
      }
      execFileSync(
        "afconvert",
        ["-f", "m4af", "-d", "aac", "-b", "64000", aiff, out],
        { stdio: "ignore" },
      );
      let durationMs = null;
      try {
        const info = execFileSync("afinfo", [out], { encoding: "utf8" });
        durationMs = parseAfinfo(info);
      } catch {
        // ignore — estimate below
      }
      return {
        fileName: `${safeId}.m4a`,
        durationMs: durationMs ?? estimateMs(text),
        engine,
      };
    }

    if (engine === "espeak-ng") {
      const out = join(outDir, `${safeId}.wav`);
      execFileSync(
        "espeak-ng",
        ["-v", "en-us", "-s", "165", "-w", out, text],
        { stdio: "ignore" },
      );
      return {
        fileName: `${safeId}.wav`,
        durationMs: wavDurationMs(out) || estimateMs(text),
        engine,
      };
    }

    const out = join(outDir, `${safeId}.wav`);
    const durationMs = writeSilentWav(out, estimateMs(text));
    return { fileName: `${safeId}.wav`, durationMs, engine };
  } finally {
    if (existsSync(tmp)) rmSync(tmp, { recursive: true, force: true });
  }
}
