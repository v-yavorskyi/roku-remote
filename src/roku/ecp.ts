import { RokuKey } from './keys';
import { parseApps, RokuApp, RokuDeviceInfo, tagValue } from './xml';

export type { RokuApp, RokuDeviceInfo };

const DEFAULT_TIMEOUT_MS = 4000;

/**
 * Error thrown for a failed Roku request. `status` carries the HTTP status code
 * when the TV responded (e.g. 403 when ECP control is restricted), or is
 * undefined for network/timeout failures.
 */
export class RokuRequestError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'RokuRequestError';
    this.status = status;
  }
}

/**
 * Perform a fetch with an AbortController-backed timeout. Throws a clear error
 * on a non-2xx response or when the request times out.
 */
async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      throw new RokuRequestError(
        `Roku request failed (${response.status}) for ${url}`,
        response.status,
      );
    }
    return response;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Roku request timed out after ${timeoutMs}ms for ${url}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Query a host's device-info endpoint. Used both by the connected client and by
 * discovery to probe candidate hosts. Resolves to the parsed info or rejects on
 * timeout / non-Roku response.
 */
export async function probeDeviceInfo(
  ip: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<RokuDeviceInfo> {
  const url = `http://${ip}:8060/query/device-info`;
  const response = await fetchWithTimeout(url, { method: 'GET' }, timeoutMs);
  const xml = await response.text();
  return parseDeviceInfo(xml);
}

function parseDeviceInfo(xml: string): RokuDeviceInfo {
  const name =
    tagValue(xml, 'user-device-name') ||
    tagValue(xml, 'friendly-device-name') ||
    tagValue(xml, 'model-name') ||
    'Roku TV';
  const model = tagValue(xml, 'model-name') || 'Roku';
  const serial = tagValue(xml, 'serial-number');
  return { name, model, serial };
}

export class RokuClient {
  readonly ip: string;
  readonly base: string;
  private readonly timeoutMs: number;

  constructor(ip: string, timeoutMs: number = DEFAULT_TIMEOUT_MS) {
    this.ip = ip;
    this.base = `http://${ip}:8060`;
    this.timeoutMs = timeoutMs;
  }

  private post(path: string): Promise<Response> {
    return fetchWithTimeout(`${this.base}${path}`, { method: 'POST', body: '' }, this.timeoutMs);
  }

  private async get(path: string): Promise<string> {
    const response = await fetchWithTimeout(
      `${this.base}${path}`,
      { method: 'GET' },
      this.timeoutMs,
    );
    return response.text();
  }

  /** Send a discrete key press. */
  async press(key: RokuKey): Promise<void> {
    await this.post(`/keypress/${key}`);
  }

  /** Begin a held key (paired with keyup) — used for volume / FF / RW repeat. */
  async keydown(key: RokuKey): Promise<void> {
    await this.post(`/keydown/${key}`);
  }

  /** Release a held key. */
  async keyup(key: RokuKey): Promise<void> {
    await this.post(`/keyup/${key}`);
  }

  /** Launch an installed channel/app by id. */
  async launch(appId: string): Promise<void> {
    await this.post(`/launch/${appId}`);
  }

  /** List installed apps. */
  async queryApps(): Promise<RokuApp[]> {
    const xml = await this.get('/query/apps');
    return parseApps(xml);
  }

  /** Fetch device info for the connected TV. */
  async deviceInfo(): Promise<RokuDeviceInfo> {
    const xml = await this.get('/query/device-info');
    return parseDeviceInfo(xml);
  }

  /** URL of an app's icon, suitable as an <Image> source. */
  iconUrl(appId: string): string {
    return `${this.base}/query/icon/${appId}`;
  }

  /** Type a string into the TV by streaming one Lit_ keypress per character. */
  async sendText(str: string): Promise<void> {
    for (const char of str) {
      await this.post(`/keypress/Lit_${encodeURIComponent(char)}`);
    }
  }

  /**
   * Run a global content search on the TV for the given keyword via the ECP
   * search API. Unlike sendText, this does not require a focused text field.
   */
  async search(keyword: string): Promise<void> {
    await this.post(`/search/browse?keyword=${encodeURIComponent(keyword)}`);
  }
}
