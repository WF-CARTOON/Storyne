import { useState, useEffect, useMemo, useRef, useReducer } from "react";
import { createRoot } from "react-dom/client";
import dayjs from "dayjs";
import clsx from "clsx";
import * as math from "./lib/math";
import { clamp, pick } from "./lib/util";
import { Color, Rect, Stack, safeDivide, isString } from "./lib/types";
import type { Shape } from "./lib/types";
import config from "./data/config.json";
import Checklist, { TestResult } from "./components/Checklist";
import { ThemeContext, ThemeLabel } from "./components/ThemeContext";
import "./styles/test.css";

type Test = { name: string; run: () => string | Promise<string> };

function expect(cond: boolean, detail: string): string {
  if (!cond) throw new Error(detail);
  return detail;
}

const tests: Test[] = [
  { name: "دالة من ملف داخلي", run: () => expect(math.add(2, 3) === 5, "add(2,3)=" + math.add(2, 3)) },
  { name: "إعادة تصدير (export from)", run: () => expect(math.clamp(15, 0, 10) === 10, "clamp=10") },
  { name: "import namespace", run: () => expect(Math.abs(math.TWO_PI - 6.2831) < 0.001, "TWO_PI") },
  { name: "استيراد دوال عامة generics", run: () => expect(pick({ a: 7 }, "a") === 7 && clamp(5, 0, 9) === 5, "pick/clamp") },
  { name: "enum", run: () => expect(Color.Green === "green", "Color.Green") },
  { name: "class مجرد ووراثة", run: () => { const s: Shape = new Rect(3, 4); return expect(s.area() === 12, "area=12"); } },
  { name: "class عام Stack<T>", run: () => { const st = new Stack<number>(); st.push(1); st.push(2); st.pop(); return expect(st.size === 1, "size=1"); } },
  { name: "union types وحراسة الأنواع", run: () => { const r = safeDivide(1, 0); return expect(!r.ok && isString(r.error), "error=" + (r.ok ? "" : r.error)); } },
  { name: "استيراد JSON", run: () => expect(config.version === 3 && config.features.length === 3, config.appName + " v" + config.version) },
  { name: "optional chaining و ??", run: () => { const o: { a?: { b?: number } } = {}; return expect((o.a?.b ?? 9) === 9, "9"); } },
  { name: "مكتبة dayjs من الإنترنت", run: () => expect(/^\d{4}-\d{2}-\d{2}$/.test(dayjs().format("YYYY-MM-DD")), dayjs().format("YYYY-MM-DD")) },
  { name: "مكتبة clsx من الإنترنت", run: () => expect(clsx("a", { b: true, c: false }, ["d"]) === "a b d", clsx("a", { b: true, c: false }, ["d"])) },
  { name: "استيراد css", run: () => { const el = document.createElement("div"); el.className = "probe"; document.body.appendChild(el); const w = getComputedStyle(el).width; el.remove(); return expect(w === "123px", "width=" + w); } },
  { name: "async / await", run: async () => { const v = await new Promise<number>((res) => setTimeout(() => res(42), 30)); return expect(v === 42, "42"); } },
  { name: "import ديناميكي", run: async () => { const m = await import("./lib/lazy"); return expect(m.lazyValue === "lazy-ok", m.lazyValue); } },
  { name: "نص عربي وإيموجي", run: () => expect("مرحبا 🌙".length > 5, "مرحبا 🌙") },
];

function counterReducer(state: number, action: "inc" | "dec"): number {
  return action === "inc" ? state + 1 : state - 1;
}

function App() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [count, dispatch] = useReducer(counterReducer, 0);
  const [clicks, setClicks] = useState<number>(0);
  const ref = useRef<HTMLDivElement>(null);
  const passed = useMemo<number>(() => results.filter((r) => r.ok).length, [results]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const out: TestResult[] = [];
      for (const t of tests) {
        try {
          out.push({ name: t.name, ok: true, detail: await t.run() });
        } catch (e) {
          out.push({ name: t.name, ok: false, detail: (e as Error).message });
        }
      }
      if (alive) setResults(out);
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (ref.current) ref.current.dataset.mounted = "yes";
  }, []);

  return (
    <ThemeContext.Provider value="dark">
      <div className="t-wrap" ref={ref}>
        <h2 style={{ textAlign: "center", margin: 0 }}>{config.appName}</h2>
        <div className="t-sum">{passed} / {tests.length} <ThemeLabel /></div>
        <Checklist results={results} />
        <div style={{ textAlign: "center", marginTop: 12 }}>
          <button className="t-btn" onClick={() => dispatch("inc")}>+</button>
          <span>{count}</span>
          <button className="t-btn" onClick={() => dispatch("dec")}>-</button>
          <button className="t-btn" onClick={() => setClicks(clicks + 1)}>نقرات: {clicks}</button>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}

const rootEl = document.getElementById("root");
if (rootEl) createRoot(rootEl).render(<App />);
