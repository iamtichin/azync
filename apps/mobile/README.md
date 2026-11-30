# Azync mobile SDK harness

Android-only Flutter scaffold for S00-01. It has no product flow or Step 07 architecture.

From `apps/mobile` with Flutter 3.47.7:

```sh
flutter pub get
flutter analyze
flutter test test
flutter build apk --debug
flutter test integration_test/app_test.dart -d <android-device-id>
```
