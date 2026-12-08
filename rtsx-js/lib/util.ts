export function clamp<T extends number>(value: T, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function pick<T extends object, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
