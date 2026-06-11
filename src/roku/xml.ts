/**
 * Minimal regex helpers for parsing the tiny XML documents returned by the
 * Roku ECP endpoints. Intentionally avoids pulling in an XML library.
 */

export type RokuApp = {
  id: string;
  name: string;
};

export type RokuDeviceInfo = {
  name: string;
  model: string;
  serial?: string;
};

/** Escape a string for safe use as a literal inside a RegExp. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Return the text content of the first `<tag>...</tag>` occurrence, or
 * `undefined` if the tag is not present. Handles attributes on the open tag.
 */
export function tagValue(xml: string, tag: string): string | undefined {
  const safe = escapeRegExp(tag);
  const match = new RegExp(`<${safe}(?:\\s[^>]*)?>([\\s\\S]*?)</${safe}>`, 'i').exec(xml);
  if (!match) {
    return undefined;
  }
  return match[1].trim();
}

/**
 * Parse `<app id="12" ...>Netflix</app>` entries into `{ id, name }[]`.
 * Ignores apps that lack an id.
 */
export function parseApps(xml: string): RokuApp[] {
  const apps: RokuApp[] = [];
  const re = /<app\b([^>]*)>([\s\S]*?)<\/app>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml)) !== null) {
    const attrs = match[1];
    const name = match[2].trim();
    const idMatch = /\bid\s*=\s*"([^"]*)"/i.exec(attrs);
    if (!idMatch) {
      continue;
    }
    apps.push({ id: idMatch[1], name });
  }
  return apps;
}
