// ─────────────────────────────────────────────
//  Domain entity types — Audoclyphia frontend
//  Source of truth: PRD §14 + Backend API v1.0
// ─────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface GitHubInstallation {
  id: string;
  userId: string;
  installationId: number;
  accountLogin: string;
  accountType: "User" | "Organization";
  suspendedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Projects ──────────────────────────────────

export interface RepoStatusCounts {
  repoCount: number;
  indexedCount: number;
  pendingCount: number;
  indexingCount: number;
  errorCount: number;
  suspendedCount: number;
}

export interface Project extends RepoStatusCounts {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  publicUrlSlug: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectBody {
  name: string;
  description?: string;
  isPublic?: boolean;
  publicUrlSlug?: string;
  /** GitHub repo IDs (githubRepoId integers) to link at creation time */
  repositoryIds?: number[];
  mainRepositoryId?: number;
}

export interface UpdateProjectBody {
  name?: string;
  description?: string;
  isPublic?: boolean;
  publicUrlSlug?: string;
}

// ── Repositories ──────────────────────────────

export type RepoStatus =
  | "pending"
  | "indexing"
  | "indexed"
  | "error"
  | "generating";

export interface Repository {
  id: string;
  projectId: string;
  githubRepoId: number;
  fullName: string; // "owner/repo-name"
  defaultBranch: string;
  status: RepoStatus;
  lastSyncedAt: string | null;
  installationId: number;
  isSupported: boolean;
  isMain: boolean;
}

export interface AvailableRepo {
  githubRepoId: number;
  fullName: string;
  defaultBranch: string;
  isPrivate: boolean;
  installationId: number;
  isSupported: boolean;
}

export interface AddRepositoryBody {
  githubRepoId: number;
  installationId: number;
  fullName: string;
}

// ── Documentation ─────────────────────────────

export type DocType =
  | "readme"
  | "api"
  | "uml"
  | "changelog"
  | "inline_comments";

export interface GeneratedDocument {
  id: string;
  repositoryId: string;           // FK → repositories.id
  docType: DocType;
  outputFormat: string;           // "markdown" | "yaml" | "mermaid" | "svg" etc.
  filePath: string ;
  commitSha: string | null;
  contentHash: string | null;
  storageUrl: string | null;
  generationStartedAt: string | null;
  generationCompletedAt: string | null;
  generatedAt: string;
  metadata: Record<string, unknown> | null;
  content: string | null;
}

export interface DocumentationConfig {
  repoId: string;
  config: Record<string, unknown>;
}

// ── Members ───────────────────────────────────

export type MemberRole = "owner" | "member";

export interface ProjectMember {
  userId: string;
  projectId: string;
  role: MemberRole;
  displayName: string | null;
  avatarUrl: string | null;
  email: string;
  addedAt: string;
  status?: "active" | "invited";
  invitationId?: string;
  expiresAt?: string | null;
}

export interface InviteMemberBody {
  email: string;
  role?: MemberRole;
}

export interface UpdateMemberRoleBody {
  role: MemberRole;
}

// ── Pagination ────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ── Chatbot ───────────────────────────────────

export interface ChatSession {
  session_id: string;
  user_id: string;
  project_id: string;
  repo_id: string;
  created_at?: string;
  updated_at?: string;
  /** Derived label shown in UI — first message preview or timestamp */
  title?: string;
}

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: ChatRole;
  content: string;
  timestamp?: string;
}

/** A single NDJSON chunk from POST /chat/stream */
export interface ChatStreamChunk {
  type: "text" | "thinking" | "error" | "done";
  content?: string;
  session_id?: string;
  error?: string;
}

export interface ChatRequest {
  query: string;
  user_id: string;
  project_id: string;
  repo_id: string;
  session_id?: string | null;
  think: boolean;
}

export interface CreateSessionRequest {
  user_id: string;
  project_id: string;
  repo_id: string;
}

export interface ChatHistoryResponse {
  history: ChatMessage[];
}

export interface ChatSessionsResponse {
  sessions: ChatSession[];
}


// ────────────────── Notifications ────────────────────────

export interface ProjectInviteData {
  projectId: string;
  projectName: string;
  role: MemberRole;
  inviterName: string;
  inviteLink: string;
  token: string;
}

export type AppNotification =
  | {
      id: string;
      userId: string;
      type: "PROJECT_INVITE";
      data: ProjectInviteData;
      isRead: boolean;
      createdAt: string;
    }
  | {
      id: string;
      userId: string;
      type: string;
      data: Record<string, unknown>;
      isRead: boolean;
      createdAt: string;
    };