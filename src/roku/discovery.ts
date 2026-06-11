import * as Network from 'expo-network';

import { probeDeviceInfo } from './ecp';

export type RokuDevice = {
  ip: string;
  name: string;
  model: string;
};

export type ScanProgress = {
  scanned: number;
  total: number;
  found: number;
};

const CONCURRENCY = 24;
const PROBE_TIMEOUT_MS = 1500;
const HOST_START = 1;
const HOST_END = 254;

/**
 * Derive the /24 subnet prefix from an IPv4 address.
 * e.g. "192.168.1.37" -> "192.168.1."
 * Returns `undefined` for inputs that are not dotted-quad IPv4.
 */
export function subnetPrefix(ip: string): string | undefined {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) {
    return undefined;
  }
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return undefined;
    }
    if (Number(part) > 255) {
      return undefined;
    }
  }
  return `${parts[0]}.${parts[1]}.${parts[2]}.`;
}

/**
 * Scan the phone's /24 subnet for Roku devices by probing
 * `:8060/query/device-info` on each host, batched for concurrency.
 */
export async function scanForRoku(
  onProgress?: (progress: ScanProgress) => void,
): Promise<RokuDevice[]> {
  let ip: string;
  try {
    ip = await Network.getIpAddressAsync();
  } catch {
    // Couldn't read the Wi-Fi address (e.g. permission denied or offline).
    return [];
  }
  const prefix = subnetPrefix(ip);
  if (!prefix) {
    return [];
  }

  const hosts: string[] = [];
  for (let host = HOST_START; host <= HOST_END; host++) {
    hosts.push(`${prefix}${host}`);
  }

  const total = hosts.length;
  const found: RokuDevice[] = [];
  let scanned = 0;
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < hosts.length) {
      const hostIp = hosts[cursor++];
      try {
        const info = await probeDeviceInfo(hostIp, PROBE_TIMEOUT_MS);
        found.push({ ip: hostIp, name: info.name, model: info.model });
      } catch {
        // Host is unreachable or not a Roku — ignore.
      } finally {
        scanned++;
        onProgress?.({ scanned, total, found: found.length });
      }
    }
  }

  const workerCount = Math.min(CONCURRENCY, hosts.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  return found;
}
