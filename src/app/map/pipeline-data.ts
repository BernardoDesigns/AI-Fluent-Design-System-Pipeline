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
  /**
   * The card description on the live Figma board, word for word. Shown when the
   * station is hovered on the map. Sentences about past test runs are left out
   * (outside, customs, evals): a visitor has no context for them.
   */
  tip: string;
  /** The station's dot color on the diagram. */
  color: string;
  /** Cell on the untangled map: column 0 to 5, row 0 to 4. */
  col: number;
  row: number;
};

export const STATIONS: Record<StationId, Station> = {
  outside: {
    color: "#f43f5e", name: "Outside Work", role: "Made outside the system",
    body: "Something made in Claude, v0, Figma Make or Cursor shows up at the door.",
    you: "You decide it is worth bringing in.",
    tip: "Made in Claude, v0, Figma Make or Cursor.",
    col: 0, row: 0,
  },
  customs: {
    color: "#14b8a6", name: "Customs Desk", role: "Lane 1. Run three times",
    body: "First question: do we already have it? If so, use ours. If not, raw values are swapped for existing tokens by role.",
    you: "The swap happens once you approve it.",
    tip: "Asks first: do we already have it? If so, use ours. If not, swap raw values for existing tokens by role, once you approve.",
    col: 0, row: 1,
  },
  figma: {
    color: "#ff3b1f", name: "Figma Desktop", role: "Designer. Source of truth",
    body: "A change in the Variables panel is the starting point. Nothing moves until a token is approved.",
    you: "You approve the token and run /sync.",
    tip: "Changes in the Variables panel are the starting point. Approve a token and /sync brings it to code. Obra shadcn/ui Kit.",
    col: 0, row: 2,
  },
  mcp: {
    color: "#a855f7", name: "Figma MCP Server", role: "Native. Two-way read and write",
    body: "/sync only reads the live file. Any writes go to a scratch file first.",
    you: "Nothing here. The live file changes only when you ask.",
    tip: "/sync only reads, via the plugin or claude.ai connector. Writes go to scratch. The live file changes only when you ask.",
    col: 1, row: 2,
  },
  code: {
    color: "#f97316", name: "Claude Code", role: "The orchestrator",
    body: "It matches by variable ID, compares names, bindings and values, and flags spacing breaks.",
    you: "New variables wait as drafts until you approve them.",
    tip: "Runs /sync: matches by variable ID, diffs names, bindings and values, flags spacing breaks. New variables become drafts you approve.",
    col: 2, row: 2,
  },
  pr: {
    color: "#facc15", name: "Pull Request", role: "Opened by /sync as a draft",
    body: "The paperwork is filled in and the request is assigned to you. It is marked ready once every check is green.",
    you: "You review it when it turns ready.",
    tip: "Paperwork filled in, assigned to you. Marked ready only once every check is green.",
    col: 3, row: 2,
  },
  gate: {
    color: "#22c55e", name: "The Gate", role: "GitHub. Protected main",
    body: "Checks, paperwork and the token guard all have to pass before anything reaches main.",
    you: "You merge. Nobody else holds the key.",
    tip: "checks ok, paperwork and token guard must pass. Then you merge. Nobody else holds the key.",
    col: 4, row: 2,
  },
  demo: {
    // White on the diagram. It follows the ink, so it still shows on a light ground.
    color: "var(--text)", name: "Demo Page", role: "Vercel. Auto-deploy",
    body: "Every pull request gets a preview. Main goes live as the demo page, with rollbacks.",
    you: "Nothing here. It ships on merge.",
    tip: "Builds a preview for every PR. Main goes live as the Next.js demo page, with rollbacks.",
    col: 5, row: 2,
  },
  map: {
    color: "#0ea5e9", name: "design-map.json", role: "Translation dictionary",
    body: "Claude Code reads it first to know which Figma collections to pull. On every sync that finds a change it writes the new values, aliases and a log entry back.",
    you: "Nothing here. The update rides in the same pull request you review.",
    tip: "Maps Figma variable IDs to CSS properties and Tailwind keys. Updated only by /sync.",
    col: 2, row: 1,
  },
  rules: {
    color: "#38bdf8", name: "guidelines/", role: "The rule book",
    body: "Rules written as orders, with one owner per fact. Lessons from releases land here.",
    you: "You own what becomes a rule.",
    tip: "Rules written as orders, one owner per fact. Component tokens only on demand.",
    col: 2, row: 3,
  },
  story: {
    color: "#ec4899", name: "Storybook", role: "Component library",
    body: "Every variant and state lives here, with a light and dark switch. Its screenshots feed the comparison.",
    you: "Nothing here. It serves what exists.",
    tip: "Every variant and state, now with a light/dark switch. Serves a components manifest to Claude Code over MCP.",
    col: 3, row: 3,
  },
  diff: {
    color: "#84cc16", name: "Pixel Diff", role: "Run by hand. Flags, does not block",
    body: "Mapped stories are compared with their Figma frames. Anything over 2% off gets flagged.",
    you: "Eyes judge, diffs measure. You make the call.",
    tip: "Compares mapped stories with their Figma frames and flags anything over 2% off. Light mode, resting state. Eyes judge, diffs measure.",
    col: 3, row: 4,
  },
  evals: {
    color: "#6366f1", name: "Release + Evals", role: "Run by hand. Baselines logged",
    body: "Versions, changelog and impact report. Test run results are logged against baselines.",
    you: "You decide the gaps still open.",
    tip: "Versions, changelog and impact report work.",
    col: 2, row: 4,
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
  /** The stops of the walk-through, in order. */
  steps: StationId[];
  /** Stations the path passes through without stopping. */
  passes?: StationId[];
  edges: EdgeId[];
  /** Words for a stop that differ from the station's own on this path. */
  overrides?: Partial<Record<StationId, { role?: string; body: string; you: string }>>;
};

export const QUESTIONS: Question[] = [
  {
    label: "I changed a color in Figma. What happens next?",
    steps: ["figma", "mcp", "code", "map", "pr", "gate", "demo"],
    // Storybook loads the same token CSS as the demo page, so it changes too.
    passes: ["story"],
    edges: ["figma-mcp", "mcp-code", "code-map", "code-pr", "pr-story", "pr-gate", "gate-demo"],
    overrides: {
      pr: {
        body: "The paperwork is filled in and the request is assigned to you. Storybook picks up the new color from the same change, so every story shows it.",
        you: "You review it when it turns ready.",
      },
    },
  },
  {
    label: "Someone built a component in v0. How does it get in?",
    // The order in guidelines/governance/bringing-work-in.md: the stories are
    // written with the component, before the pull request opens.
    steps: ["outside", "customs", "figma", "code", "story", "pr", "gate"],
    passes: ["mcp", "map"],
    edges: [
      "outside-customs", "customs-figma", "figma-mcp", "mcp-code", "code-map",
      "story-code", "pr-story", "code-pr", "pr-gate",
    ],
    overrides: {
      figma: {
        body: "It lands in a scratch file first, never straight in the live library.",
        you: "You check the scratch file before it goes further.",
      },
      code: {
        body: "It rebuilds the component with the approved tokens and the system's own prop names, then writes a story for every state.",
        you: "Nothing here. It works from the swaps you approved.",
      },
      story: {
        body: "The new component gets its own stories, one for every state. Once it is merged, Claude Code can find it here and reuse it.",
        you: "You compare the stories with the Figma version, side by side.",
      },
      pr: {
        role: "Opened as a draft",
        body: "From here it rides the same line as any token change: paperwork filled in, checks run, assigned to you.",
        you: "You review it when it turns ready.",
      },
      gate: {
        body: "Storybook has to build, and every other check has to pass. Then the component and its stories join the library together.",
        you: "You merge. Nobody else holds the key.",
      },
    },
  },
  {
    label: "How do we know the code matches the design?",
    steps: ["story", "diff", "evals"],
    edges: ["story-diff", "diff-evals"],
  },
  {
    label: "Who can ship to production?",
    steps: ["pr", "gate", "demo"],
    edges: ["pr-gate", "gate-demo"],
  },
  {
    label: "Where do the rules live, and how do they change?",
    steps: ["diff", "evals", "rules", "code", "pr", "gate"],
    edges: ["diff-evals", "evals-rules", "rules-code", "code-pr", "pr-gate"],
    overrides: {
      code: {
        body: "It reads the rules before it builds anything. When a rule needs to change, it writes the new wording on a branch.",
        you: "You say what the rule should be.",
      },
      pr: {
        role: "Opened as a draft",
        body: "A rule changes the same way code does: as a pull request, with the paperwork filled in.",
        you: "You read the new wording before it counts.",
      },
      gate: {
        body: "The same checks run as for any other change. Once merged, the new rule is what Claude Code reads next time.",
        you: "You merge. Nobody else holds the key.",
      },
    },
  },
];
