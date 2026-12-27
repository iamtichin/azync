import 'dart:math' as math;

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';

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

double _channelLuminance(double c) {
  return c <= 0.03928
      ? c / 12.92
      : math.pow((c + 0.055) / 1.055, 2.4).toDouble();
}

double _relativeLuminance(Color color) {
  final r = _channelLuminance(color.r);
  final g = _channelLuminance(color.g);
  final b = _channelLuminance(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

double _contrastRatio(Color fg, Color bg) {
  final l1 = _relativeLuminance(fg);
  final l2 = _relativeLuminance(bg);
  final lighter = math.max(l1, l2);
  final darker = math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

class _NoOpPermissionBridge implements AndroidPermissionBridge {
  @override
  Future<NotificationPermissionStatus> checkNotificationPermission() async =>
      NotificationPermissionStatus.denied;

  @override
  Future<NotificationPermissionStatus> requestNotificationPermission() async =>
      NotificationPermissionStatus.denied;
}

Dio _createStepDio(String step) {
  final adapter = SyntheticDioAdapter((options) async {
    if (options.path == '/me') {
      return SyntheticDioAdapter.jsonBody(<String, dynamic>{
        'userId': 'usr_lv20',
        'accountId': 'acct_lv20',
        'accountEpoch': 1,
        'email': 'lv20.synthetic@example.invalid',
        'emailVerified': true,
        'displayName': 'LV20 Synthetic',
        'role': 'member',
        'onboarding': <String, dynamic>{
          'currentStep': step,
          'isCompleted': step == 'COMPLETED',
          'completedAt':
              step == 'COMPLETED' ? '2026-12-26T00:00:00.000Z' : null,
          'skippedSteps': <String>[],
          'careerGoal': null,
          'careerContext': null,
          'agentDraft': null,
          'notificationChoice': 'unset',
          'version': 1,
          'updatedAt': '2026-12-26T00:00:00.000Z',
        },
      });
    }
    return SyntheticDioAdapter.jsonBody(<String, dynamic>{});
  });
  return Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
    ..httpClientAdapter = adapter;
}

Future<Widget> _buildRouteHarness({
  required String initialLocation,
  required ThemeMode themeMode,
  required TargetPlatform platform,
  required double textScale,
  double keyboardBottom = 0,
}) async {
  final theme = themeMode == ThemeMode.dark
      ? AzyncTheme.dark().copyWith(platform: platform)
      : AzyncTheme.light().copyWith(platform: platform);

  final router = createAppRouter(initialLocation: initialLocation);
  return ProviderScope(
    key: UniqueKey(),
    overrides: <Override>[
      dioProvider.overrideWithValue(_createStepDio('COMPLETED')),
      secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore()),
      taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
      androidPermissionBridgeProvider.overrideWithValue(_NoOpPermissionBridge()),
    ],
    child: MaterialApp.router(
      locale: const Locale('vi'),
      supportedLocales: const <Locale>[Locale('vi'), Locale('en')],
      localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
        AzyncLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: theme,
      darkTheme: theme,
      themeMode: themeMode,
      routerConfig: router,
      builder: (context, child) {
        final mq = MediaQuery.of(context);
        return MediaQuery(
          data: mq.copyWith(
            textScaler: TextScaler.linear(textScale),
            viewInsets: EdgeInsets.only(bottom: keyboardBottom),
          ),
          child: child ?? const SizedBox.shrink(),
        );
      },
    ),
  );
}

Future<void> _pumpAuthenticatedStepHarness(
  WidgetTester tester, {
  required String step,
  required ThemeMode themeMode,
  required TargetPlatform platform,
  required double textScale,
  double keyboardBottom = 0,
  String? navigateToRoute,
}) async {
  final dio = _createStepDio(step);
  final tokenStore = InMemorySecureTokenStore();
  await tokenStore.writeSession(
    const AuthSessionData(
      accountId: 'acct_lv20',
      bearerToken: 'tok_lv20',
      epoch: 1,
    ),
  );
  final theme = themeMode == ThemeMode.dark
      ? AzyncTheme.dark().copyWith(platform: platform)
      : AzyncTheme.light().copyWith(platform: platform);

  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump();
  await tester.pumpWidget(
    ProviderScope(
      key: UniqueKey(),
      overrides: <Override>[
        dioProvider.overrideWithValue(dio),
        secureTokenStoreProvider.overrideWithValue(tokenStore),
        taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        androidPermissionBridgeProvider
            .overrideWithValue(_NoOpPermissionBridge()),
      ],
      child: _PlatformScaledApp(
        theme: theme,
        themeMode: themeMode,
        textScale: textScale,
        keyboardBottom: keyboardBottom,
      ),
    ),
  );
  await tester.pump(const Duration(milliseconds: 50));
  await tester.pump(const Duration(milliseconds: 300));
  if (navigateToRoute != null) {
    final container = ProviderScope.containerOf(
      tester.element(find.byType(MaterialApp)),
    );
    container.read(appRouterProvider).go(navigateToRoute);
    await tester.pumpAndSettle();
  }
}

class _PlatformScaledApp extends ConsumerWidget {
  const _PlatformScaledApp({
    required this.theme,
    required this.themeMode,
    required this.textScale,
    required this.keyboardBottom,
  });

  final ThemeData theme;
  final ThemeMode themeMode;
  final double textScale;
  final double keyboardBottom;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch<GoRouter>(appRouterProvider);
    return MaterialApp.router(
      locale: const Locale('vi'),
      supportedLocales: const <Locale>[Locale('vi'), Locale('en')],
      localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
        AzyncLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: theme,
      darkTheme: theme,
      themeMode: themeMode,
      routerConfig: router,
      builder: (context, child) {
        final mq = MediaQuery.of(context);
        return MediaQuery(
          data: mq.copyWith(
            textScaler: TextScaler.linear(textScale),
            viewInsets: EdgeInsets.only(bottom: keyboardBottom),
          ),
          child: child ?? const SizedBox.shrink(),
        );
      },
    );
  }
}

void _assertInteractiveTargetsMeetMinimum(
  WidgetTester tester,
  TargetPlatform platform, {
  bool expectNavItems = false,
}) {
  final minTarget = AzyncComponentTokens.minTouchTargetFor(platform);
  var checkedCount = 0;

  for (final type in <Type>[
    FilledButton,
    OutlinedButton,
    ElevatedButton,
    TextButton,
    AzyncAdaptiveSwitch,
  ]) {
    final finder = find.byType(type);
    final count = finder.evaluate().length;
    for (var i = 0; i < count; i++) {
      final size = tester.getSize(finder.at(i));
      expect(
        size.height,
        greaterThanOrEqualTo(minTarget),
        reason: '$type[$i] height ${size.height} < $minTarget on $platform',
      );
      expect(
        size.width,
        greaterThanOrEqualTo(minTarget),
        reason: '$type[$i] width ${size.width} < $minTarget on $platform',
      );
      checkedCount += 1;
    }
  }

  if (expectNavItems) {
    for (final navKey in const <String>[
      'nav_item_home',
      'nav_item_jobs',
      'nav_item_agent',
      'nav_item_workspace',
      'nav_item_profile',
    ]) {
      final finder = find.byKey(Key(navKey));
      expect(finder, findsOneWidget);
      final size = tester.getSize(finder);
      expect(
        size.height,
        greaterThanOrEqualTo(minTarget),
        reason: '$navKey height ${size.height} < $minTarget on $platform',
      );
      expect(
        size.width,
        greaterThanOrEqualTo(minTarget),
        reason: '$navKey width ${size.width} < $minTarget on $platform',
      );
      checkedCount += 1;
    }
  }

  expect(
    checkedCount,
    greaterThan(0),
    reason: 'Expected at least one interactive control on $platform',
  );
}

void main() {
  setUpAll(_loadBeVietnamProFonts);

  group('S01-04 LV-20 WCAG Contrast & Brand Token Matrix', () {
    test(
        'Light and AMOLED Dark semantic tokens meet WCAG >= 4.5:1 text & >= 3.0:1 control contrast',
        () {
      for (final entry in <String, AzyncSemanticColors>{
        'light': AzyncSemanticColors.light,
        'darkAmoled': AzyncSemanticColors.darkAmoled,
      }.entries) {
        final name = entry.key;
        final c = entry.value;

        expect(_contrastRatio(c.textPrimary, c.backgroundBase),
            greaterThanOrEqualTo(4.5),
            reason: '$name textPrimary/backgroundBase');
        expect(_contrastRatio(c.textPrimary, c.surfaceCard),
            greaterThanOrEqualTo(4.5),
            reason: '$name textPrimary/surfaceCard');
        expect(_contrastRatio(c.textSecondary, c.backgroundBase),
            greaterThanOrEqualTo(4.5),
            reason: '$name textSecondary/backgroundBase');
        expect(_contrastRatio(c.textMuted, c.surfaceSubtle),
            greaterThanOrEqualTo(4.5),
            reason: '$name textMuted/surfaceSubtle');
        expect(_contrastRatio(c.ctaPrimaryForeground, c.ctaPrimaryBackground),
            greaterThanOrEqualTo(4.5),
            reason: '$name ctaPrimary');
        expect(_contrastRatio(c.brandOnPrimary, c.brandAccent),
            greaterThanOrEqualTo(4.5),
            reason: '$name brandOnPrimary/brandAccent');
        expect(_contrastRatio(c.brandOnContainer, c.brandContainer),
            greaterThanOrEqualTo(4.5),
            reason: '$name brandOnContainer/brandContainer');
        expect(_contrastRatio(c.statusError, c.statusErrorContainer),
            greaterThanOrEqualTo(4.5),
            reason: '$name statusError');
        expect(_contrastRatio(c.statusSuccess, c.statusSuccessContainer),
            greaterThanOrEqualTo(4.5),
            reason: '$name statusSuccess');
        expect(_contrastRatio(c.borderControl, c.surfaceElevated),
            greaterThanOrEqualTo(3.0),
            reason: '$name borderControl/surfaceElevated');
      }
    });
  });

  group('S01-04 LV-20 Responsive Width x TextScale x Keyboard x Platform Matrix',
      () {
    const widths = <double>[320, 360, 393, 430];
    const scales = <double>[1.0, 1.3, 1.6];

    testWidgets(
        'auth and shell routes render with 0 overflow across [320, 360, 393, 430] x [1.0, 1.3, 1.6] x Android/iOS x Light/Dark + 300dp keyboard inset',
        (tester) async {
      addTearDown(tester.view.reset);

      for (final route in <String>[
        '/auth/sign-in',
        '/auth/sign-up',
        '/auth/recovery',
        '/home',
      ]) {
        for (final width in widths) {
          for (final scale in scales) {
            for (final platform in <TargetPlatform>[
              TargetPlatform.android,
              TargetPlatform.iOS,
            ]) {
              final themeMode =
                  platform == TargetPlatform.android ? ThemeMode.light : ThemeMode.dark;
              final keyboardBottom =
                  width == 320 && scale == 1.6 && route != '/home' ? 300.0 : 0.0;
              tester.view.physicalSize = Size(width, 852);
              tester.view.devicePixelRatio = 1.0;

              await tester.pumpWidget(
                await _buildRouteHarness(
                  initialLocation: route,
                  themeMode: themeMode,
                  platform: platform,
                  textScale: scale,
                  keyboardBottom: keyboardBottom,
                ),
              );
              await tester.pumpAndSettle();

              expect(
                tester.takeException(),
                isNull,
                reason:
                    'Overflow/exception on $route w=$width scale=$scale platform=$platform theme=$themeMode',
              );
              _assertInteractiveTargetsMeetMinimum(
                tester,
                platform,
                expectNavItems: route == '/home' && keyboardBottom == 0,
              );
            }
          }
        }
      }
    });

    testWidgets(
        'authenticated LS-P06 settings renders account summary and 0 overflow across [320, 360, 393, 430] x [1.0, 1.3, 1.6] x Android/iOS x Light/Dark',
        (tester) async {
      addTearDown(tester.view.reset);

      for (final width in widths) {
        for (final scale in scales) {
          for (final platform in <TargetPlatform>[
            TargetPlatform.android,
            TargetPlatform.iOS,
          ]) {
            final themeMode = platform == TargetPlatform.iOS
                ? ThemeMode.dark
                : ThemeMode.light;
            tester.view.physicalSize = Size(width, 852);
            tester.view.devicePixelRatio = 1.0;

            await _pumpAuthenticatedStepHarness(
              tester,
              step: 'COMPLETED',
              themeMode: themeMode,
              platform: platform,
              textScale: scale,
              navigateToRoute: '/profile/settings',
            );

            expect(
              tester.takeException(),
              isNull,
              reason:
                  'Overflow/exception on authenticated /profile/settings w=$width scale=$scale platform=$platform',
            );
            expect(
              find.byKey(const Key('settings_account_summary_tile')),
              findsOneWidget,
            );
            _assertInteractiveTargetsMeetMinimum(tester, platform);
          }
        }
      }
    });

    testWidgets(
        'onboarding E03..E03F and A04 render with 0 overflow across [320, 360, 393, 430] x [1.0, 1.3, 1.6] x Android/iOS x Light/Dark + 300dp keyboard inset',
        (tester) async {
      addTearDown(tester.view.reset);

      const steps = <String>[
        'E03',
        'E03B',
        'E03C',
        'E03D',
        'A04',
        'E03E',
        'E03F',
      ];
      for (final step in steps) {
        for (final width in widths) {
          for (final scale in scales) {
            for (final platform in <TargetPlatform>[
              TargetPlatform.android,
              TargetPlatform.iOS,
            ]) {
              final themeMode = platform == TargetPlatform.android
                  ? ThemeMode.dark
                  : ThemeMode.light;
              final keyboardBottom =
                  (step == 'E03B' || step == 'E03C' || step == 'A04') &&
                          width == 320 &&
                          scale == 1.6
                      ? 300.0
                      : 0.0;
              tester.view.physicalSize = Size(width, 852);
              tester.view.devicePixelRatio = 1.0;

              await _pumpAuthenticatedStepHarness(
                tester,
                step: step,
                themeMode: themeMode,
                platform: platform,
                textScale: scale,
                keyboardBottom: keyboardBottom,
              );

              expect(
                tester.takeException(),
                isNull,
                reason:
                    'Overflow/exception on step=$step w=$width scale=$scale platform=$platform',
              );
              _assertInteractiveTargetsMeetMinimum(tester, platform);
            }
          }
        }
      }
    });
  });

  group('S01-04 BRAND-07 Separation, Semantics & PopScope Back Guards', () {
    testWidgets(
        'enforces BRAND-07 Option C lockup vs Mascot separation and Semantics',
        (tester) async {
      addTearDown(tester.view.reset);
      tester.view.physicalSize = const Size(393, 852);
      tester.view.devicePixelRatio = 1.0;

      // Sign-in: Option C lockup, 0 Mascot
      await tester.pumpWidget(
        await _buildRouteHarness(
          initialLocation: '/auth/sign-in',
          themeMode: ThemeMode.light,
          platform: TargetPlatform.android,
          textScale: 1.0,
        ),
      );
      await tester.pumpAndSettle();
      expect(find.byType(AzyncStackedHeroLockup), findsOneWidget);
      expect(find.byType(AzyncAgentMascotAvatar), findsNothing);

      // E03D: Mascot present with Vietnamese semantics
      await _pumpAuthenticatedStepHarness(
        tester,
        step: 'E03D',
        themeMode: ThemeMode.light,
        platform: TargetPlatform.android,
        textScale: 1.0,
      );
      expect(find.byType(AzyncAgentMascotAvatar), findsOneWidget);
      expect(
        find.bySemanticsLabel(AzyncLocalizationsVi.agentMascotSemantics),
        findsOneWidget,
      );

      // Shell /home at 360dp and 393dp: 5 nav destinations with >=48dp Android targets,
      // elevated center Agent orb (nav_agent_orb), and Page 22 Robot Mascot
      for (final shellWidth in const <double>[360, 393]) {
        tester.view.physicalSize = Size(shellWidth, 852);
        await tester.pumpWidget(const SizedBox.shrink());
        await tester.pump();
        await tester.pumpWidget(
          await _buildRouteHarness(
            initialLocation: '/home',
            themeMode: ThemeMode.dark,
            platform: TargetPlatform.android,
            textScale: 1.0,
          ),
        );
        await tester.pumpAndSettle();
        expect(
          find.byKey(const Key('nav_agent_orb')),
          findsOneWidget,
          reason: 'Expected elevated center Agent orb at ${shellWidth}dp @ 1.0x',
        );
        expect(
          find.byType(AzyncAgentMascotAvatar),
          findsOneWidget,
          reason: 'Expected Robot Mascot on center Agent orb at ${shellWidth}dp @ 1.0x',
        );
        _assertInteractiveTargetsMeetMinimum(
          tester,
          TargetPlatform.android,
          expectNavItems: true,
        );
      }

      // Agent tab /agent: Mascot present on Agent surface
      await tester.tap(find.byKey(const Key('nav_item_agent')));
      await tester.pumpAndSettle();
      expect(find.byType(AzyncAgentMascotAvatar), findsWidgets);
    });

    testWidgets(
        'PopScope blocks dirty Android Back and supports both Cancel and Confirm on E03B, E03C, and A04',
        (tester) async {
      addTearDown(tester.view.reset);
      tester.view.physicalSize = const Size(393, 852);
      tester.view.devicePixelRatio = 1.0;

      // E03B dirty PopScope guard (Cancel + Confirm)
      await _pumpAuthenticatedStepHarness(
        tester,
        step: 'E03B',
        themeMode: ThemeMode.light,
        platform: TargetPlatform.android,
        textScale: 1.0,
      );
      await tester.enterText(
        find.byKey(const Key('onboarding_goal_role_field')),
        'Backend Engineer',
      );
      await tester.pump();
      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      expect(
        find.text(AzyncLocalizationsVi.onboardingDiscardTitle),
        findsOneWidget,
      );
      await tester.tap(
        find.text(AzyncLocalizationsVi.onboardingDiscardCancel),
      );
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('onboarding_step_e03b')), findsOneWidget);

      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      await tester.tap(
        find.text(AzyncLocalizationsVi.onboardingDiscardConfirm),
      );
      await tester.pumpAndSettle();
      final roleField = tester.widget<TextFormField>(
        find.byKey(const Key('onboarding_goal_role_field')),
      );
      expect(roleField.controller?.text, isEmpty);

      // E03C dirty PopScope guard (Cancel + Confirm)
      await _pumpAuthenticatedStepHarness(
        tester,
        step: 'E03C',
        themeMode: ThemeMode.light,
        platform: TargetPlatform.android,
        textScale: 1.0,
      );
      await tester.enterText(
        find.byKey(const Key('onboarding_context_skills_field')),
        'Flutter, Dart',
      );
      await tester.pump();
      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      expect(
        find.text(AzyncLocalizationsVi.onboardingDiscardTitle),
        findsOneWidget,
      );
      await tester.tap(
        find.text(AzyncLocalizationsVi.onboardingDiscardCancel),
      );
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('onboarding_step_e03c')), findsOneWidget);

      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      await tester.tap(
        find.text(AzyncLocalizationsVi.onboardingDiscardConfirm),
      );
      await tester.pumpAndSettle();
      final skillsField = tester.widget<TextFormField>(
        find.byKey(const Key('onboarding_context_skills_field')),
      );
      expect(skillsField.controller?.text, isEmpty);

      // A04 dirty PopScope guard (Cancel + Confirm returns to /onboarding)
      await _pumpAuthenticatedStepHarness(
        tester,
        step: 'A04',
        themeMode: ThemeMode.dark,
        platform: TargetPlatform.android,
        textScale: 1.0,
      );
      await tester.enterText(
        find.byKey(const Key('agent_draft_role_field')),
        'Flutter Intern',
      );
      await tester.pump();
      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      expect(
        find.text(AzyncLocalizationsVi.onboardingDiscardTitle),
        findsOneWidget,
      );
      await tester.tap(
        find.text(AzyncLocalizationsVi.onboardingDiscardCancel),
      );
      await tester.pumpAndSettle();
      expect(
        find.byKey(const Key('onboarding_agent_setup_screen_root')),
        findsOneWidget,
      );

      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      await tester.tap(
        find.text(AzyncLocalizationsVi.onboardingDiscardConfirm),
      );
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('onboarding_screen_root')), findsOneWidget);
    });
  });
}
