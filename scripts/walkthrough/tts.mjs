#!/usr/bin/env node
/**
 * Tiny local text-to-speech helper for the walkthrough capture pipeline.
 *
 * macOS: `say` + `afconvert` (AAC in an .m4a container)
 * Linux: `espeak-ng` (WAV)
 * Fallback: a silent WAV of an estimated length, so the pipeline still works
 * on machines without a speech engine.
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

export function ttsEngine() {
  if (process.platform === "darwin" && hasCommand("say") && hasCommand("afconvert")) {
    return "say";
  }
  if (hasCommand("espeak-ng")) return "espeak-ng";
  return "silent";
}

/**
 * Synthesize one step's narration.
 *
 * @param {{ text: string, outDir: string, id: string, voice?: string }} options
 * @returns {{ fileName: string, durationMs: number, engine: string }}
 */
export function synthesize({ text, outDir, id, voice }) {
  const engine = ttsEngine();
  const safeId = id.replace(/[^a-z0-9_-]/gi, "-");
  const tmp = mkdtempSync(join(tmpdir(), "hysa-tts-"));

  try {
    if (engine === "say") {
      const aiff = join(tmp, "speech.aiff");
      const out = join(outDir, `${safeId}.m4a`);
      const selectedVoice = voice || process.env.WALKTHROUGH_TTS_VOICE || "Samantha";
      try {
        execFileSync("say", ["-v", selectedVoice, "-r", "180", "-o", aiff, text], {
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
