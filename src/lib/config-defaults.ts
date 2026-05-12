// ─────────────────────────────────────────────────────────────────────────────
//  Documentation config defaults — Audoclyphia Platform Frontend
//  These values are merged with saved JSONB when rendering the config UI.
//  Omitting a key = autodetect by the orchestrator (README markdown, UML diagrams).
// ─────────────────────────────────────────────────────────────────────────────

export type ReadmeAudience = "users" | "developers" | "contributors" | "internal";
export type ReadmeGoal =
  | "get_started_fast"
  | "api_reference"
  | "contribution_focused"
  | "architecture_overview";
export type ReadmeVerbosity = "minimal" | "standard" | "detailed";
export type ReadmeTone = "neutral" | "friendly" | "formal";
export type ReadmeBadgePolicy = "none" | "detected" | "custom";

export const ALL_README_SECTIONS = [
  "title_description",
  "project_overview",
  "features",
  "requirements",
  "installation",
  "quickstart",
  "usage",
  "configuration",
  "api",
  "cli_reference",
  "architecture",
  "project_structure",
  "development",
  "testing",
  "contributing",
  "license",
] as const;

export type ReadmeSection = (typeof ALL_README_SECTIONS)[number];

export interface MarkdownOutputConfig {
  file_path: string;
  title?: string;
  tone?: ReadmeTone;
  sections?: ReadmeSection[];
  include_badges?: boolean;
  include_folder_structure?: boolean;
  image_path?: string;
}

export interface ReadmeConfig {
  audience?: ReadmeAudience;
  goal?: ReadmeGoal;
  verbosity?: ReadmeVerbosity;
  tone?: ReadmeTone;
  include_badges?: ReadmeBadgePolicy;
  custom_badges?: string[];
  sections?: ReadmeSection[];
  project_scope?: boolean;
  /** When present → Manual mode. When absent → Autodetect mode. */
  markdown?: MarkdownOutputConfig[];
}

export type UmlType = "class" | "sequence" | "architecture";
export type UmlSyntax = "mermaid" | "plantuml";

export interface UmlDiagramConfig {
  type: UmlType;
  syntax?: UmlSyntax;
  title?: string;
  description?: string;
  include_in_readme?: boolean;
  include_legend?: boolean;
  style?: string;
  scope?: string;
  whole_project?: boolean;
}

export type CommentStyle = "docstring" | "inline" | "block" | "auto";
export type CommentVerbosity = "minimal" | "standard" | "detailed";

export interface CommentsConfig {
  comment_style?: CommentStyle;
  verbosity?: CommentVerbosity;
  comment_public_only?: boolean;
}

export type ChangelogFormat = "keepachangelog" | "conventional" | "simple";

export interface ChangelogConfig {
  format_style?: ChangelogFormat;
  version?: string;
}

export type ApiOutputFormat = "openapi_yaml" | "openapi_json" | "markdown";

export interface ApiConfig {
  output_format?: ApiOutputFormat;
}

export interface DocumentationConfigPayload {
  /** Freetext injection for markdown generation (branding, social links, etc.) */
  user_prompt?: string;
  readme?: ReadmeConfig;
  /** When null/absent → Autodetect UML diagrams. When array → Manual mode. */
  uml?: UmlDiagramConfig[] | null;
  comments?: CommentsConfig;
  changelog?: ChangelogConfig;
  api?: ApiConfig;
}

// ── Defaults (what the UI shows when no saved config exists) ──────────────────

export const README_DEFAULTS: ReadmeConfig = {
  audience: "developers",
  goal: "get_started_fast",
  verbosity: "standard",
  tone: "neutral",
  include_badges: "detected",
  custom_badges: [],
  sections: [
    "title_description",
    "project_overview",
    "features",
    "requirements",
    "installation",
    "quickstart",
    "usage",
  ],
  project_scope: false,
  // markdown intentionally omitted = autodetect
};

export const COMMENTS_DEFAULTS: CommentsConfig = {
  comment_style: "auto",
  verbosity: "standard",
  comment_public_only: false,
};

export const CHANGELOG_DEFAULTS: ChangelogConfig = {
  format_style: "keepachangelog",
  version: "Unreleased",
};

export const API_DEFAULTS: ApiConfig = {
  output_format: "openapi_yaml",
};

export const CONFIG_DEFAULTS: DocumentationConfigPayload = {
  user_prompt: "",
  readme: README_DEFAULTS,
  uml: null, // null = autodetect
  comments: COMMENTS_DEFAULTS,
  changelog: CHANGELOG_DEFAULTS,
  api: API_DEFAULTS,
};

/** Merge a saved JSONB config with defaults — saved values win. */
export function mergeWithDefaults(
  saved: Record<string, unknown>
): DocumentationConfigPayload {
  return {
    user_prompt: (saved.user_prompt as string | undefined) ?? CONFIG_DEFAULTS.user_prompt,
    readme: {
      ...README_DEFAULTS,
      ...(saved.readme as ReadmeConfig | undefined),
    },
    uml: (saved.uml as UmlDiagramConfig[] | null | undefined) ?? null,
    comments: {
      ...COMMENTS_DEFAULTS,
      ...(saved.comments as CommentsConfig | undefined),
    },
    changelog: {
      ...CHANGELOG_DEFAULTS,
      ...(saved.changelog as ChangelogConfig | undefined),
    },
    api: {
      ...API_DEFAULTS,
      ...(saved.api as ApiConfig | undefined),
    },
  };
}
