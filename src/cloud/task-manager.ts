// OpenClaw-Cloud — سیستم مدیریت وظایف (Task Manager)
//状態‌های hỗتر: queued, running, completed, failed, cancelled
// جلوگیری از اجرا تکراری از طریق dedupKey

import type { TaskInput, TaskRecord, TaskResult, TaskStatus } from "./types.ts";

const TASKS_DIR = "/home/node/.openclaw/tasks";
const MAX_CONCURRENT_TASKS = 3;
const TASK_TIMEOUT_MS = 600000; // 10 دقیقه

export class TaskManager {
  private tasks: Map<string, TaskRecord> = new Map();
  private runningCount = 0;
  private queue: string[] = [];
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    // در اجرا واقعی، وظایف ذخیره‌شده از حجم Docker لود می‌شوند
    console.log("[TaskManager] initialized");
  }

  generateId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  async createTask(input: TaskInput): Promise<TaskRecord> {
    // بررسی تکرار (deduplication)
    if (input.dedupKey) {
      const existing = [...this.tasks.values()].find(
        (t) => t.input.dedupKey === input.dedupKey && t.status !== "cancelled"
      );
      if (existing) {
        console.log(`[TaskManager] dedup hit: ${existing.id}`);
        return existing;
      }
    }

    const id = this.generateId();
    const now = new Date().toISOString();

    const task: TaskRecord = {
      id,
      type: input.type,
      status: "queued",
      input,
      result: null,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.set(id, task);
    this.queue.push(id);
    this.processQueue();

    return task;
  }

  async getTask(taskId: string): Promise<TaskRecord | null> {
    return this.tasks.get(taskId) ?? null;
  }

  async cancelTask(taskId: string): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task) return false;
    if (task.status === "completed" || task.status === "failed" || task.status === "cancelled") {
      return false;
    }
    task.status = "cancelled";
    task.updatedAt = new Date().toISOString();
    const idx = this.queue.indexOf(taskId);
    if (idx >= 0) this.queue.splice(idx, 1);
    return true;
  }

  async listTasks(): Promise<TaskRecord[]> {
    return [...this.tasks.values()].sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt)
    );
  }

  async setTaskRunning(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) return;
    task.status = "running";
    task.updatedAt = new Date().toISOString();
    this.runningCount++;
  }

  async setTaskCompleted(taskId: string, result: TaskResult): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) return;
    task.status = "completed";
    task.result = result;
    task.updatedAt = new Date().toISOString();
    this.runningCount = Math.max(0, this.runningCount - 1);
    this.processQueue();
  }

  async setTaskFailed(taskId: string, error: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) return;
    task.status = "failed";
    task.result = {
      taskId,
      status: "failed",
      error,
      logs: [],
      completedAt: new Date().toISOString(),
    };
    task.updatedAt = new Date().toISOString();
    this.runningCount = Math.max(0, this.runningCount - 1);
    this.processQueue();
  }

  async addTaskLog(taskId: string, message: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) return;
    if (!task.result) {
      task.result = {
        taskId,
        status: task.status,
        logs: [],
      };
    }
    task.result.logs.push(`[${new Date().toISOString()}] ${message}`);
    task.updatedAt = new Date().toISOString();
  }

  private async processQueue(): Promise<void> {
    if (this.runningCount >= MAX_CONCURRENT_TASKS) return;
    if (this.queue.length === 0) return;

    const nextId = this.queue.shift();
    if (!nextId) return;

    const task = this.tasks.get(nextId);
    if (!task) return;

    // اجرا می‌شود توسط Agent Orchestrator (جداگانه)
    await this.setTaskRunning(nextId);
  }

  getStats() {
    return {
      total: this.tasks.size,
      queued: this.queue.length,
      running: this.runningCount,
      completed: [...this.tasks.values()].filter((t) => t.status === "completed").length,
      failed: [...this.tasks.values()].filter((t) => t.status === "failed").length,
      cancelled: [...this.tasks.values()].filter((t) => t.status === "cancelled").length,
    };
  }
}

export const taskManager = new TaskManager();
