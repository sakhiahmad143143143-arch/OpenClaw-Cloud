#!/usr/bin/env bash
# OpenClaw-Cloud — اسکریپت راه‌اندازی اولیه ابری
# این اسکریپت فایل .env را آماده می‌کند و بررسی پیش‌نیازها را انجام می‌دهد.
# اجرا: bash scripts/setup.sh

set -euo pipefail

echo "=== OpenClaw-Cloud Setup ==="

# بررسی Docker
if ! command -v docker &>/dev/null; then
  echo "❌ Docker نصب نشده است. ابتدا Docker را نصب کنید."
  exit 1
fi

if ! docker compose version &>/dev/null; then
  echo "❌ Docker Compose نصب نشده است."
  exit 1
fi

echo "✅ Docker و Docker Compose شناسایی شدند."

# کپی فایل .env.example به .env اگر وجود نداشته باشد
if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    echo "✅ فایل .env از .env.example ایجاد شد."
    echo "⚠️  لطفاً فایل .env را باز کنید و مقادیر مورد نیاز (özellikle OPENCLAW_GATEWAY_TOKEN) را پر کنید."
  else
    echo "❌ فایل .env.example یافت نشد."
    exit 1
  fi
else
  echo "ℹ️  فایل .env قبلاً وجود دارد، نهان‌نوشته نمی‌شود."
fi

# تولید توکن Gateway اگر خالی باشد (اختیاری، بازبینی دستی توصیه می‌شود)
if grep -q '^OPENCLAW_GATEWAY_TOKEN=$' .env 2>/dev/null; then
  echo "ℹ️  OPENCLAW_GATEWAY_TOKEN خالی است. Gateway در اولین اجرا خود یک توکن تولید می‌کند."
  echo "   برای تنظیم دستی: echo 'OPENCLAW_GATEWAY_TOKEN=$(openssl rand -hex 32)' >> .env"
fi

echo ""
echo "=== راه‌اندازی کامل شد ==="
echo "مراحل بعدی:"
echo "  1. فایل .env را باز کنید و تنظیمات مورد نیاز را وارد کنید."
echo "  2. docker compose build را اجرا کنید."
echo "  3. docker compose up -d را اجرا کنید."
