/**
 * Roku External Control Protocol (ECP) key names used by the remote UI.
 * These are the literal `<key>` segments sent to /keypress|/keydown|/keyup.
 */
export const ROKU_KEYS = [
  'Home',
  'Back',
  'Select',
  'Up',
  'Down',
  'Left',
  'Right',
  'Play',
  'Rev',
  'Fwd',
  'InstantReplay',
  'Info',
  'VolumeUp',
  'VolumeDown',
  'VolumeMute',
  'Power',
  'Backspace',
  'Enter',
  'Search',
] as const;

export type RokuKey = (typeof ROKU_KEYS)[number];
