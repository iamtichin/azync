FROM node:24.18.0-bookworm-slim AS builder

ARG AZYNC_IMAGE_VERSION=v1
ARG GIT_SHA=local

WORKDIR /build

RUN npm install -g pnpm@11.7.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY tools/clean-dist.mjs ./tools/clean-dist.mjs
COPY packages ./packages
COPY apps/api ./apps/api
COPY apps/worker ./apps/worker

RUN pnpm install --frozen-lockfile \
  && pnpm build:ts \
  && pnpm --filter @azync/jobs --prod --legacy deploy /out/migrator \
  && pnpm --filter @azync/api --prod --legacy deploy /out/api \
  && pnpm --filter @azync/worker --prod --legacy deploy /out/worker

RUN rm -rf /out/*/node_modules/.pnpm/*esbuild* /out/*/node_modules/.pnpm/drizzle-kit* \
  && ln -sf ./.pnpm/node_modules/drizzle-orm /out/api/node_modules/drizzle-orm

FROM node:24.18.0-bookworm-slim AS runtime-base

ARG AZYNC_IMAGE_VERSION=v1
ARG GIT_SHA=local

RUN apt-get -o Acquire::ForceIPv4=true -o Acquire::Retries=3 update \
  && apt-get -o Acquire::ForceIPv4=true -o Acquire::Retries=3 upgrade -y --no-install-recommends \
  && rm -rf /var/lib/apt/lists/* \
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
  && groupadd --gid 10001 azync \
  && useradd --uid 10001 --gid 10001 --create-home --shell /usr/sbin/nologin azync \
  && mkdir -p /app \
  && chown -R 10001:10001 /app

WORKDIR /app

ENV NODE_ENV=production
ENV AZYNC_IMAGE_VERSION=${AZYNC_IMAGE_VERSION}
ENV AZYNC_GIT_SHA=${GIT_SHA}

FROM runtime-base AS migrator

LABEL org.opencontainers.image.title="azync-staging-migrator" \
      com.azync.role="migrator" \
      com.azync.version="${AZYNC_IMAGE_VERSION}"

COPY --from=builder --chown=10001:10001 /out/migrator ./
COPY --from=builder --chown=10001:10001 /build/packages/database/drizzle ./node_modules/@azync/database/drizzle
COPY --chown=10001:10001 infra/scripts/staging-migrator-entrypoint.mjs ./infra/scripts/staging-migrator-entrypoint.mjs

USER 10001:10001
CMD ["node", "/app/infra/scripts/staging-migrator-entrypoint.mjs"]

FROM runtime-base AS api

LABEL org.opencontainers.image.title="azync-staging-api" \
      com.azync.role="api" \
      com.azync.version="${AZYNC_IMAGE_VERSION}"

COPY --from=builder --chown=10001:10001 /out/api ./
COPY --chown=10001:10001 infra/scripts/staging-api-entrypoint.mjs ./infra/scripts/staging-api-entrypoint.mjs

USER 10001:10001
EXPOSE 3000
CMD ["node", "/app/infra/scripts/staging-api-entrypoint.mjs"]

FROM runtime-base AS worker

LABEL org.opencontainers.image.title="azync-staging-worker" \
      com.azync.role="worker" \
      com.azync.version="${AZYNC_IMAGE_VERSION}"

COPY --from=builder --chown=10001:10001 /out/worker ./
COPY --chown=10001:10001 infra/scripts/staging-worker-entrypoint.mjs ./infra/scripts/staging-worker-entrypoint.mjs

USER 10001:10001
CMD ["node", "/app/infra/scripts/staging-worker-entrypoint.mjs"]
