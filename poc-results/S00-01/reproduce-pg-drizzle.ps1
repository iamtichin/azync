$ErrorActionPreference = 'Stop'
$suffix = [guid]::NewGuid().ToString('N').Substring(0, 12)
$network = "azync-s00-01-$suffix"
$server = "azync-s00-01-pg-$suffix"
$env:POSTGRES_PASSWORD = [guid]::NewGuid().ToString('N')
$env:PGPASSWORD = $env:POSTGRES_PASSWORD
$source = (Resolve-Path -LiteralPath "$PSScriptRoot/pg-drizzle-smoke.mjs").Path
$createdNetwork = $false
$createdServer = $false

try {
  docker network create $network | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Docker network creation failed' }
  $createdNetwork = $true

  docker run -d --platform linux/amd64 --name $server --network $network --env POSTGRES_USER=azync_synth --env POSTGRES_DB=azync_synth --env POSTGRES_PASSWORD postgres:18.7 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL container start failed' }
  $createdServer = $true

  $ready = $false
  for ($attempt = 0; $attempt -lt 30; $attempt++) {
    docker exec $server pg_isready -h 127.0.0.1 -U azync_synth -d azync_synth | Out-Null
    if ($LASTEXITCODE -eq 0) { $ready = $true; break }
    Start-Sleep -Seconds 1
  }
  if (-not $ready) { throw 'PostgreSQL readiness timed out' }

  Write-Output 'COMMAND: docker run --rm --platform linux/amd64 --network <ephemeral> --env PGHOST=<server> --env PGUSER=azync_synth --env PGDATABASE=azync_synth --env PGPASSWORD --mount type=bind,source=<this-dir>/pg-drizzle-smoke.mjs,target=/source/pg-drizzle-smoke.mjs,readonly node:24.18.0-bookworm-slim sh -c <install-and-run>'
  docker run --rm --platform linux/amd64 --network $network --env "PGHOST=$server" --env PGUSER=azync_synth --env PGDATABASE=azync_synth --env PGPASSWORD --mount "type=bind,source=$source,target=/source/pg-drizzle-smoke.mjs,readonly" node:24.18.0-bookworm-slim sh -c 'set -eu; mkdir -p /tmp/azync-pg; cp /source/pg-drizzle-smoke.mjs /tmp/azync-pg/; cd /tmp/azync-pg; npm install --no-save --ignore-scripts --no-audit --no-fund pg@8.23.1 drizzle-orm@0.45.4; node pg-drizzle-smoke.mjs'
  if ($LASTEXITCODE -ne 0) { throw "pg/Drizzle smoke failed (exit $LASTEXITCODE)" }
  Write-Output 'RESULT: exit 0'
} finally {
  if ($createdServer) { docker rm -f $server | Out-Null }
  if ($createdNetwork) { docker network rm $network | Out-Null }
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
  Remove-Item Env:POSTGRES_PASSWORD -ErrorAction SilentlyContinue
}
