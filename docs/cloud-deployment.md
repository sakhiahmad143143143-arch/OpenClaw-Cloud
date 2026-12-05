# راهنمای استقرار ابری OpenClaw-Cloud

این سند مرحل 모를 استقرار OpenClaw Gateway در محیط ابری (cloud) با Docker و Docker Compose است.

> ⚠️ این راهنما فقط **پیکربندی استراتژی** است. هیچ استقرار خودکار، هیچ سرویس پولی و هیچ رمز داخل مخزن وجود نمی‌شود.

---

## مرحله 1: آماده‌سازی میزبان ابری

از یک VPS یاinstance ابری با characteristics زیر استفاده کنید:

- سیستم‌ عامل لینوکس (Ubuntu 22.04+ توصیه می‌شود)
- Docker 20.10+ و Docker Compose 2+
- حداقل 2 گیگابایت RAMfrei
- حداقل 10 گیگابایت فضای دیسک برای حجم‌های پایدار
- باز بودن پورت‌های مورد نیاز (پیش‌فرض: 18789)

### نصب Docker (Ubuntu)

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker $USER
```

بعد از نصب،-session را إعادة شروع کنید تا گروه docker اعمال شود.

---

## مرحله 2: کلون مخزن و تنظیمات اولیه

```bash
git clone https://github.com/sakhiahmad143143143-arch/OpenClaw-Cloud.git
cd OpenClaw-Cloud

# راه‌اندازی اولیه
bash scripts/setup.sh

# ویرایش فایل .env
nano .env
```

در فایل `.env` مقادیر زیر را تنظیم کنید:

| متغیر | توضیح |
|--------|-----------|
| `OPENCLAW_GATEWAY_TOKEN` | توکن احراز هویت Gateway (تولید: `openssl rand -hex 32`) |
| `OPENCLAW_GATEWAY_PORT` | پورت پردرwidget Gateway (پیش‌فرض: 18789) |
| `TZ` | منطقه زمانی (مثلاً `Asia/Tehran`) |

> هرگز مقادیر واقعی API Key یا توکن را در فایل `.env` commit نکنید.

---

## مرحله 3: ساخت تصویر و اجرا

```bash
# ساخت تصویر Docker
docker compose build

# اجرای سرویس‌ها در背景
docker compose up -d

# بررسی وضعیت
docker compose ps
```

### بررسی لاگ‌ها

```bash
docker compose logs -f openclaw-gateway
```

---

## مرحله 4: دسترسی به Gateway

Gateway در پورت `18789` در دسترس خواهد بود.

- اگر `OPENCLAW_GATEWAY_BIND=lan` باشد، از تمام اینترفیس‌های شبکه قابل دسترسی است.
- اگر `loopback` باشد، فقط از همان میزبان قابل دسترسی است.

برای تست:

```bash
curl http://localhost:18789
```

---

## ذخیره‌سازی پایدار (Persistent Volumes)

دو حجم named تعریف شده است:

| حجم | مقصد |
|------|-----------|
| `openclaw_state` | وضعیت، پیکربندی و workspace Gateway |
| `openclaw_auth_secrets` | کلیدهای رمزنگاری پروفایل احراز هویت |

این volumes تضمین می‌کنند که بعد از `docker compose down` یا ری‌استارت، اطلاعات حفظ می	continue.

برای بک‌آپ:

```bash
docker run --rm -v openclaw_state:/data -v $(pwd):/backup alpine tar czf /backup/openclaw_state_backup.tar.gz -C /data .
```

---

## راست‌گیری (Troubleshooting)

| مشکل | راه حل |
|--------|-----------|
| Gateway اجرا نمی‌شود | لاگ‌ها را بررسی کنید: `docker compose logs openclaw-gateway` |
| پورت اشغال شده | پورت دیگری در `.env` تنظیم کنید و compose را ری‌استارت کنید |
| خطای دسترسی به حجم | مجوزهای فایل volume را بررسی کنید |
| توکن نامعتبر | فایل `.env` را باز کنید و `OPENCLAW_GATEWAY_TOKEN` را تصحیح کنید |

---

##’Amniat (Security)

- توکن Gateway را قوی انتخاب کنید (`openssl rand -hex 32`).
- برای اتصال از اینترنت عمومی، از Reverse Proxy (مثلاً Nginx, Caddy, Traefik) با HTTPS استفاده کنید.
- فایل `.env` را هرگز در Git commit نکنید.
- قبل از فعال‌سازی کانال‌های عمومی، راهنمای امنیتی OpenClaw را بخوانید.

---

## مراجع

- [مخزن رسمی OpenClaw](https://github.com/openclaw/openclaw)
- [مستندات Docker Compose](https://docs.docker.com/compose/)
- [راهنمای امنیتی OpenClaw](https://github.com/openclaw/openclaw#security)
