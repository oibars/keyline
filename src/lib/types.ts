export type BlueprintCategory =
  | "ai-agentic"
  | "saas-dashboard"
  | "pricing-conversion"
  | "onboarding-flow"
  | "navigation-command"
  | "booking-intake"
  | "developer-docs"
  | "fintech-billing"
  | "data-tables"
  | "forms-settings"
  | "mobile-patterns"
  | "editorial-landing";

export type UiStateKey =
  | "default"
  | "empty"
  | "loading"
  | "error"
  | "dialog"
  | "mobile_overflow";

export type LayoutArchetype =
  | "agent-stream"
  | "command-workspace"
  | "pricing-matrix"
  | "bento-dashboard"
  | "booking-calendar"
  | "docs-rail"
  | "data-table"
  | "onboarding-checklist"
  | "checkout-flow"
  | "settings-panel"
  | "mobile-sheet"
  | "split-hero";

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
    description: "Streaming tool calls, plan approvals, inline code diffs, citation drawers, and voice HUDs.",
  },
  {
    id: "saas-dashboard",
    label: "SaaS Dashboards",
    shortLabel: "Dashboards",
    description: "KPI bento grids, live log tails, trace waterfalls, quotas, and workspace shells.",
  },
  {
    id: "pricing-conversion",
    label: "Pricing & Paywalls",
    shortLabel: "Pricing",
    description: "Annual toggles, usage sliders, contextual soft paywalls, prorated upgrades, and ethical save flows.",
  },
  {
    id: "onboarding-flow",
    label: "Onboarding & Auth",
    shortLabel: "Onboarding",
    description: "Passkey sign-in, 4-step checklists, invite links, OAuth consent, and template empty states.",
  },
  {
    id: "navigation-command",
    label: "Command & Nav",
    shortLabel: "Command & Nav",
    description: "⌘K palettes, collapsible rails, floating selection toolbars, and composable facet filters.",
  },
  {
    id: "booking-intake",
    label: "Booking & Intake",
    shortLabel: "Booking",
    description: "3-pane timezone pickers, qualification wizards, price-in-cell calendars, and reschedule sheets.",
  },
  {
    id: "developer-docs",
    label: "Developer & Docs",
    shortLabel: "Dev & Docs",
    description: "3-column API Try-It consoles, synced SDK quickstarts, webhook replay logs, and key vaults.",
  },
  {
    id: "fintech-billing",
    label: "Fintech & Checkout",
    shortLabel: "Fintech",
    description: "Dual-approver wires, receipt OCR flags, express checkout, invoice builders, and dunning recovery.",
  },
  {
    id: "data-tables",
    label: "Data Grids & Views",
    shortLabel: "Data Grids",
    description: "Sticky-column tables, inline-editable spreadsheets, Table/Kanban/Timeline views, and CSV mappers.",
  },
  {
    id: "forms-settings",
    label: "Forms, RBAC & Settings",
    shortLabel: "Settings & RBAC",
    description: "RBAC permission matrices, slug type-in danger zones, notification routing, and block form builders.",
  },
  {
    id: "mobile-patterns",
    label: "390px Mobile Craft",
    shortLabel: "Mobile 390px",
    description: "Detent bottom sheets, thumb-zone tab bars, swipe-to-triage lists, and sticky price docks.",
  },
  {
    id: "editorial-landing",
    label: "Editorial Product",
    shortLabel: "Editorial",
    description: "Interactive product proof heroes, asymmetric bentos, spec comparisons, and release changelogs.",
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
  theme_mode: "light" | "dark";
  industry: string;
  layout_archetype: LayoutArchetype;
  has_live_capture: boolean;
  quality_score: number;
  captured_at: string;
  created_at: string;
  updated_at: string;
}

export interface FlowFrictionNote {
  step: number;
  pattern: string;
  risk: string;
  mitigation: string;
}

export interface FlowStep {
  step_number: number;
  title: string;
  screen_type: string;
  user_goal: string;
  system_response: string;
  key_ui_elements: string[];
  blueprint_id?: string;
  layout_archetype: LayoutArchetype;
  palette_oklch: string[];
}

export interface UserFlow {
  id: string;
  title: string;
  source_name: string;
  category: BlueprintCategory;
  industry: string;
  theme_mode: "light" | "dark";
  summary: string;
  step_count: number;
  friction_notes: FlowFrictionNote[];
  steps: FlowStep[];
  tags: string[];
  created_at: string;
}

export interface CollectionRecord {
  id: string;
  name: string;
  description: string;
  tags: string[];
  item_count: number;
  blueprint_ids: string[];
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

export interface CatalogQueryFilters {
  q?: string;
  category?: string;
  state?: string;
  theme?: string;
  industry?: string;
  density?: string;
  captureType?: "all" | "live" | "blueprint";
  sort?: "featured" | "newest" | "quality" | "alpha";
  limit?: number;
  offset?: number;
}
