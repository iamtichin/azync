# DEV-BLUESTACKS host check — 2026-12-02 (+07:00)

Scope: evaluate BlueStacks 5 as the Windows Flutter development device in place of LDPlayer. This is a new development-environment check, not a revision to accepted S00-01 evidence or gates. The owner requested the replacement check on 2026-12-02. No application source or firewall settings were changed.

## Observed host and device

- Windows host; BlueStacks App Player `5.22.296.1002`, Pie64 instance, Android 9 / API 28, `x86_64`; Flutter `3.47.7` from the existing pinned project.
- BlueStacks settings persisted as `bst.enable_adb_access="1"`, `bst.enable_adb_remote_access="0"`, `bst.instance.Pie64.adb_port="5555"` in the local BlueStacks configuration. Do not copy that host configuration into Git.
- Before and after a graceful BlueStacks close/reopen, the `HD-Player` TCP `5555` listener bound only to `127.0.0.1`. No other listener owned by the checked BlueStacks processes appeared in the TCP listen scan. This is an observation on this host/build, not a guarantee for future releases.
- Active Wi-Fi network profile was **Public** with Windows Firewall **enabled**. The separate Tailscale profile was Private with its firewall disabled. Fully disabling the active-profile firewall was not tested or requested as part of this device check.

## Actual checks

| Check | Result |
|---|---|
| BlueStacks restart | Closed the interactive `HD-Player` window gracefully and relaunched Pie64. ADB settings remained enabled and port `5555` remained loopback-only. Immediately after launch, `adb shell` returned `error: closed`/`offline`; after about 20 seconds, `adb -s 127.0.0.1:5555 shell echo ping` returned `ping` and `getprop sys.boot_completed` returned `1` without re-enabling ADB. |
| Device discovery | `flutter devices --machine` listed `127.0.0.1:5555` as a supported Android x64 device. It also listed `emulator-5554` for the same instance; that alias returned `error: closed` in the initial connection check, so use the explicit loopback ID. |
| Flutter integration after restart | From `apps/mobile`, `flutter test integration_test/app_test.dart -d 127.0.0.1:5555 --no-pub --reporter=expanded` exited `0`, `1/1`, `All tests passed!`; APK built and installed. The same test also passed before restart. |
| Normal development run | `flutter run -d 127.0.0.1:5555 --no-pub` built, installed and launched `lib/main.dart`. Interactive hot reload (`r`) reported `Reloaded 0 libraries in 437ms` without an error. Detached (`d`), force-stopped and reopened `com.azync.mobile/.MainActivity` with `am start -W`: status `ok`; after 20 seconds, PID `4584` remained and `mResumedActivity` was Azync MainActivity. |
| Crash/log review | Android `logcat -b crash` contained zero matches for `com.azync.mobile`, `FATAL EXCEPTION`, or `Fatal signal` in this check. Startup logs included BlueStacks EGL/OpenGL warnings and Flutter's Impeller opt-out deprecation notice; neither coincided with an observed app crash. |

Limitations: no Windows reboot, no Public-profile firewall-off test, no performance comparison with LDPlayer, no physical Android device, and no long soak test. The integration test exits and may remove/close its test app; use the normal `flutter run` target to leave Azync installed. A prior local screenshot at `poc-results/S00-01/bluestacks-check.png` is unrelated untracked evidence; preserve it and do not include it in this task's commit.
