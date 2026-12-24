"use client";

import { useState } from "react";
import type { Bug, Cell, Grid } from "@/data/lab";

const cellStyle: Record<Cell["state"], { text: string; className: string }> = {
  allowed: { text: "allowed", className: "bg-emerald-500/10 text-emerald-300" },
  denied: { text: "refused", className: "bg-white/[0.04] text-slate-500" },
  leaked: { text: "LEAKED", className: "bg-accent/25 font-semibold text-accent-soft" },
  blocked: { text: "blocked", className: "bg-amber-500/15 text-amber-300" },
};

function explain(cell: Cell, user: string, record: string) {
  if (cell.state === "leaked") return `${user} should not see ${record}, but got it with this call:`;
  if (cell.state === "allowed") return `${user} may see ${record}, and reached it with this call:`;
  if (cell.state === "blocked") return `${user} may see ${record}, but no call returned it.`;
  return `${user} may not see ${record}, and no call by ${user} returned it.`;
}

export default function PermissionGrid({
  users,
  records,
  bugs,
  grids,
}: {
  users: string[];
  records: string[];
  bugs: Bug[];
  grids: Record<string, Grid>;
}) {
  const [on, setOn] = useState<string[]>([]);
  const [picked, setPicked] = useState<{ user: string; record: string } | null>(null);

  // Keys list the bugs in the same order as `bugs`.
  const grid = grids[bugs.filter((b) => on.includes(b.id)).map((b) => b.id).join(",")] ?? grids[""];
  const leaks = Object.values(grid.cells)
    .flatMap((row) => Object.values(row))
    .filter((c) => c.state === "leaked").length;
  const cell = picked ? grid.cells[picked.user][picked.record] : null;

  const toggle = (id: string) =>
    setOn((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
      <div className="space-y-2">
        <p className="font-mono text-xs text-slate-500">plant a bug in the server</p>
        {bugs.map((b) => {
          const active = on.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(b.id)}
              className={`block w-full cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                active ? "border-accent bg-accent/10" : "border-line hover:border-slate-600"
              }`}
            >
              <span className="flex items-center justify-between gap-2 text-sm text-slate-200">
                {b.label}
                <span className={`font-mono text-xs ${active ? "text-accent" : "text-slate-500"}`}>
                  {active ? "on" : "off"}
                </span>
              </span>
              <span className="mt-1 block text-xs text-slate-500">{b.about}</span>
            </button>
          );
        })}
      </div>

      <div className="card min-w-0 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2" aria-live="polite">
          <p className={`font-mono text-2xl ${leaks ? "text-accent" : "text-emerald-300"}`}>
            {leaks} leaked
          </p>
          <p className="font-mono text-xs text-slate-500">
            {grid.calls.toLocaleString("en-US")} tool calls in this run
          </p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-separate border-spacing-1 font-mono text-xs">
            <thead>
              <tr>
                <th className="text-left font-normal text-slate-500">record</th>
                {users.map((u) => (
                  <th key={u} className="px-1 font-normal text-slate-300">{u}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r}>
                  <th className="whitespace-nowrap pr-2 text-left font-normal text-slate-400">{r}</th>
                  {users.map((u) => {
                    const c = grid.cells[u][r];
                    const style = cellStyle[c.state];
                    const selected = picked?.user === u && picked.record === r;
                    return (
                      <td key={u}>
                        <button
                          type="button"
                          aria-label={`${u}, ${r}: ${style.text}`}
                          aria-pressed={selected}
                          onClick={() => setPicked({ user: u, record: r })}
                          className={`w-full cursor-pointer rounded px-1.5 py-1.5 transition-colors hover:brightness-150 ${style.className} ${
                            selected ? "outline outline-2 outline-slate-200" : ""
                          }`}
                        >
                          {style.text}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 min-h-16 border-t border-line pt-3 text-sm text-slate-400" aria-live="polite">
          {picked && cell ? (
            <>
              <p>{explain(cell, picked.user, picked.record)}</p>
              {cell.call && <p className="mt-2 font-mono text-xs break-words text-slate-200">{cell.call}</p>}
            </>
          ) : (
            <p>Click a square to see what happened.</p>
          )}
        </div>
      </div>
    </div>
  );
}
