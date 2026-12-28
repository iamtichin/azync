import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

Future<void> _loadBeVietnamProFonts() async {
  TestWidgetsFlutterBinding.ensureInitialized();
  final loader = FontLoader('BeVietnamPro');
  for (final asset in const <String>[
    'assets/fonts/BeVietnamPro-Regular.ttf',
    'assets/fonts/BeVietnamPro-Medium.ttf',
    'assets/fonts/BeVietnamPro-SemiBold.ttf',
    'assets/fonts/BeVietnamPro-Bold.ttf',
  ]) {
    loader.addFont(rootBundle.load(asset));
  }
  await loader.load();
}

String _goldenPlatformSuffix() {
  if (Platform.isLinux) return 'linux';
  if (Platform.isWindows) return 'windows';
  return Platform.operatingSystem;
}

Future<void> _pumpGoldenSurface(
  WidgetTester tester, {
  required String initialLocation,
  required ThemeMode themeMode,
  bool precacheMascot = false,
}) async {
  tester.view.physicalSize = const Size(393, 852);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);

  final router = createAppRouter(initialLocation: initialLocation);
  await tester.pumpWidget(
    ProviderScope(
      overrides: <Override>[
        secureTokenStoreProvider.overrideWithValue(
          InMemorySecureTokenStore(),
        ),
      ],
      child: AzyncApp(
        routerOverride: router,
        themeMode: themeMode,
      ),
    ),
  );
  if (precacheMascot) {
    await tester.runAsync(() async {
      final element = tester.element(find.byType(AzyncApp));
      await precacheImage(
        const AssetImage('assets/brand/agent_robot_mascot.png'),
        element,
      );
    });
  }
  await tester.pumpAndSettle();
}

void main() {
  setUpAll(_loadBeVietnamProFonts);

  testWidgets('LS-E01 Sign In light theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/auth/sign-in',
      themeMode: ThemeMode.light,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('e01_sign_in_light_${_goldenPlatformSuffix()}.png'),
    );
  });

  testWidgets('LS-E01 Sign In dark theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/auth/sign-in',
      themeMode: ThemeMode.dark,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('e01_sign_in_dark_${_goldenPlatformSuffix()}.png'),
    );
  });

  testWidgets('LS-E03 Welcome light theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/onboarding',
      themeMode: ThemeMode.light,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('e03_welcome_light_${_goldenPlatformSuffix()}.png'),
    );
  });

  testWidgets('LS-E03 Welcome dark theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/onboarding',
      themeMode: ThemeMode.dark,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('e03_welcome_dark_${_goldenPlatformSuffix()}.png'),
    );
  });

  testWidgets('LS-H01 5-Tab Shell light theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/home',
      themeMode: ThemeMode.light,
      precacheMascot: true,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('h01_shell_light_${_goldenPlatformSuffix()}.png'),
    );
  });

  testWidgets('LS-H01 5-Tab Shell dark theme matches golden', (tester) async {
    await _pumpGoldenSurface(
      tester,
      initialLocation: '/home',
      themeMode: ThemeMode.dark,
      precacheMascot: true,
    );
    await expectLater(
      find.byType(AzyncApp),
      matchesGoldenFile('h01_shell_dark_${_goldenPlatformSuffix()}.png'),
    );
  });
}
