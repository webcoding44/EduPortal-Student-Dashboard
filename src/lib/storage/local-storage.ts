function getBrowserStorage(): Storage {
  if (typeof window === "undefined") {
    throw new Error("EduPortal local storage can only be used in a browser");
  }
  return window.localStorage;
}

export function readLocalStorage<T>(
  key: string,
  parse: (value: unknown) => T,
): T | null {
  const serialized = getBrowserStorage().getItem(key);
  if (serialized === null) return null;
  const value: unknown = JSON.parse(serialized);
  return parse(value);
}

export function writeLocalStorage<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) {
    throw new TypeError(`Value for local storage key "${key}" is not serializable`);
  }
  getBrowserStorage().setItem(key, serialized);
}

export function removeLocalStorage(key: string): void {
  getBrowserStorage().removeItem(key);
}
