export type BlueprintCategory =
  | "ai-agentic"
  | "saas-dashboard"
  | "pricing-conversion"
  | "onboarding-flow"
  | "navigation-command"
  | "booking-intake"
  | "developer-docs"
  | "editorial-landing";

export type UiStateKey =
  | "default"
  | "empty"
  | "loading"
  | "error"
  | "dialog"
  | "mobile_overflow";

export interface CategoryMeta {
  id: BlueprintCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "ai-agentic",
    label: "AI & Agentic UX",
    shortLabel: "AI & Agentic",
    description: "Streaming tool calls, plan approval cards, citation drawers, and chat+canvas layouts.",
  },
  {
    id: "saas-dashboard",
    label: "SaaS Dashboards",
    shortLabel: "Dashboards",
    description: "Dense operational consoles, observability views, and high-signal data workspaces.",
  },
  {
    id: "pricing-conversion",
    label: "Pricing & Conversion",
    shortLabel: "Pricing",
    description: "Plan toggles, comparison matrices, usage sliders, and enterprise trust sections.",
  },
  {
    id: "onboarding-flow",
    label: "Onboarding & Flows",
    shortLabel: "Onboarding",
    description: "Progressive setup checklists, workspace creation, and first-run activation.",
  },
  {
    id: "navigation-command",
    label: "Navigation & Command",
    shortLabel: "Command & Nav",
    description: "Keyboard-first command palettes, mega-menus, and multi-workspace switchers.",
  },
  {
    id: "booking-intake",
    label: "Booking & Intake",
    shortLabel: "Booking",
    description: "Calendar slot pickers, service scheduling, and friction-minimized intake forms.",
  },
  {
    id: "developer-docs",
    label: "Developer & Docs",
    shortLabel: "Dev & Docs",
    description: "Interactive API sandboxes, split code playgrounds, and structured documentation.",
  },
  {
    id: "editorial-landing",
    label: "Editorial Product",
    shortLabel: "Editorial",
    description: "High-craft product stories with disciplined typography and live interactive proof.",
  },
];

export const STATE_META: Record<
  UiStateKey,
  { label: string; shortLabel: string; hint: string }
> = {
  default: {
    label: "Default State",
    shortLabel: "Default",
    hint: "Primary populated view with realistic data density.",
  },
  empty: {
    label: "Empty State",
    shortLabel: "Empty",
    hint: "Zero-data onboarding prompt with clear single primary action.",
  },
  loading: {
    label: "Loading Skeleton",
    shortLabel: "Loading",
    hint: "Layout-stable shimmer or progressive stream without CLS shift.",
  },
  error: {
    label: "Inline Error",
    shortLabel: "Error",
    hint: "Actionable recovery cue preserving user input and context.",
  },
  dialog: {
    label: "Confirmation & Dialog",
    shortLabel: "Dialog",
    hint: "Destructive action guard or focused modal with keyboard escape.",
  },
  mobile_overflow: {
    label: "390px Mobile Overflow",
    shortLabel: "Mobile 390px",
    hint: "Small-screen reflow, bottom sheet or drawer collapse, zero horizontal scroll.",
  },
};

export interface UxTradeoffs {
  when_to_use: string[];
  breaks_when: string[];
  conversion_mechanics: string[];
}

export interface OklchSwatch {
  role: string;
  value: string;
  usage: string;
}

export interface DesignTokens {
  palette_oklch: OklchSwatch[];
  typography: {
    display: string;
    body: string;
    mono: string;
    scale_notes: string;
  };
  spacing_rhythm: string;
  radii: string;
  motion_spec: string;
  surface_elevation: string;
}

export interface DomRegion {
  slot: string;
  role: string;
  selector_hint: string;
  layout_rule: string;
  responsive_behavior: string;
}

export interface DomAnatomy {
  regions: DomRegion[];
  landmark_count: number;
  interactive_elements: number;
  density_score: "compact" | "balanced" | "spacious";
}

export interface StateSpec {
  state: UiStateKey;
  behavior: string;
  copy_rule: string;
  visual_cue: string;
  skeleton_snippet: string;
}

export interface Blueprint {
  id: string;
  title: string;
  source_name: string;
  source_url: string;
  category: BlueprintCategory;
  platform: "web" | "mobile-web";
  summary: string;
  ux_tradeoffs: UxTradeoffs;
  design_tokens: DesignTokens;
  dom_anatomy: DomAnatomy;
  layout_skeleton: string;
  design_md: string;
  desktop_screenshot_url: string;
  mobile_screenshot_url: string;
  states: StateSpec[];
  tags: string[];
  is_public: boolean;
  captured_at: string;
  created_at: string;
  updated_at: string;
}

export interface CritiqueFinding {
  severity: "critical" | "major" | "minor";
  dimension: "hierarchy" | "spacing" | "contrast" | "type_wrap" | "states" | "mobile";
  issue: string;
  fix: string;
  reference_cue: string;
}

export interface CritiqueRecord {
  id: string;
  target_url: string | null;
  target_label: string;
  reference_ids: string[];
  score: number;
  summary: string;
  findings: CritiqueFinding[];
  created_at: string;
}
