FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

LABEL org.opencontainers.image.title="azync-staging-proxy" \
      com.azync.role="proxy"

RUN apk upgrade --no-cache \
  && addgroup -g 10001 -S azync \
  && adduser -u 10001 -S -G azync -H -s /sbin/nologin azync

COPY infra/proxy/Caddyfile /etc/caddy/Caddyfile

RUN caddy fmt --overwrite /etc/caddy/Caddyfile \
  && caddy validate --config /etc/caddy/Caddyfile \
  && rm -rf /data/caddy /config/caddy \
  && mkdir -p /data /config /etc/caddy \
  && chown -R 10001:10001 /data /config /etc/caddy

USER 10001:10001
EXPOSE 8443
