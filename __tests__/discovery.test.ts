import * as Network from 'expo-network';

import { scanForRoku, subnetPrefix } from '../src/roku/discovery';
import { probeDeviceInfo } from '../src/roku/ecp';

jest.mock('expo-network', () => ({ getIpAddressAsync: jest.fn() }));
jest.mock('../src/roku/ecp', () => ({ probeDeviceInfo: jest.fn() }));

const mockGetIp = Network.getIpAddressAsync as jest.Mock;
const mockProbe = probeDeviceInfo as jest.Mock;

describe('subnetPrefix', () => {
  it('derives the /24 prefix from a typical address', () => {
    expect(subnetPrefix('192.168.1.37')).toBe('192.168.1.');
  });

  it('handles other private ranges', () => {
    expect(subnetPrefix('10.0.0.5')).toBe('10.0.0.');
    expect(subnetPrefix('172.16.4.200')).toBe('172.16.4.');
  });

  it('trims surrounding whitespace', () => {
    expect(subnetPrefix('  192.168.0.1  ')).toBe('192.168.0.');
  });

  it('returns undefined for malformed input', () => {
    expect(subnetPrefix('not-an-ip')).toBeUndefined();
    expect(subnetPrefix('192.168.1')).toBeUndefined();
    expect(subnetPrefix('192.168.1.1.1')).toBeUndefined();
    expect(subnetPrefix('192.168.1.999')).toBeUndefined();
    expect(subnetPrefix('')).toBeUndefined();
  });
});

describe('scanForRoku', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('probes every host .1-.254 without exceeding the concurrency cap', async () => {
    mockGetIp.mockResolvedValue('192.168.1.50');
    let inFlight = 0;
    let maxInFlight = 0;
    const probed: string[] = [];
    mockProbe.mockImplementation(async (ip: string) => {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      probed.push(ip);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight--;
      if (ip === '192.168.1.50' || ip === '192.168.1.99') {
        return { name: 'Living Room', model: 'Roku TV', serial: 'X' };
      }
      throw new Error('not a roku');
    });

    const found = await scanForRoku();

    expect(probed.length).toBe(254);
    expect(probed).toContain('192.168.1.1');
    expect(probed).toContain('192.168.1.254');
    expect(maxInFlight).toBeLessThanOrEqual(24);
    expect(found.map((d) => d.ip).sort()).toEqual(['192.168.1.50', '192.168.1.99']);
    expect(found[0]).toMatchObject({ name: 'Living Room', model: 'Roku TV' });
  });

  it('returns [] when the Wi-Fi address is unavailable', async () => {
    mockGetIp.mockRejectedValue(new Error('no wifi'));
    expect(await scanForRoku()).toEqual([]);
    expect(mockProbe).not.toHaveBeenCalled();
  });

  it('returns [] for a non-IPv4 address', async () => {
    mockGetIp.mockResolvedValue('0.0.0.0.0');
    expect(await scanForRoku()).toEqual([]);
  });

  it('reports progress through to the total host count', async () => {
    mockGetIp.mockResolvedValue('10.0.0.10');
    mockProbe.mockRejectedValue(new Error('none'));
    const scannedCounts: number[] = [];
    const found = await scanForRoku((p) => scannedCounts.push(p.scanned));
    expect(found).toEqual([]);
    expect(scannedCounts[scannedCounts.length - 1]).toBe(254);
  });
});
