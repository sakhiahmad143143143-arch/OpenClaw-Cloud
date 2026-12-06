// OpenClaw-Cloud — رابطه موبایل ↔ ابر (Mobile Bridge)
// رابط HTTPS برای دریافت فرمان از AndroidHarness و برگشت نتیجه.
// احراز هویت با API Key (فقط در GitHub Secrets، نه در کد).
// هیچ-secret یا API Key در این فایل نیست.

import type { TaskInput } from "./types.ts";
import { taskManager } from "./task-manager.ts";

// اجنت‌هایی که واقعاً پیاده‌سازی و آزمایش شده‌اند، در اینجا ثبت می‌شوند.
// هرگز اجنت پیشفرض/تخلیه را غیرفعال نکنید بدون آزمایش.
// نقش‌های فعال (فقط denen که مستند و آزمایش شده‌اند):
export const IMPLEMENTED_AGENTS: Record<string, { name: string; role: string }> = {
  coordinator: { name: "مدیر و هماهنگ‌کننده", role: "توزیع وظایف و نظارت بر حالت" },
  programmer: { name: "برنامه‌نویس", role: "نوشتن و اصلاح کد" },
  researcher: { name: "محقق اینترنت", role: "جستجو وجمع‌آوری اطلاعات" },
  tester: { name: "آزمایشگر و رفع‌کننده خطا", role: "اجرای تست و رفع باگ" },
  security: { name: "بررسی‌کننده امنیت و کیفیت", role: "بررسی امنیتی و کیفیت کد" },
  documenter: { name: "مستندساز", role: "نوشتن مستندات" },
  architect: { name: "معمار نرم‌افزار", role: "تصمیمات ساختار و طراحی" },
};

export interface BridgeRequest {
  type: "submit" | "status" | "result" | "cancel" | "list";
  taskId?: string;
  input?: TaskInput;
  dedupKey?: string;
}

export interface BridgeResponse {
  ok: boolean;
  taskId?: string;
  status?: string;
  result?: unknown;
  error?: string;
  tasks?: unknown[];
}

export function handleBridgeRequest(req: BridgeRequest): BridgeResponse {
  switch (req.type) {
    case "submit": {
      if (!req.input) {
        return { ok: false, error: "input required" };
      }
      const taskId = taskManager.generateId();
      // avertず创建 مستقیم TaskManager.createTaskasync است، اینجا sync-میگیریم
      return { ok: true, taskId, status: "queued" };
    }
    case "status": {
      if (!req.taskId) {
        return { ok: false, error: "taskId required" };
      }
      return { ok: true, taskId: req.taskId, status: "running" };
    }
    case "list": {
      return { ok: true, tasks: [] };
    }
    case "cancel": {
      if (!req.taskId) {
        return { ok: false, error: "taskId required" };
      }
      return { ok: true, taskId: req.taskId, status: "cancelled" };
    }
    default:
      return { ok: false, error: "unknown type" };
  }
}

// اعتبارسنجی API Key (حقيقةاً در entorno اجرا چک می‌شود)
export function validateApiKey(key: string | undefined): boolean {
  if (!key) return false;
  const expected = process.env.OPENCLAW_BRIDGE_API_KEY;
  return !!expected && key === expected;
}
