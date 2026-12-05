# OpenClaw-Cloud

پیکربندی آماده-на exécutieren کردن **OpenClaw Gateway** در محیط‌های ابری (cloud) با Docker و Docker Compose.

این مخزن شامل فایل‌های ز بودند برای اجرا ابری OpenClaw است: تصویر Docker، کامپوز، پیکربندی Gateway، ذخیره‌سازی پایدار (persistent volumes) و راهنمای نصب. هیچ رمز، توکن یا API Keyی داخل مخزن قرار ندارد.

> ⚠️ این مخزن فقط **پیکربندی استراتژی و آماده‌سازی ابری** است.contains فقط فایل‌های پیکربندی و مستندات. کد منبع اصلی OpenClaw از مخزن رسمی [openclaw/openclaw](https://github.com/openclaw/openclaw) دریافت می‌شود.

---

## ساختار مخزن

```
OpenClaw-Cloud/
├── README.md                # این فایل (راهنمای نصب و استفاده)
├── docker-compose.yml       # پیکربندی serviços ابری (Gateway + CLI)
├── Dockerfile               # تصویر Docker ابری بر پایه OpenClaw
├── .env.example             # مثال متغیرهای محیطی (کپی کنید به .env)
├── .gitignore               # فایل‌های نادیده گرفته‌شده توسط Git
├── gateway-config.json      # الگو پیکربندی Gateway (بدون رمز)
├── scripts/
│   └── setup.sh             # اسکریپت راه‌اندازی اولیه ابری
└── docs/
    └── cloud-deployment.md  # راهنمای خطوة به خطوة استقرار ابری
```

---

## پیش‌نیازها

- [Docker](https://docs.docker.com/engine/install/) نسخه 20.10 یا بالاتر
- [Docker Compose](https://docs.docker.com/compose/install/) نسخه 2 یا بالاتر
- حداقل 2 گیگابایت RAMfrei و 10 گیگابایت دیسک آزاد
- دسترسی به شبکه برای بارگذاری تصویر و اتصال به مدل‌ها و کانال‌ها

---

## راه‌اندازی سریع (Quick Start)

### 1. کلون کردن مخزن

```bash
git clone https://github.com/sakhiahmad143143143-arch/OpenClaw-Cloud.git
cd OpenClaw-Cloud
```

### 2. تنظیم متغیرهای محیطی

فایل `.env.example` را کپی کنید و مقادیر مورد نیاز خود را پر کنید:

```bash
cp .env.example .env
```

سپس فایل `.env` را باز کنید و مقادیر زیر را تنظیم کنید (بسته به نیاز شما):

- `OPENCLAW_GATEWAY_TOKEN` — توکن احراز هویت Gateway (توصیه می‌شود با `openssl rand -hex 32` تولید شود)
- `OPENCLAW_GATEWAY_PORT` — پورت پردرwidget Gateway (پیش‌فرض: `18789`)
- `TZ` — منطقه زمانی (پیش‌فرض: `UTC`)

> ⚠️ فایل `.env` حاوی رمز و توکن است. هرگز آن را در Git commit نکنید.

### 3. ساخت تصویر Docker

```bash
docker compose build
```

### 4. اجرای سرویس‌ها

```bash
docker compose up -d
```

گیت‌ویو Gateway در پورت `18789` در دسترس خواهد بود.

### 5. بررسی وضعیت

```bash
docker compose ps
docker compose logs -f openclaw-gateway
```

### 6. توقف سرویس‌ها

```bash
docker compose down
```

---

## ذخیره‌سازی پایدار (Persistent Storage)

در فایل `docker-compose.yml` دو حجم (volume) named تعریف شده‌اند:

| حجم | مقصد | مسیر در داخل کانتینر |
|------|--------|----------------------|
| `openclaw_state` | وضعیت Gateway، پیکربندی و workspace | `/home/node/.openclaw` |
| `openclaw_auth_secrets` | کلیدهای رمزنگاری پروفایل احراز هویت | `/home/node/.config/openclaw` |

این تضمین می‌کند که پس از ری‌استارت یا حذف کانتینر، اطلاعات و保存‌شده از بین نمی‌روند.

---

## پیکربندی Gateway

فایل `gateway-config.json` الگو پیکربندی Gateway است. مقادیر placeholder را با تنظیمات واقعی خود جایگزین کنید. هیچ کلید API یا توکن واقعی داخل این فایل نیست.

مثال:

```json
{
  "gateway": {
    "bind": "lan",
    "port": 18789,
    "auth": {
      "token": "${OPENCLAW_GATEWAY_TOKEN}"
    }
  },
  "stateDir": "/home/node/.openclaw",
  "workspaceDir": "/home/node/.openclaw/workspace"
}
```

متغیرهای محیطی در `.env` بر پیکربندی فایل JSON ارجحیت دارند.

---

## امنیتی

- هیچ-secret، توکن یا API Keyی داخل مخزن commit نمی‌شود.
- فایل `.env` و `.env.*` در `.gitignore` قرار دارند.
- از `openssl rand -hex 32` برای تولید توکن Gateway استفاده کنید.
- قبل از اتصال به شبکه عمومی، راهنمای امنیتی OpenClaw را بخوانید.

---

## مجوز

این مخزن پیکربندی استراتژی است و تحت مجوز MIT منتشر می‌شود. کد منبع OpenClaw تحت مجوز خود آن پروژه است.

---

## منابع

- [مخزن رسمی OpenClaw](https://github.com/openclaw/openclaw)
- [مستندات OpenClaw](https://github.com/openclaw/openclaw#readme)
- [راهنمای استقرار ابری](docs/cloud-deployment.md)

---

## هشدار

هیچ استقرار (deploy) خودکار در این مخزن انجام نمی‌شود و هیچ سرویس پولی‌ای ساخته نمی‌شود. شما مسئول انتخاب میزبان ابری، پیکربندی شبکه و هزینه‌های مربوطه هستید.
