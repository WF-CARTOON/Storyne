export enum Color {
  Red = "red",
  Green = "green",
  Blue = "blue",
}

export interface Shape {
  readonly name: string;
  area(): number;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export abstract class Base implements Shape {
  constructor(public readonly name: string) {}
  abstract area(): number;
  describe(): string {
    return this.name + ":" + this.area();
  }
}

export class Rect extends Base {
  constructor(private w: number, private h: number) {
    super("rect");
  }
  area(): number {
    return this.w * this.h;
  }
}

export class Stack<T> {
  private items: T[] = [];
  push(item: T): void {
    this.items.push(item);
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  get size(): number {
    return this.items.length;
  }
}

export function safeDivide(a: number, b: number): Result<number> {
  return b === 0 ? { ok: false, error: "قسمة على صفر" } : { ok: true, value: a / b };
}

export function isString(x: unknown): x is string {
  return typeof x === "string";
}
