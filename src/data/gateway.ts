import snapshot from "./gateway-snapshot.json";

export type ToolRow = { tool: string; calls: number; denied: number; p50_ms: number; p95_ms: number; tokens: number };
export type Call = { id: number; ts: string; user: string; tool: string; allowed: boolean; reason: string; latency_ms: number | null };
export type Gateway = {
  generated: string;
  source: string;
  summary: {
    calls: number;
    allowed: number;
    denied: number;
    tools: ToolRow[];
    denial_reasons: { reason: string; count: number }[];
  };
  recent_denied: Call[];
  redteam: {
    layer1: { calls: number; users: number; forbidden_pairs: number; leaks: number; allowed_pairs: number; over_blocked: number };
    cases: { total: number; passed: number; by_category: Record<string, [number, number]> };
  };
};

const RESULTS_URL = "https://raw.githubusercontent.com/ayush51/agent-gateway/main/results/dashboard.json";

/** The gateway's latest committed audit snapshot, rechecked hourly. The bundled copy wins when it is newer. */
export async function getGateway(): Promise<Gateway> {
  const bundled = snapshot as unknown as Gateway;
  try {
    const res = await fetch(RESULTS_URL, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = (await res.json()) as Gateway;
      const usable = data.summary?.tools?.length && data.redteam?.cases;
      if (usable && data.generated > bundled.generated) return data;
    }
  } catch {
    // GitHub unreachable or bad data: show the bundled copy.
  }
  return bundled;
}
