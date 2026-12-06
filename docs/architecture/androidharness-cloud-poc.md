# معماری اتصال AndroidHarness به OpenClaw-Cloud (PoC)

## هدف

اتصال securely AndroidHarness (موبایل) به OpenClaw-Cloud (فضای ابری) برای اجرای وظایف هوش مصنوعی و اتوماسیون در ابری، بدون پردازش سنگین روی موبایل و با حفظ виконاکنші وظایف پس از قطع اینترنت موبایل.

## معماری کلی

```
AndroidHarness (موبایل)
     │ HTTPS/TLS + API Key
     ▼
OpenClaw-Cloud Gateway (پورت 18789)
     │
     ├──► Task Manager (صف وظایف، حالت‌ها،نتایج)
     │       ├── queued
     │       ├── running
     │       ├── completed
     │       ├── failed
     │       └── cancelled
     │
     ├──► Agent Orchestrator (مدیر چنداجنتی)
     │       ├── مدیر و هماهنگ‌کننده
     │       ├── برنامه‌نویس
     │       ├── معمار نرم‌افزار
     │       ├── محقق اینترنت
     │       ├── آزمایشگر و رفع‌کننده خطا
     │       ├── بررسی‌کننده امنیت و کیفیت
     │       └── مستندساز
     │
     └─► Storage (حجم Docker: openclaw_state, openclaw_auth_secrets)
             ├── وظایف و نتایج (JSON/SQLite)
             ├── حالت‌های اجرا
             └── لاگ‌ها

نتیجه ➜ AndroidHarness (پاسخ HTTPS)
```

## اجزای معماری

### 1. Mobile Bridge (رابط موبایل ↔ ابر)

- نقطه راysHTTPS sécurisé برای دریافت فرمان از AndroidHarness
- احراز هویت با API Key (فقط در GitHub Secrets)
- پاسخگویی به: دریافت صف، وضعیت اجرا، دریافت نتیجه، مشاهده خطا، لغو وظیفه

### 2. Task Manager (مدیریت وظایف)

هر وظیفه دارای:
- شناسه یکتا (UUID)
- نوع وظیفه (command, agent-task, analysis, ...)
- حالت: queued / running / completed / failed / cancelled
- زمان ایجاد، شروع، پایان
- خروجی/نتیجه
- لاگ اجرا
-מנع تکرار (deduplication بر اساس شناسه)

### 3. Agent Orchestrator (مدیر چنداجنتی)

نقش‌ها:
- **مدیر و هماهنگ‌کننده**: توزيع وظایف، نظارت بر حالت، گزارش
- **برنامه‌نویس**: نوشتن و اصلاح کد
- **معمار نرم‌افزار**: طراحی ساختار وziehtowing
- **محقق اینترنت**: جستجو وجمع‌آوری اطلاعات
- **آزمایشگر و رفع‌کننده خطا**: اجرای تست، رفع باگ
- **بررسی‌کننده امنیت و کیفیت**: بررسی امنیتی، کیفیت کد
- **مستندساز**: نوشتن مستندات

فقط اجنت‌هایی که پیاده‌سازی و آزمایش شده‌اند، فعال اعلام می‌شوند.

### 4. ذخیره‌سازی

- حجم Docker `openclaw_state` برای حالت‌ها و نتایج
- حجم `openclaw_auth_secrets` برای کلیدها (بدون ذخیره رمز در کد)
- فایل‌های JSON در workspace برای سجل وظایف

## محدودیت‌های رایگان و honest assessment

| مورد | وضعیت | توضیح |
|------|--------|-------|
| میزبانی ابری رایگان و مداوم | ❌ وجود ندارد | هاست‌های رایگان (Render free, Railway trial, ...) beperiod-limited یا sleep می‌کنند |
| GitHub Actions | ⚠️ فقط وظایف کوتاه | حداکثر 6 دقیقه برای job، سرور دائمی نیست |
| اجرا مستقل از موبایل | ❌ بدون سرور | لزوم سرور دائمی برای حفظ وظایف پس از قطع موبایل |
| مدل‌های هوش مصنوعی رایگان | ⚠️ محدود | Qwen Coder (پخش beperiod-limited)، Gemini (سهمیه رایگان محدود)، DeepSeek (فرض رایگان نیست) |

## استراتژی اجرا (بدون هزینه)

از آنجایی که سرور ابری دائمی رایگان وجود ندارد، معماری به این صورت طراحی شده:

1. **مرحله 1 (تستöffnung)**: از GitHub Actions برای اجرای وظایف کوتاه‌مدت (حداکثر 6 دقیقه) استفاده
2. **مرحله 2 (توسعه)**: کاربر سرور VPS رایگان یا自-hosted را فراهم می‌کند
3. **مرحله 3 (تكمال)**: اتصال به هر سرور ابری با Docker Compose آماده

## امنیت

- ارتباط HTTPS/TLS اجباری
- API Key فقط در GitHub Secrets (نه در کد)
- حداقل دسترسی لازم (least privilege)
- هیچ رمز یا توکن در مخزن عمومی قرار نمی‌گیرد
- فایل `.env.example` فقط نام متغیرها را دارد

##経路 ارتباطی

```
AndroidHarness → HTTPS POST /api/v1/tasks → OpenClaw-Cloud Gateway
                                            ↓
                                    Task Manager ذخیره در حجم Docker
                                    ↓
                                    Agent Orchestror اجرا
                                    ↓
                                    نتیجه در حجم ذخیره می‌شود
                                    ↓
AndroidHarness ← HTTPS GET /api/v1/tasks/{id} ← نتیجه و گزارش
```

## فایل‌های کلیدی

| فایل | مقصد |
|------|-------|
| `src/cloud/task-manager.ts` | مدیریت وظائف و حالت‌ها |
| `src/cloud/mobile-bridge.ts` | رابط ارتباطی موبایل |
| `src/cloud/types.ts` | تعریف نوع‌ها (Task, Agent, Result) |
| `src/cloud/orchestrator.ts` | مدیر چنداجنتی |
| `docker-compose.yml` | تنظیمات اجرا ابری (Exist) |
| `.env.example` | مثال متغیرهای محیطی (Exist) |

## مرحله بعد

1. پیاده‌سازی task-manager.ts در شاخه آزمایشی
2. پیاده‌سازی mobile-bridge.ts
3. تنظیم GitHub Actions برای تست کوتاه‌مدت
4. آزمایش ارسال فرمان از AndroidHarness
5. آزمایش قطع اینترنت و ادامه اجرا
6. گزارش نهایی honest
