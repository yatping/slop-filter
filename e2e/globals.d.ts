// Code passed to extension.evaluate() runs inside the extension's service worker.
declare const chrome: {
  storage: {
    sync: { set(items: Record<string, unknown>): Promise<void> };
    local: { get(key: string): Promise<Record<string, any>> };
  };
};
