// A separate key leaves the last v1 record intact. Never replace unreadable or newer data.
export function versionedStore(name) {
  const key = `${name}-v2`;
  let writable = false;
  let snapshot;
  return {
    read() {
      writable = false;
      try {
        snapshot = localStorage.getItem(key);
        if (snapshot !== null) {
          const envelope = JSON.parse(snapshot);
          if (envelope?.version !== 'v2.0' || !isRecord(envelope.data)) throw Error('Unsupported save');
          writable = true;
          return envelope.data;
        }
        const old = localStorage.getItem(`${name}-v1`);
        const data = old === null ? {} : JSON.parse(old);
        if (!isRecord(data) || (data.version && !['v1.0', 'v2.0'].includes(data.version)))
          throw Error('Invalid legacy data');
        writable = true;
        return data;
      } catch {
        return null;
      }
    },
    write(data) {
      try {
        // Also avoid overwriting a newer session from another tab.
        if (!writable || localStorage.getItem(key) !== snapshot) return false;
        const next = JSON.stringify({ version: 'v2.0', data });
        if (snapshot !== next) localStorage.setItem(key, next);
        snapshot = next;
        return true;
      } catch {
        return false;
      }
    },
  };
}
function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
