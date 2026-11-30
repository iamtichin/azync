$ErrorActionPreference = 'Stop'
$source = (Resolve-Path -LiteralPath "$PSScriptRoot/../../apps/mobile").Path
$image = 'ghcr.io/gmeligio/flutter-android:3.47.7'

Write-Output 'COMMAND: docker run --rm --platform linux/amd64 --mount type=bind,source=<repo>/apps/mobile,target=/source,readonly ghcr.io/gmeligio/flutter-android:3.47.7 sh -c <copy-excluding-generated-files-and-run-Flutter-checks>'
docker run --rm --platform linux/amd64 --mount "type=bind,source=$source,target=/source,readonly" $image sh -c 'set -eu; mkdir -p /tmp/azync-mobile; tar -C /source --exclude=.dart_tool --exclude=build -cf - . | tar -C /tmp/azync-mobile -xf -; cd /tmp/azync-mobile; flutter --version; flutter pub get; flutter analyze; flutter test; flutter build apk --debug'
if ($LASTEXITCODE -ne 0) { throw "Linux Flutter check failed (exit $LASTEXITCODE)" }
Write-Output 'RESULT: exit 0'
