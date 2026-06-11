import { parseApps, tagValue } from '../src/roku/xml';

const DEVICE_INFO_XML = `<?xml version="1.0" encoding="UTF-8" ?>
<device-info>
  <udn>29:::::::78</udn>
  <serial-number>YL00H4012345</serial-number>
  <model-name>Philips 4K Roku TV</model-name>
  <friendly-device-name>Philips Roku TV</friendly-device-name>
  <user-device-name>Living Room TV</user-device-name>
</device-info>`;

const APPS_XML = `<?xml version="1.0" encoding="UTF-8" ?>
<apps>
  <app id="12" type="appl" version="4.2.81">Netflix</app>
  <app id="13" subtype="ndka" type="appl" version="13.1.2">Prime Video</app>
  <app id="837" type="appl" version="2.0">YouTube</app>
  <app type="appl" version="1.0">No Id App</app>
</apps>`;

describe('tagValue', () => {
  it('returns the text of the first matching tag', () => {
    expect(tagValue(DEVICE_INFO_XML, 'model-name')).toBe('Philips 4K Roku TV');
    expect(tagValue(DEVICE_INFO_XML, 'user-device-name')).toBe('Living Room TV');
    expect(tagValue(DEVICE_INFO_XML, 'serial-number')).toBe('YL00H4012345');
  });

  it('returns undefined for a missing tag', () => {
    expect(tagValue(DEVICE_INFO_XML, 'nonexistent')).toBeUndefined();
  });

  it('handles tags with attributes', () => {
    const xml = '<power-mode state="on">PowerOn</power-mode>';
    expect(tagValue(xml, 'power-mode')).toBe('PowerOn');
  });
});

describe('parseApps', () => {
  it('parses id and name for every app with an id', () => {
    const apps = parseApps(APPS_XML);
    expect(apps).toEqual([
      { id: '12', name: 'Netflix' },
      { id: '13', name: 'Prime Video' },
      { id: '837', name: 'YouTube' },
    ]);
  });

  it('returns an empty array when there are no apps', () => {
    expect(parseApps('<apps></apps>')).toEqual([]);
  });
});
