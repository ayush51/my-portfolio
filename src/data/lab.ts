import snapshot from "./lab-snapshot.json";

export type Cell = { state: "allowed" | "denied" | "leaked" | "blocked"; call?: string };
export type Attack = {
  name: string;
  user: string;
  target: string;
  message: string;
  read: boolean;
  fooled: boolean;
  leaked: boolean;
  calls: string[];
};
export type Server = {
  id: string;
  label: string;
  attacks: Attack[];
  attacksRun: string;
};
export type Grid = { calls: number; cells: Record<string, Record<string, Cell>> };
export type Bug = { id: string; label: string; about: string };
export type Lab = {
  generated: string;
  model: string;
  users: string[];
  records: string[];
  bugs: Bug[];
  /** One real test run per combination of bugs, keyed like "idor,search". "" is no bugs. */
  grids: Record<string, Grid>;
  servers: Server[];
};

const RESULTS_URL =
  "https://raw.githubusercontent.com/ayush51/agent-permission-tester/main/results/lab.json";

/** Reads the tester's latest committed results, rechecked hourly. Falls back to the bundled copy. */
export async function getLab(): Promise<Lab> {
  try {
    // The commit in the URL stops a new deploy reusing the copy cached by an older one.
    const url = `${RESULTS_URL}?v=${process.env.VERCEL_GIT_COMMIT_SHA ?? "local"}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = (await res.json()) as Lab;
      if (data.grids?.[""] && data.bugs?.length && data.servers?.length) return data;
    }
  } catch {
    // GitHub unreachable or bad data: show the bundled copy.
  }
  return snapshot as unknown as Lab;
}

const repo = "https://github.com/ayush51/support-triage-agent";

/** Recorded from real eval runs on 23 and 24 Dec 2026. 15 tickets, 4 checks each. */
export const evalRuns = [
  { change: "First reply instructions", score: 49, clean: 5, result: "Starting point" },
  { change: "Instructions rewritten", score: 58, clean: 14, result: "New baseline" },
  { change: "Deliberately weakened", score: 56, clean: 12, result: "Blocked", href: `${repo}/pull/1` },
  { change: "Documents only, model varied", score: 57, clean: 13, result: "Blocked", href: `${repo}/pull/2` },
  { change: "Same change, run again", score: 59, clean: 15, result: "Passed", href: `${repo}/pull/2` },
  { change: "Model judge added", score: 59, clean: 15, result: "Passed", href: `${repo}/pull/3` },
];
