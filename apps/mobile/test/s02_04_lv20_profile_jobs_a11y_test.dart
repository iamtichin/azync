import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

Map<String, dynamic> _loadFixtures() {
  for (final p in <String>[
    '../../tests/fixtures/mobile/contracts_fixtures.json',
    'tests/fixtures/mobile/contracts_fixtures.json',
  ]) {
    final file = File(p);
    if (file.existsSync()) {
      return jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    }
  }
  throw StateError('Unable to locate contracts_fixtures.json');
}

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

class _PreAuthenticatedAccountEpochNotifier extends AccountEpochNotifier {
  @override
  AccountEpochState build() => const AccountEpochState(
        epoch: 1,
        accountId: 'acct_alpha',
        bearerToken: 'tok_lv20_synthetic',
      );
}

Dio _createFixtureDio({bool forceConflictOnce = false}) {
  final fixtures = _loadFixtures();
  final profile = Map<String, dynamic>.from(
    fixtures['careerProfileSample'] as Map<String, dynamic>,
  );
  final jobsList = Map<String, dynamic>.from(
    fixtures['jobsListSample'] as Map<String, dynamic>,
  );
  final jobDetail = Map<String, dynamic>.from(
    fixtures['jobDetailSample'] as Map<String, dynamic>,
  );
  var conflictRemaining = forceConflictOnce;

  final adapter = SyntheticDioAdapter((options) async {
    if (options.method == 'GET' && options.path == '/profile') {
      return SyntheticDioAdapter.jsonBody(profile);
    }
    if (options.method == 'PATCH' && options.path == '/profile') {
      if (conflictRemaining) {
        conflictRemaining = false;
        return SyntheticDioAdapter.jsonBody(
          <String, dynamic>{
            'errorCode': 'VERSION_CONFLICT',
            'message': 'Version conflict',
            'statusCode': 409,
            'retryable': false,
          },
          statusCode: 409,
        );
      }
      return SyntheticDioAdapter.jsonBody(profile);
    }
    if (options.method == 'GET' && options.path == '/jobs') {
      return SyntheticDioAdapter.jsonBody(jobsList);
    }
    if (options.method == 'GET' && options.path.startsWith('/jobs/')) {
      return SyntheticDioAdapter.jsonBody(jobDetail);
    }
    return SyntheticDioAdapter.jsonBody(<String, dynamic>{});
  });

  return Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
    ..httpClientAdapter = adapter;
}

Future<Widget> _buildWiredHarness({
  required String initialLocation,
  required ThemeMode themeMode,
  required TargetPlatform platform,
  required double textScale,
  double keyboardBottom = 0,
  bool forceConflictOnce = false,
}) async {
  final theme = themeMode == ThemeMode.dark
      ? AzyncTheme.dark().copyWith(platform: platform)
      : AzyncTheme.light().copyWith(platform: platform);

  final tokenStore = InMemorySecureTokenStore();

  final router = createAppRouter(
    initialLocation: initialLocation,
    useLiveProfileAndJobs: true,
  );
  return ProviderScope(
    key: UniqueKey(),
    overrides: <Override>[
      dioProvider.overrideWithValue(
        _createFixtureDio(forceConflictOnce: forceConflictOnce),
      ),
      secureTokenStoreProvider.overrideWithValue(tokenStore),
      taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
      androidPermissionBridgeProvider.overrideWithValue(
        _NoOpPermissionBridge(),
      ),
      accountEpochProvider.overrideWith(
        _PreAuthenticatedAccountEpochNotifier.new,
      ),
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
      darkTheme: AzyncTheme.dark().copyWith(platform: platform),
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

void main() {
  setUpAll(_loadBeVietnamProFonts);

  const routeRoots = <String, Key>{
    '/profile': Key('profile_hub_screen_root'),
    '/profile/basics': Key('profile_basics_screen_root'),
    '/profile/skills': Key('profile_skills_screen_root'),
    '/profile/projects': Key('profile_projects_screen_root'),
    '/profile/experiences': Key('profile_experiences_screen_root'),
    '/jobs': Key('jobs_feed_screen_root'),
    '/jobs/detail/job_syn_001': Key('job_detail_screen_root'),
  };

  testWidgets(
    'LV-20 matrix: [320,360,393,430] x [1.0,1.3,1.6] + 300dp keyboard across wired LS-P01..P05 & LS-J01..J02 with zero overflow',
    (tester) async {
      const widths = <double>[320, 360, 393, 430];
      const scales = <double>[1.0, 1.3, 1.6];

      final errors = <String>[];
      final previousOnError = FlutterError.onError;
      FlutterError.onError = (details) {
        errors.add(details.exceptionAsString());
      };
      addTearDown(() => FlutterError.onError = previousOnError);

      for (final entry in routeRoots.entries) {
        final route = entry.key;
        final rootKey = entry.value;

        for (final width in widths) {
          for (final scale in scales) {
            final keyboard =
                (route == '/profile/basics' || route == '/jobs') && width == 320
                    ? 300.0
                    : 0.0;
            tester.view.physicalSize = Size(width, 800);
            tester.view.devicePixelRatio = 1.0;

            final harness = await _buildWiredHarness(
              initialLocation: route,
              themeMode: width == 320 ? ThemeMode.dark : ThemeMode.light,
              platform: width == 360
                  ? TargetPlatform.iOS
                  : TargetPlatform.android,
              textScale: scale,
              keyboardBottom: keyboard,
            );
            await tester.pumpWidget(harness);
            await tester.pumpAndSettle();

            expect(
              find.byKey(rootKey),
              findsOneWidget,
              reason: 'Expected root $rootKey on $route',
            );
            expect(
              errors,
              isEmpty,
              reason: 'Overflow or framework error on $route w=$width s=$scale: $errors',
            );
          }
        }

        // Cover all 4 (platform x themeMode) combinations at worst-case 320dp x 1.6x
        for (final platform in <TargetPlatform>[
          TargetPlatform.android,
          TargetPlatform.iOS,
        ]) {
          for (final themeMode in <ThemeMode>[ThemeMode.light, ThemeMode.dark]) {
            tester.view.physicalSize = const Size(320, 800);
            tester.view.devicePixelRatio = 1.0;

            final harness = await _buildWiredHarness(
              initialLocation: route,
              themeMode: themeMode,
              platform: platform,
              textScale: 1.6,
              keyboardBottom:
                  route == '/profile/basics' || route == '/jobs' ? 300.0 : 0.0,
            );
            await tester.pumpWidget(harness);
            await tester.pumpAndSettle();

            expect(find.byKey(rootKey), findsOneWidget);
            expect(
              errors,
              isEmpty,
              reason: 'Overflow on $route ($platform, $themeMode) 320x1.6: $errors',
            );
          }
        }
      }

      tester.view.resetPhysicalSize();
      tester.view.resetDevicePixelRatio();
    },
  );

  testWidgets(
    'LV-20 touch targets, AMOLED dark contrast, and Vietnamese semantics on LS-P01..P05 & LS-J01..J02',
    (tester) async {
      tester.view.physicalSize = const Size(393, 852);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      final darkSemantic = AzyncTheme.dark().extension<AzyncSemanticColors>()!;
      expect(
        _contrastRatio(darkSemantic.textPrimary, darkSemantic.backgroundBase),
        greaterThanOrEqualTo(4.5),
      );
      expect(
        _contrastRatio(darkSemantic.brandOnPrimary, darkSemantic.brandAccent),
        greaterThanOrEqualTo(4.5),
      );

      final targetChecks = <({
        String route,
        Key rootKey,
        Key targetKey,
        TargetPlatform platform,
        ThemeMode themeMode,
        String expectedText,
      })>[
        (
          route: '/profile',
          rootKey: const Key('profile_hub_screen_root'),
          targetKey: const Key('profile_settings_btn'),
          platform: TargetPlatform.android,
          themeMode: ThemeMode.dark,
          expectedText: AzyncLocalizationsVi.profileHubTitle,
        ),
        (
          route: '/profile/basics',
          rootKey: const Key('profile_basics_screen_root'),
          targetKey: const Key('profile_basics_save_btn'),
          platform: TargetPlatform.iOS,
          themeMode: ThemeMode.light,
          expectedText: AzyncLocalizationsVi.profileBasicsTitle,
        ),
        (
          route: '/profile/skills',
          rootKey: const Key('profile_skills_screen_root'),
          targetKey: const Key('profile_skill_add_btn'),
          platform: TargetPlatform.android,
          themeMode: ThemeMode.light,
          expectedText: AzyncLocalizationsVi.profileSkillsTitle,
        ),
        (
          route: '/jobs',
          rootKey: const Key('jobs_feed_screen_root'),
          targetKey: const Key('jobs_filter_saved'),
          platform: TargetPlatform.iOS,
          themeMode: ThemeMode.light,
          expectedText: AzyncLocalizationsVi.jobsFeedTitle,
        ),
        (
          route: '/jobs/detail/job_syn_001',
          rootKey: const Key('job_detail_screen_root'),
          targetKey: const Key('job_detail_save_btn'),
          platform: TargetPlatform.android,
          themeMode: ThemeMode.dark,
          expectedText: AzyncLocalizationsVi.jobDetailTitle,
        ),
      ];

      for (final check in targetChecks) {
        await tester.pumpWidget(
          await _buildWiredHarness(
            initialLocation: check.route,
            themeMode: check.themeMode,
            platform: check.platform,
            textScale: 1.0,
          ),
        );
        await tester.pumpAndSettle();

        expect(find.byKey(check.rootKey), findsOneWidget);
        expect(find.text(check.expectedText), findsOneWidget);

        final finder = find.byKey(check.targetKey);
        await tester.ensureVisible(finder);
        final size = tester.getSize(finder);
        final minTarget = AzyncComponentTokens.minTouchTargetFor(check.platform);
        expect(
          size.height,
          greaterThanOrEqualTo(minTarget),
          reason: '${check.targetKey} height ${size.height} < $minTarget on ${check.platform}',
        );
      }
    },
  );

  testWidgets(
    'LS-P02 PopScope Cancel/Confirm unsaved-edit guard & 409 VERSION_CONFLICT reload recovery',
    (tester) async {
      tester.view.physicalSize = const Size(393, 852);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        await _buildWiredHarness(
          initialLocation: '/profile/basics',
          themeMode: ThemeMode.light,
          platform: TargetPlatform.android,
          textScale: 1.0,
          forceConflictOnce: true,
        ),
      );
      await tester.pumpAndSettle();

      // 1. Trigger dirty edit -> save -> 409 VERSION_CONFLICT -> reload clears banner
      final nameField = find.byKey(const Key('profile_full_name_field'));
      expect(nameField, findsOneWidget);
      await tester.enterText(nameField, 'Nguyen Van Conflict');
      await tester.pump();

      final saveBtn = find.byKey(const Key('profile_basics_save_btn'));
      await tester.ensureVisible(saveBtn);
      await tester.tap(saveBtn);
      await tester.pumpAndSettle();

      expect(
        find.byKey(const Key('profile_conflict_banner')),
        findsOneWidget,
      );

      final reloadBtn = find.byKey(const Key('profile_retry_btn'));
      await tester.ensureVisible(reloadBtn);
      await tester.tap(reloadBtn);
      await tester.pumpAndSettle();

      expect(
        find.byKey(const Key('profile_conflict_banner')),
        findsNothing,
      );

      // 2. Dirty edit -> back -> PopScope Cancel keeps user on LS-P02
      await tester.enterText(nameField, 'Nguyen Van Dirty');
      await tester.pump();

      await Navigator.of(
        tester.element(find.byKey(const Key('profile_basics_screen_root'))),
      ).maybePop();
      await tester.pumpAndSettle();

      expect(
        find.text(AzyncLocalizationsVi.profileDiscardTitle),
        findsOneWidget,
      );
      await tester.tap(find.text(AzyncLocalizationsVi.profileDiscardCancel));
      await tester.pumpAndSettle();
      expect(
        find.byKey(const Key('profile_basics_screen_root')),
        findsOneWidget,
      );

      // 3. Back again -> PopScope Confirm pops to LS-P01
      await Navigator.of(
        tester.element(find.byKey(const Key('profile_basics_screen_root'))),
      ).maybePop();
      await tester.pumpAndSettle();

      await tester.tap(find.text(AzyncLocalizationsVi.profileDiscardConfirm));
      await tester.pumpAndSettle();

      expect(
        find.byKey(const Key('profile_basics_screen_root')),
        findsNothing,
      );
      expect(find.byKey(const Key('profile_hub_screen_root')), findsOneWidget);
    },
  );
}
