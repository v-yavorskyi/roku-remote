import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { RokuClient, RokuRequestError } from '../roku/ecp';
import { RokuDevice, scanForRoku } from '../roku/discovery';
import { RokuKey } from '../roku/keys';
import { RokuApp } from '../roku/xml';

const STORAGE_KEY = 'roku.device';

export type RokuStatus = 'idle' | 'scanning' | 'connected' | 'error';

export type HoldHandlers = {
  press: () => void;
  release: () => void;
};

export type RokuContextValue = {
  device: RokuDevice | null;
  status: RokuStatus;
  apps: RokuApp[];
  devices: RokuDevice[];
  error?: string;
  scan: () => Promise<void>;
  connect: (device: RokuDevice) => Promise<void>;
  disconnect: () => Promise<void>;
  send: (key: RokuKey) => Promise<void>;
  holdStart: (key: RokuKey) => Promise<void>;
  holdEnd: (key: RokuKey) => Promise<void>;
  launchApp: (id: string) => Promise<void>;
  sendText: (str: string) => Promise<void>;
  search: (keyword: string) => Promise<void>;
  iconUrl: (id: string) => string | undefined;
  /** True when the TV refused a command (403) because ECP control is restricted. */
  controlBlocked: boolean;
  /** Hide the "control blocked" hint. */
  dismissControlHint: () => void;
};

const RokuContext = createContext<RokuContextValue | null>(null);

async function loadSavedDevice(): Promise<RokuDevice | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<RokuDevice>;
    if (parsed && typeof parsed.ip === 'string') {
      return {
        ip: parsed.ip,
        name: parsed.name ?? 'Roku TV',
        model: parsed.model ?? 'Roku',
      };
    }
  } catch {
    // Corrupt or missing — fall through to scan.
  }
  return null;
}

export function RokuProvider({ children }: { children: React.ReactNode }) {
  const [device, setDevice] = useState<RokuDevice | null>(null);
  const [status, setStatus] = useState<RokuStatus>('idle');
  const [apps, setApps] = useState<RokuApp[]>([]);
  const [devices, setDevices] = useState<RokuDevice[]>([]);
  const [error, setError] = useState<string | undefined>(undefined);
  const [controlBlocked, setControlBlocked] = useState(false);

  const clientRef = useRef<RokuClient | null>(null);
  const mountedRef = useRef(true);
  const activeHoldsRef = useRef<Set<RokuKey>>(new Set());

  useEffect(() => {
    mountedRef.current = true;
    // The Set object is stable across renders (only mutated, never reassigned),
    // so it is safe to capture here for use in the cleanup.
    const activeHolds = activeHoldsRef.current;
    return () => {
      mountedRef.current = false;
      // Release any key still held down so the TV doesn't keep repeating
      // (e.g. volume/fast-forward) after the screen goes away.
      const client = clientRef.current;
      if (client) {
        for (const key of activeHolds) {
          void client.keyup(key).catch(() => {});
        }
      }
      activeHolds.clear();
    };
  }, []);

  const safeSet = useCallback(<T,>(setter: (value: T) => void, value: T) => {
    if (mountedRef.current) {
      setter(value);
    }
  }, []);

  const connect = useCallback(
    async (target: RokuDevice) => {
      const client = new RokuClient(target.ip);
      clientRef.current = client;
      safeSet(setDevice, target);
      safeSet(setStatus, 'connected');
      safeSet(setError, undefined);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(target));
      } catch {
        // Persistence is best-effort.
      }
      try {
        const installed = await client.queryApps();
        safeSet(setApps, installed);
      } catch {
        safeSet(setApps, []);
      }
    },
    [safeSet],
  );

  const scan = useCallback(async () => {
    safeSet(setStatus, 'scanning');
    safeSet(setError, undefined);
    safeSet(setDevices, []);
    try {
      const found = await scanForRoku();
      safeSet(setDevices, found);
      if (found.length === 1) {
        await connect(found[0]);
      } else if (found.length === 0) {
        safeSet(setStatus, 'error');
        safeSet(setError, 'No Roku TV found on your Wi-Fi network.');
      } else {
        safeSet(setStatus, 'idle');
      }
    } catch (err) {
      safeSet(setStatus, 'error');
      safeSet(setError, err instanceof Error ? err.message : 'Scan failed.');
    }
  }, [connect, safeSet]);

  const disconnect = useCallback(async () => {
    clientRef.current = null;
    safeSet(setDevice, null);
    safeSet(setApps, []);
    safeSet(setStatus, 'idle');
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // best-effort
    }
  }, [safeSet]);

  const runCommand = useCallback(
    async (
      action: (client: RokuClient) => Promise<void>,
      options?: { tracksBlock?: boolean },
    ) => {
      const tracksBlock = options?.tracksBlock ?? true;
      const client = clientRef.current;
      if (!client) {
        return;
      }
      try {
        await action(client);
        // A normally-restricted command just succeeded — control is open.
        if (tracksBlock) {
          safeSet(setControlBlocked, false);
        }
      } catch (err) {
        // The TV refuses navigation/power/transport keys with 403 when ECP
        // control is restricted; surface that so the UI can show the fix.
        if (tracksBlock && err instanceof RokuRequestError && err.status === 403) {
          safeSet(setControlBlocked, true);
        }
        // Other failures (a dropped packet / timeout) are ignored.
      }
    },
    [safeSet],
  );

  const send = useCallback((key: RokuKey) => runCommand((c) => c.press(key)), [runCommand]);

  const holdStart = useCallback(
    (key: RokuKey) => {
      activeHoldsRef.current.add(key);
      // Volume is allowed even in restricted mode, so holds don't track the block.
      return runCommand((c) => c.keydown(key), { tracksBlock: false });
    },
    [runCommand],
  );

  const holdEnd = useCallback(
    (key: RokuKey) => {
      activeHoldsRef.current.delete(key);
      return runCommand((c) => c.keyup(key), { tracksBlock: false });
    },
    [runCommand],
  );

  const launchApp = useCallback((id: string) => runCommand((c) => c.launch(id)), [runCommand]);

  const sendText = useCallback((str: string) => runCommand((c) => c.sendText(str)), [runCommand]);

  const search = useCallback(
    (keyword: string) => {
      const trimmed = keyword.trim();
      if (!trimmed) {
        return Promise.resolve();
      }
      return runCommand((c) => c.search(trimmed));
    },
    [runCommand],
  );

  const dismissControlHint = useCallback(() => {
    safeSet(setControlBlocked, false);
  }, [safeSet]);

  const iconUrl = useCallback((id: string) => {
    return clientRef.current?.iconUrl(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await loadSavedDevice();
      if (cancelled) {
        return;
      }
      if (saved) {
        const client = new RokuClient(saved.ip);
        try {
          const info = await client.deviceInfo();
          if (cancelled) {
            return;
          }
          await connect({ ip: saved.ip, name: info.name, model: info.model });
          return;
        } catch {
          // Saved device is gone — fall through to scan.
        }
      }
      if (!cancelled) {
        await scan();
      }
    })();
    return () => {
      cancelled = true;
    };
    // Run once on mount; connect/scan are stable via useCallback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<RokuContextValue>(
    () => ({
      device,
      status,
      apps,
      devices,
      error,
      scan,
      connect,
      disconnect,
      send,
      holdStart,
      holdEnd,
      launchApp,
      sendText,
      search,
      iconUrl,
      controlBlocked,
      dismissControlHint,
    }),
    [
      device,
      status,
      apps,
      devices,
      error,
      scan,
      connect,
      disconnect,
      send,
      holdStart,
      holdEnd,
      launchApp,
      sendText,
      search,
      iconUrl,
      controlBlocked,
      dismissControlHint,
    ],
  );

  return <RokuContext.Provider value={value}>{children}</RokuContext.Provider>;
}

export function useRoku(): RokuContextValue {
  const ctx = useContext(RokuContext);
  if (!ctx) {
    throw new Error('useRoku must be used within a RokuProvider');
  }
  return ctx;
}
