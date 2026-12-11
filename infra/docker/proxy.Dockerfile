FROM caddy:2-alpine

LABEL org.opencontainers.image.title="azync-staging-proxy" \
      com.azync.role="proxy"

RUN apk upgrade --no-cache

COPY infra/proxy/Caddyfile /etc/caddy/Caddyfile

RUN caddy fmt --overwrite /etc/caddy/Caddyfile \
  && caddy validate --config /etc/caddy/Caddyfile \
  && rm -rf /data/caddy /config/caddy

EXPOSE 8443
