FROM golang:1.27.5-alpine@sha256:8a75a689dd0c842764e6df05ff6d8a06fd2c2824f3668352f747bef28e6b39fa AS caddy-builder

# Rebuild Caddy v2.11.9 (verified commit) with Go 1.27.5 and golang.org/x/net v0.64.0
# until upstream caddy:2-alpine ships patched stdlib and x/net binaries.
RUN apk add --no-cache git \
  && git clone --depth 1 --branch v2.11.9 https://github.com/caddyserver/caddy.git /src \
  && [ "$(git -C /src rev-parse HEAD)" = "0d98caea58f794f88e709b1bef2880996a471bca" ] \
  && cd /src \
  && go get golang.org/x/net@v0.64.0 \
  && CGO_ENABLED=0 go build -trimpath -ldflags "-s -w" -o /out/caddy ./cmd/caddy

FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

LABEL org.opencontainers.image.title="azync-staging-proxy" \
      com.azync.role="proxy"

COPY --from=caddy-builder /out/caddy /usr/bin/caddy

RUN apk upgrade --no-cache \
  && chmod 0755 /usr/bin/caddy \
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
