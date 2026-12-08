import { Fragment } from "react";

export interface TestResult {
  name: string;
  ok: boolean;
  detail: string;
}

interface ChecklistProps {
  results: TestResult[];
}

export default function Checklist({ results }: ChecklistProps) {
  return (
    <>
      {results.map((r, i) => (
        <Fragment key={i}>
          <div className="t-row">
            <span>{r.name}</span>
            <span className={r.ok ? "t-ok" : "t-bad"}>{r.ok ? "✅ " : "❌ "}{r.detail}</span>
          </div>
        </Fragment>
      ))}
    </>
  );
}
