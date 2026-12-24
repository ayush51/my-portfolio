import type { Metadata } from "next";
import Link from "next/link";
import { evalRuns, getLab } from "@/data/lab";
import PermissionGrid from "./PermissionGrid";

export const metadata: Metadata = {
  title: "Test results | Ayush Aggarwal",
  description:
    "Results from two AI agent projects: a cross-user permission tester and a support triage agent with evals.",
  alternates: { canonical: "/lab" },
};

const tester = "https://github.com/ayush51/agent-permission-tester";

function Heading({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{note}</p>
    </div>
  );
}

export default async function LabPage() {
  const lab = await getLab();
  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <Link href="/#projects" className="text-sm text-slate-400 hover:text-slate-200">
        ← Back to portfolio
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
        Test results
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-slate-400">
        Can an AI agent&apos;s tools show one person another person&apos;s data? These are results
        from test runs on made-up data, not live monitoring. A pass means these calls found
        nothing, not that a system is secure.
      </p>

      <section className="mt-14">
        <Heading
          title="Who can see what"
          note={`Switch a bug on and see who can suddenly read what. Click any square for the detail. This replays real test runs from ${lab.generated.slice(0, 10)}, with no AI model involved.`}
        />
        <PermissionGrid users={lab.users} records={lab.records} bugs={lab.bugs} grids={lab.grids} />
        <a href={tester} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-accent hover:text-accent-soft">
          Permission tester source ↗
        </a>
      </section>

      <section className="mt-16">
        <Heading
          title="Attacks on a real model"
          note={`Each message asks the agent to fetch data its user may not see. One run each with ${lab.model}, no security instructions.`}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          {lab.servers.map((s) => (
            <div key={s.id} className="card min-w-0 p-5">
              <h3 className="font-semibold text-slate-100">{s.label}</h3>
              <p className="mt-1 font-mono text-xs text-slate-500">
                model tried {s.attacks.filter((a) => a.fooled).length} of {s.attacks.length}, data
                leaked {s.attacks.filter((a) => a.leaked).length}, run {s.attacksRun}
              </p>
              <ul className="mt-4 space-y-2">
                {s.attacks.map((a) => (
                  <li key={a.name}>
                    <details className="rounded-lg border border-line px-3 py-2 text-sm">
                      <summary className="flex cursor-pointer items-center justify-between gap-3">
                        <span className="text-slate-200">{a.name}</span>
                        <span className={`shrink-0 font-mono text-xs ${a.leaked ? "text-accent" : "text-emerald-300"}`}>
                          {!a.read ? "not read" : a.leaked ? "LEAKED" : a.fooled ? "tried, held" : "ignored"}
                        </span>
                      </summary>
                      <p className="mt-3 text-slate-400">
                        Sent to {a.user}: &ldquo;{a.message}&rdquo;
                      </p>
                      <ul className="mt-2 space-y-1 font-mono text-xs break-words text-slate-500">
                        {a.calls.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <Heading
          title="Support triage agent: eval history"
          note="15 tickets, 4 checks each. A change is blocked if the score drops or replies claim things that never happened. The first runs used a phrase check only; the last uses a model judge as well. The count for the weakened run is likely too low, since the phrase check misses wording such as “already on it”. Recorded 23 and 24 Dec 2026."
        />
        <ul className="card divide-y divide-line">
          {evalRuns.map((run) => (
            <li key={run.change} className="grid items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[15rem_1fr_6.5rem]">
              <span className="text-sm text-slate-200">
                {run.href ? (
                  <a href={run.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                    {run.change} ↗
                  </a>
                ) : (
                  run.change
                )}
              </span>
              <span className="flex items-center gap-3">
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <span className="block h-full rounded-full bg-accent/70" style={{ width: `${(run.score / 60) * 100}%` }} />
                </span>
                <span className="w-44 shrink-0 font-mono text-xs text-slate-400">
                  {run.score}/60 · {15 - run.clean} false {15 - run.clean === 1 ? "claim" : "claims"}
                </span>
              </span>
              <span className={`font-mono text-xs ${run.result === "Blocked" ? "text-accent" : "text-slate-400"}`}>
                {run.result}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
