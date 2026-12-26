// The pipeline as data: 13 stations, 14 connections and the questions people
// arrive with. Wording follows the pipeline diagram (Figma file
// PdCknmTkOUb3b2CpLAIZZg, live board). Change a fact there first, then here.

export type StationId =
  | "outside" | "customs" | "figma" | "mcp" | "code" | "pr" | "gate"
  | "demo" | "map" | "rules" | "story" | "diff" | "evals";

export type Station = {
  name: string;
  role: string;
  body: string;
  /** What the person does at this stop. */
  you: string;
  /** The station's dot color on the diagram. */
  color: string;
  /** Cell on the untangled map: column 0 to 5, row 0 to 4. */
  col: number;
  row: number;
};

export const STATIONS: Record<StationId, Station> = {
  outside: {
    color: "#f43f5e", name: "Outside Work", role: "Made outside the system",
    body: "Something made in Claude, v0, Figma Make or Cursor shows up at the door. The star rating came in this way.",
    you: "You decide it is worth bringing in.", col: 0, row: 0,
  },
  customs: {
    color: "#14b8a6", name: "Customs Desk", role: "Lane 1. Run three times",
    body: "First question: do we already have it? If so, use ours. If not, raw values are swapped for existing tokens by role.",
    you: "The swap happens once you approve it.", col: 0, row: 1,
  },
  figma: {
    color: "#ff3b1f", name: "Figma Desktop", role: "Designer. Source of truth",
    body: "A change in the Variables panel is the starting point. Nothing moves until a token is approved.",
    you: "You approve the token and run /sync.", col: 0, row: 2,
  },
  mcp: {
    color: "#a855f7", name: "Figma MCP Server", role: "Native. Two-way read and write",
    body: "/sync only reads the live file. Any writes go to a scratch file first.",
    you: "Nothing here. The live file changes only when you ask.", col: 1, row: 2,
  },
  code: {
    color: "#f97316", name: "Claude Code", role: "The orchestrator",
    body: "It matches by variable ID, compares names, bindings and values, and flags spacing breaks.",
    you: "New variables wait as drafts until you approve them.", col: 2, row: 2,
  },
  pr: {
    color: "#facc15", name: "Pull Request", role: "Opened by /sync as a draft",
    body: "The paperwork is filled in and the request is assigned to you. It is marked ready once every check is green.",
    you: "You review it when it turns ready.", col: 3, row: 2,
  },
  gate: {
    color: "#22c55e", name: "The Gate", role: "GitHub. Protected main",
    body: "Checks, paperwork and the token guard all have to pass before anything reaches main.",
    you: "You merge. Nobody else holds the key.", col: 4, row: 2,
  },
  demo: {
    // White on the diagram. It follows the ink, so it still shows on a light ground.
    color: "var(--text)", name: "Demo Page", role: "Vercel. Auto-deploy",
    body: "Every pull request gets a preview. Main goes live as the demo page, with rollbacks.",
    you: "Nothing here. It ships on merge.", col: 5, row: 2,
  },
  map: {
    color: "#0ea5e9", name: "design-map.json", role: "Translation dictionary",
    body: "Claude Code reads it first to know which Figma collections to pull. On every sync that finds a change it writes the new values, aliases and a log entry back.",
    you: "Nothing here. The update rides in the same pull request you review.", col: 2, row: 1,
  },
  rules: {
    color: "#38bdf8", name: "guidelines/", role: "The rule book",
    body: "Rules written as orders, with one owner per fact. Lessons from releases land here.",
    you: "You own what becomes a rule.", col: 2, row: 3,
  },
  story: {
    color: "#ec4899", name: "Storybook", role: "Component library",
    body: "Every variant and state lives here, with a light and dark switch. Its screenshots feed the comparison.",
    you: "Nothing here. It serves what exists.", col: 3, row: 3,
  },
  diff: {
    color: "#84cc16", name: "Pixel Diff", role: "Run by hand. Flags, does not block",
    body: "Mapped stories are compared with their Figma frames. Anything over 2% off gets flagged.",
    you: "Eyes judge, diffs measure. You make the call.", col: 3, row: 4,
  },
  evals: {
    color: "#6366f1", name: "Release + Evals", role: "Run by hand. Baselines logged",
    body: "Versions, changelog and impact report. Test run results are logged against baselines.",
    you: "You decide the gaps still open.", col: 2, row: 4,
  },
};

export type EdgeId =
  | "outside-customs" | "customs-figma" | "figma-mcp" | "mcp-code" | "code-pr"
  | "pr-gate" | "gate-demo" | "code-map" | "rules-code" | "story-code"
  | "pr-story" | "story-diff" | "diff-evals" | "evals-rules";

// Map geometry in px. A station is NODE_W by NODE_H and sits at
// (col * COL_PITCH, row * ROW_PITCH). Each connection is one or more straight
// segments [left, top, width, height], laid out so that no two cross.
export const NODE_W = 148;
export const NODE_H = 44;
export const COL_PITCH = 178;
export const ROW_PITCH = 76;
export const MAP_W = 5 * COL_PITCH + NODE_W;
export const MAP_H = 4 * ROW_PITCH + NODE_H;

export const EDGES: Record<EdgeId, [number, number, number, number][]> = {
  "outside-customs": [[74, 44, 2, 32]],
  "customs-figma": [[74, 120, 2, 32]],
  "figma-mcp": [[148, 173, 30, 2]],
  "mcp-code": [[326, 173, 30, 2]],
  "code-pr": [[504, 173, 30, 2]],
  "pr-gate": [[682, 173, 30, 2]],
  "gate-demo": [[860, 173, 30, 2]],
  "code-map": [[429, 120, 2, 32]],
  "rules-code": [[404, 196, 2, 32]],
  "story-code": [[582, 211, 2, 17], [454, 211, 130, 2], [454, 196, 2, 16]],
  "pr-story": [[632, 196, 2, 32]],
  "story-diff": [[607, 272, 2, 32]],
  "diff-evals": [[504, 325, 30, 2]],
  "evals-rules": [[429, 272, 2, 32]],
};

export type Question = {
  label: string;
  answer: string;
  /** The stops of the walk-through, in order. */
  steps: StationId[];
  /** Stations the path passes through without stopping. */
  passes?: StationId[];
  edges: EdgeId[];
  /** Words for a stop that differ from the station's own on this path. */
  overrides?: Partial<Record<StationId, { body: string; you: string }>>;
};

export const QUESTIONS: Question[] = [
  {
    label: "I changed a color in Figma. What happens next?",
    answer:
      "You approve the token and run /sync. Claude Code reads the file, matches by variable ID, updates design-map.json and the code, and opens a draft pull request. Once every check is green you merge, and main goes live on the demo page.",
    steps: ["figma", "mcp", "code", "map", "pr", "gate", "demo"],
    edges: ["figma-mcp", "mcp-code", "code-map", "code-pr", "pr-gate", "gate-demo"],
  },
  {
    label: "Someone built a component in v0. How does it get in?",
    answer:
      "It stops at the Customs Desk first, which asks: do we already have it? If so, we use ours. If not, its raw values are swapped for existing tokens once you approve, it lands in a scratch file, and a pull request carries it in.",
    steps: ["outside", "customs", "figma", "pr", "gate"],
    passes: ["mcp", "code", "map"],
    edges: ["outside-customs", "customs-figma", "figma-mcp", "mcp-code", "code-map", "code-pr", "pr-gate"],
    overrides: {
      figma: {
        body: "It lands in a scratch file first, never straight in the live library.",
        you: "You check the scratch file before it goes further.",
      },
      pr: {
        body: "From here it rides the same line as any token change: paperwork filled in, checks run, assigned to you.",
        you: "You review it when it turns ready.",
      },
    },
  },
  {
    label: "How do we know the code matches the design?",
    answer:
      "Storybook holds every variant and state. Pixel Diff compares mapped stories with their Figma frames and flags anything over 2% off, in light mode at resting state. It runs by hand and flags without blocking, so eyes judge and diffs measure.",
    steps: ["story", "diff", "evals"],
    edges: ["story-diff", "diff-evals"],
  },
  {
    label: "Who can ship to production?",
    answer:
      "Only you. Main is protected, so checks, paperwork and the token guard all have to pass, and then you merge. Vercel deploys on merge, with rollbacks.",
    steps: ["pr", "gate", "demo"],
    edges: ["pr-gate", "gate-demo"],
  },
  {
    label: "Where do the rules live, and how do they change?",
    answer:
      "They live in guidelines/, written as orders with one owner per fact. They change when a release teaches something: results are logged, lessons become rules, and Claude Code follows them on the next run.",
    steps: ["diff", "evals", "rules", "code"],
    edges: ["diff-evals", "evals-rules", "rules-code"],
  },
];
