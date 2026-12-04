FROM node:24.18.0-bookworm-slim

RUN apt-get -o Acquire::ForceIPv4=true -o Acquire::Retries=3 update \
  && apt-get -o Acquire::ForceIPv4=true -o Acquire::Retries=3 install -y --no-install-recommends \
    chromium \
    ca-certificates \
    fonts-noto-core \
    fonts-liberation \
    fonts-dejavu-core \
    poppler-utils \
  && rm -rf /var/lib/apt/lists/*

RUN groupadd --gid 10001 sandboxuser \
  && useradd --uid 10001 --gid 10001 --create-home --shell /usr/sbin/nologin sandboxuser \
  && mkdir -p /app /run/browser-profiles \
  && chown -R 10001:10001 /app /run/browser-profiles

WORKDIR /app

COPY packages/browser-sandbox/package.json /app/package.json
COPY packages/browser-sandbox/dist /app/dist
COPY node_modules/.pnpm/playwright-core@1.65.2/node_modules/playwright-core /app/node_modules/playwright-core

ENV NODE_ENV=production
ENV CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium
ENV HOME=/tmp

USER 10001:10001

CMD ["node", "-e", "setInterval(() => {}, 60000)"]
