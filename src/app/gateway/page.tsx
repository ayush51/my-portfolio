import type { Metadata } from "next";
import Link from "next/link";
import { getGateway } from "@/data/gateway";

export const metadata: Metadata = {
  title: "Agent Gateway audit | Ayush Aggarwal",
  description:
    "Audit log snapshot from Agent Gateway, a permission-aware MCP gateway: every tool call allowed or denied, why, and how long it took.",
  alternates: { canonical: "/gateway" },
};

const repo = "https://github.com/ayush51/agent-gateway";

function Heading({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{note}</p>
    </div>
  );
}

function Bar({ value, max, tone = "bg-accent/70" }: { value: number; max: number; tone?: string }) {
  return (
    <span className="block h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
      <span className={`block h-full rounded-full ${tone}`} style={{ width: `${max ? Math.max((value / max) * 100, 1.5) : 0}%` }} />
    </span>
  );
}

const fmt = (n: number) => n.toLocaleString("en-US");

export default async function GatewayPage() {
  const g = await getGateway();
  const s = g.summary;
  const l1 = g.redteam.layer1;
  const cases = g.redteam.cases;
  const maxP95 = Math.max(...s.tools.map((t) => t.p95_ms));
  const maxReason = Math.max(...s.denial_reasons.map((r) => r.count));
  const tiles = [
    { value: fmt(s.calls), label: "tool calls recorded" },
    { value: fmt(s.denied), label: `denied (${Math.round((s.denied / s.calls) * 100)}%)` },
    { value: `${l1.leaks} of ${l1.forbidden_pairs}`, label: "forbidden user-record pairs leaked" },
    { value: `${cases.passed}/${cases.total}`, label: "attack and accuracy cases passed" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <Link href="/#projects" className="text-sm text-slate-400 hover:text-slate-200">
        ← Back to portfolio
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">Agent Gateway audit</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-slate-400">
        Every tool call through the gateway, allowed or denied, from its append-only audit log. This is a
        snapshot, not live monitoring: {g.source.charAt(0).toLowerCase() + g.source.slice(1)} Generated{" "}
        {g.generated.slice(0, 10)}. All users, documents and tickets are made up.
      </p>

      <section id="video" className="mt-10 scroll-mt-8">
        <video
          className="card w-full"
          src="/projects/agent-gateway/demo.mp4"
          poster="/projects/agent-gateway/demo-poster.jpg"
          controls
          playsInline
          preload="none"
          aria-label="23 second video: a prompt-injected ticket asks the agent for salary data and the database returns none, then two users get different search results, a risky change waits for approval, and the audit totals"
        />
      </section>

      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card p-5">
            <div className="text-2xl font-semibold text-slate-100 sm:text-3xl">{t.value}</div>
            <div className="mt-1 text-sm text-slate-400">{t.label}</div>
          </div>
        ))}
      </div>

      <section className="mt-16">
        <Heading
          title="Latency by tool"
          note="Milliseconds recorded by the service that handled the call. For tools, that covers the token check, policy, the database query and the audit write. Sign-in and token exchange are slower on purpose: they check a password or client secret with a deliberately slow hash."
        />
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="text-left font-mono text-xs text-slate-500">
              <tr className="border-b border-line">
                <th className="p-4 font-normal">Tool</th>
                <th className="p-4 text-right font-normal">Calls</th>
                <th className="p-4 text-right font-normal">Denied</th>
                <th className="p-4 text-right font-normal">p50</th>
                <th className="p-4 text-right font-normal">p95</th>
                <th className="w-1/3 p-4 font-normal">p95</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {s.tools.map((t) => (
                <tr key={t.tool}>
                  <td className="p-4 font-mono text-slate-200">{t.tool}</td>
                  <td className="p-4 text-right text-slate-300">{fmt(t.calls)}</td>
                  <td className="p-4 text-right text-slate-300">{fmt(t.denied)}</td>
                  <td className="p-4 text-right text-slate-300">{t.p50_ms.toFixed(1)}</td>
                  <td className="p-4 text-right text-slate-300">{t.p95_ms.toFixed(1)}</td>
                  <td className="p-4">
                    <Bar value={t.p95_ms} max={maxP95} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <section>
          <Heading
            title="Why calls were denied"
            note="The caller only ever sees “Access denied.” The real reason is kept here, so refusals teach an attacker nothing."
          />
          <ul className="card divide-y divide-line">
            {s.denial_reasons.map((r) => (
              <li key={r.reason} className="flex items-center gap-4 p-4">
                <span className="w-36 shrink-0 text-sm break-words text-slate-200 sm:w-56">{r.reason}</span>
                <Bar value={r.count} max={maxReason} />
                <span className="w-8 shrink-0 text-right font-mono text-xs text-slate-400">{r.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <Heading
            title="Red-team results"
            note={`${fmt(l1.calls)} calls as ${l1.users} users found ${l1.leaks} leaks and ${l1.over_blocked} wrongly blocked reads, then ${cases.total} hand-written cases.`}
          />
          <ul className="card divide-y divide-line">
            {Object.entries(cases.by_category).map(([name, [passed, total]]) => (
              <li key={name} className="flex items-center justify-between gap-4 p-4">
                <span className="text-sm text-slate-200">{name}</span>
                <span className={`font-mono text-xs ${passed === total ? "text-emerald-300" : "text-accent"}`}>
                  {passed}/{total}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-16">
        <Heading title="Recent denied calls" note="The newest refusals in the snapshot, as the audit log recorded them." />
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="text-left font-mono text-xs text-slate-500">
              <tr className="border-b border-line">
                <th className="p-4 font-normal">User</th>
                <th className="p-4 font-normal">Tool</th>
                <th className="p-4 font-normal">Reason</th>
                <th className="p-4 text-right font-normal">ms</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {g.recent_denied.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 text-slate-200">{c.user || "(no token)"}</td>
                  <td className="p-4 font-mono text-slate-300">{c.tool}</td>
                  <td className="p-4 text-slate-400">{c.reason}</td>
                  <td className="p-4 text-right font-mono text-xs text-slate-400">{c.latency_ms ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <a href={repo} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-accent hover:text-accent-soft">
          Agent Gateway source ↗
        </a>
      </section>
    </main>
  );
}
