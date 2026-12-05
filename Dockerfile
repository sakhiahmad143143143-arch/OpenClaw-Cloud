# OpenClaw-Cloud — تصویر Docker ابری (cloud-ready)
# بر پایه Dockerfile رسمی OpenClaw با بهینه‌سازی برای استقرار ابری.
#ARCH: node:24.22.1-trixie-slim

ARG OPENCLAW_NODE_TRIXIE_SLIM_IMAGE="docker.io/library/node:24.22.1-trixie-slim@sha256:43b9ba1142b8dcf33fa8f922ca1be85714adc444e0586c7cf7726daaeabc1bea"

FROM ${OPENCLAW_NODE_TRIXIE_SLIM_IMAGE} AS runtime

# وابستگیات اولیه برای اجرا در ابری
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates dumb-init \
    && rm -rf /var/lib/apt/lists/*

# کاربر غیر privilaged برای اجرا ( امنیت abری )
RUN groupadd -r nodegroup && useradd -r -g nodegroup -d /home/node -s /bin/sh node
WORKDIR /app
RUN chown -R node:node /app

USER node

# متغیرهای محیطی پیش‌فرض
ENV HOME=/home/node \
    OPENCLAW_HOME=/home/node \
    OPENCLAW_STATE_DIR=/home/node/.openclaw \
    OPENCLAW_CONFIG_PATH=/home/node/.openclaw/openclaw.json \
    OPENCLAW_CONFIG_DIR=/home/node/.openclaw \
    OPENCLAW_WORKSPACE_DIR=/home/node/.openclaw/workspace \
    OPENCLAW_GATEWAY_PORT=18789 \
    TZ=UTC

# conduction point برایस्कریپت راه‌اندازی
COPY docker-entrypoint.mjs /usr/local/bin/docker-entrypoint.mjs
ENTRYPOINT ["node", "/usr/local/bin/docker-entrypoint.mjs"]

# دستور پیش‌فرض: اجرای Gateway
CMD ["node", "dist/index.js", "gateway", "--bind", "lan", "--port", "18789"]

# بررسی سلامت (healthcheck)
HEALTHCHECK --interval=30s --timeout=5s --retries=5 --start-period=20s \
    CMD node dist/docker-healthcheck.js || exit 1
