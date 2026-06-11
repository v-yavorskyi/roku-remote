import { probeDeviceInfo, RokuClient, RokuRequestError } from '../src/roku/ecp';

const DEVICE_INFO_XML = `<?xml version="1.0" encoding="UTF-8" ?>
<device-info>
  <serial-number>YL00H4012345</serial-number>
  <model-name>Philips 4K Roku TV</model-name>
  <friendly-device-name>Philips Roku TV</friendly-device-name>
  <user-device-name>Living Room TV</user-device-name>
</device-info>`;

const APPS_XML = `<?xml version="1.0" encoding="UTF-8" ?>
<apps>
  <app id="12" type="appl" version="4.2.81">Netflix</app>
  <app id="837" type="appl" version="2.0">YouTube</app>
</apps>`;

function okResponse(body = ''): Response {
  return {
    ok: true,
    status: 200,
    text: () => Promise.resolve(body),
  } as unknown as Response;
}

describe('RokuClient', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn().mockResolvedValue(okResponse());
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('exposes the correct base url', () => {
    const client = new RokuClient('192.168.1.50');
    expect(client.base).toBe('http://192.168.1.50:8060');
  });

  it('press() POSTs to /keypress/<key>', async () => {
    const client = new RokuClient('192.168.1.50');
    await client.press('Home');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://192.168.1.50:8060/keypress/Home');
    expect(init.method).toBe('POST');
  });

  it('keydown()/keyup() POST to the matching endpoints', async () => {
    const client = new RokuClient('10.0.0.2');
    await client.keydown('VolumeUp');
    await client.keyup('VolumeUp');
    expect(fetchMock.mock.calls[0][0]).toBe('http://10.0.0.2:8060/keydown/VolumeUp');
    expect(fetchMock.mock.calls[1][0]).toBe('http://10.0.0.2:8060/keyup/VolumeUp');
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
  });

  it('launch() POSTs to /launch/<id>', async () => {
    const client = new RokuClient('192.168.1.50');
    await client.launch('12');
    expect(fetchMock.mock.calls[0][0]).toBe('http://192.168.1.50:8060/launch/12');
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
  });

  it('iconUrl() builds the icon endpoint', () => {
    const client = new RokuClient('192.168.1.50');
    expect(client.iconUrl('837')).toBe('http://192.168.1.50:8060/query/icon/837');
  });

  it('sendText() encodes spaces and special characters into Lit_ segments', async () => {
    const client = new RokuClient('192.168.1.50');
    await client.sendText('a b&');
    const urls = fetchMock.mock.calls.map((c) => c[0]);
    expect(urls).toEqual([
      'http://192.168.1.50:8060/keypress/Lit_a',
      'http://192.168.1.50:8060/keypress/Lit_%20',
      'http://192.168.1.50:8060/keypress/Lit_b',
      'http://192.168.1.50:8060/keypress/Lit_%26',
    ]);
    fetchMock.mock.calls.forEach((c) => expect(c[1].method).toBe('POST'));
  });

  it('search() POSTs to /search/browse with an encoded keyword', async () => {
    const client = new RokuClient('192.168.1.50');
    await client.search('stranger things');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://192.168.1.50:8060/search/browse?keyword=stranger%20things',
    );
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
  });

  it('queryApps() parses the apps XML', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(APPS_XML));
    const client = new RokuClient('192.168.1.50');
    const apps = await client.queryApps();
    expect(fetchMock.mock.calls[0][0]).toBe('http://192.168.1.50:8060/query/apps');
    expect(apps).toEqual([
      { id: '12', name: 'Netflix' },
      { id: '837', name: 'YouTube' },
    ]);
  });

  it('deviceInfo() parses name/model/serial', async () => {
    fetchMock.mockResolvedValueOnce(okResponse(DEVICE_INFO_XML));
    const client = new RokuClient('192.168.1.50');
    const info = await client.deviceInfo();
    expect(info).toEqual({
      name: 'Living Room TV',
      model: 'Philips 4K Roku TV',
      serial: 'YL00H4012345',
    });
  });

  it('every request passes an AbortController signal', async () => {
    const client = new RokuClient('192.168.1.50');
    await client.press('Select');
    const init = fetchMock.mock.calls[0][1];
    expect(init.signal).toBeDefined();
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('throws a clear error on a non-ok response', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: () => Promise.resolve(''),
    } as unknown as Response);
    const client = new RokuClient('192.168.1.50');
    await expect(client.press('Home')).rejects.toThrow(/500/);
  });

  it('throws a RokuRequestError carrying the 403 status when control is restricted', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 403,
      text: () => Promise.resolve(''),
    } as unknown as Response);
    const client = new RokuClient('192.168.1.50');
    await expect(client.press('Home')).rejects.toMatchObject({
      name: 'RokuRequestError',
      status: 403,
    });
    expect(new RokuRequestError('x', 403)).toBeInstanceOf(Error);
  });

  it('throws a timeout error when the request aborts', async () => {
    fetchMock.mockImplementationOnce((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init.signal as AbortSignal;
        signal.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      });
    });
    const client = new RokuClient('192.168.1.50', 10);
    await expect(client.press('Home')).rejects.toThrow(/timed out/);
  });
});

describe('probeDeviceInfo', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('GETs the device-info endpoint and parses it', async () => {
    const fetchMock = jest.fn().mockResolvedValue(okResponse(DEVICE_INFO_XML));
    global.fetch = fetchMock as unknown as typeof fetch;
    const info = await probeDeviceInfo('192.168.1.77', 1500);
    expect(fetchMock.mock.calls[0][0]).toBe('http://192.168.1.77:8060/query/device-info');
    expect(fetchMock.mock.calls[0][1].method).toBe('GET');
    expect(info.name).toBe('Living Room TV');
    expect(info.model).toBe('Philips 4K Roku TV');
  });
});
