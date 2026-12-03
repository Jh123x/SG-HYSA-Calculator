import type { WalkthroughDevice } from "./types";

export interface WalkthroughDeviceConfig {
  id: WalkthroughDevice;
  /** Label used by the player toggle. */
  label: string;
  /** One-line explanation shown under the toggle. */
  description: string;
  /** CSS viewport recorded by Playwright and used by the composition. */
  viewport: { width: number; height: number };
  /** Browser emulation flags for the Playwright context. */
  isMobile: boolean;
  hasTouch: boolean;
  deviceScaleFactor: number;
}

/**
 * The two recordings every flow ships with.
 *
 * Keeping the device definitions in one place means the capture script, the
 * player toggle and the docs check all agree on the exact viewports.
 */
export const WALKTHROUGH_DEVICES: WalkthroughDeviceConfig[] = [
  {
    id: "desktop",
    label: "Desktop",
    description: "Recorded on a 1440×900 browser window.",
    viewport: { width: 1440, height: 900 },
    isMobile: false,
    hasTouch: false,
    deviceScaleFactor: 1,
  },
  {
    id: "mobile",
    label: "Mobile",
    description: "Recorded on a 390×844 phone with touch enabled.",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    // 1.5x keeps the scaled-down phone video crisp without shipping 2x
    // screenshots the player never displays at full size.
    deviceScaleFactor: 1.5,
  },
];

export function getWalkthroughDevice(
  id: string | null | undefined,
): WalkthroughDeviceConfig {
  const match = WALKTHROUGH_DEVICES.find((device) => device.id === id);
  return match ?? WALKTHROUGH_DEVICES[0];
}

/** File/directory slug for a flow recorded on a device. */
export function walkthroughSlug(
  flowId: string,
  device: WalkthroughDevice,
): string {
  return device === "desktop" ? flowId : `${flowId}-${device}`;
}
