// OpenClaw-Cloud — تعریف نوع‌ها برای AndroidHarness Cloud PoC
// فایل فقط نوع‌ها را تعریف می‌کند؛ هیچ-secret یا API Key در آن نیست.

export type TaskStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export type TaskType = "command" | "agent-task" | "analysis" | "code-review" | "test";

export type AgentRole =
  | "coordinator"
  | "programmer"
  | "architect"
  | "researcher"
  | "tester"
  | "security-reviewer"
  | "documenter";

export interface TaskInput {
  type: TaskType;
  command?: string;
  agentRole?: AgentRole;
  params?: Record<string, unknown>;
  dedupKey?: string; // جلوگیری از اجرا تکراری
}

export interface TaskResult {
  taskId: string;
  status: TaskStatus;
  output?: string;
  error?: string;
  logs: string[];
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
}

export interface TaskRecord {
  id: string;
  type: TaskType;
  status: TaskStatus;
  input: TaskInput;
  result: TaskResult | null;
  createdAt: string;
  updatedAt: string;
}

export interface AgentInfo {
  role: AgentRole;
  name: string;
  implemented: boolean; // فقط اجنت‌های پیاده‌سازی‌شده و آزمایش‌شده true می‌شوند
  description: string;
}

export interface CloudConfig {
  gatewayPort: number;
  bind: "lan" | "loopback";
  authToken: string | undefined;
  maxConcurrentTasks: number;
  taskTimeoutMs: number;
}
