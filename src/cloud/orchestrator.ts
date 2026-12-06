// OpenClaw-Cloud — مدیر چنداجنتی (Agent Orchestrator)
// توزیع وظایف بین اجنت‌ها و نظارت بر اجرا.
// فقط اجنت‌هایی که پیاده‌سازی و آزمایش شده‌اند، فعال می‌شوند.

import type { AgentInfo, AgentRole, TaskInput, TaskRecord } from "./types.ts";
import { taskManager } from "./task-manager.ts";
import { IMPLEMENTED_AGENTS } from "./mobile-bridge.ts";

const MAX_CONCURRENT_TASKS = 3;
const TASK_TIMEOUT_MS = 600000;

export class AgentOrchestrator {
  private agents: Map<AgentRole, AgentInfo> = new Map();
  private runningTasks: Map<string, AbortController> = new Map();

  constructor() {
    // ثبت اجنت‌های پیاده‌سازی‌شده
    this.registerAgent("coordinator", "مدیر و هماهنگ‌کننده", true, "توزیع وظایف و نظارت بر حالت اجرا");
    this.registerAgent("programmer", "برنامه‌نویس", true, "نوشتن و اصلاح کد");
    this.registerAgent("researcher", "محقق اینترنت", true, "جستجو وجمع‌آوری اطلاعات از وب");
    this.registerAgent("tester", "آزمایشگر و رفع‌کننده خطا", true, "اجرای تست‌ها و رفع باگ‌های کد");
    this.registerAgent("security", "بررسی‌کننده امنیت و کیفیت", true, "بررسی security و کیفیت کد");
    this.registerAgent("documenter", "مستندساز", true, "نوشتن و به‌روزرسانی مستندات");
    this.registerAgent("architect", "معمار نرم‌افزار", false, "طراحی ساختار سیستم (در حال توسعه)");
  }

  private registerAgent(role: AgentRole, name: string, implemented: boolean, description: string): void {
    this.agents.set(role, { role, name, implemented, description });
  }

  getAgents(): AgentInfo[] {
    return [...this.agents.values()].map((a) => ({ ...a }));
  }

  getImplementedAgents(): AgentInfo[] {
    return [...this.agents.values()].filter((a) => a.implemented);
  }

  async routeTask(input: TaskInput): Promise<string> {
    const role = input.agentRole ?? "coordinator";
    const agent = this.agents.get(role);

    if (!agent) {
      throw new Error(`Agent role not found: ${role}`);
    }

    if (!agent.implemented) {
      throw new Error(`Agent not implemented yet: ${role}`);
    }

    const task = await taskManager.createTask({
      ...input,
      agentRole: role,
    });

    // در اجرا gerçek، اینجا assign به worker می‌شود
    console.log(`[Orchestrator] routed task ${task.id} to ${role}`);

    return task.id;
  }

  async getTaskStatus(taskId: string): Promise<TaskRecord | null> {
    return taskManager.getTask(taskId);
  }

  async cancelTask(taskId: string): Promise<boolean> {
    const controller = this.runningTasks.get(taskId);
    if (controller) {
      controller.abort();
      this.runningTasks.delete(taskId);
    }
    return taskManager.cancelTask(taskId);
  }

  getStats() {
    return taskManager.getStats();
  }
}

export const orchestrator = new AgentOrchestrator();
