import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/theme_mode_controller.dart';
import 'package:mobile/main.dart';

class _DeniedPermissionBridge implements AndroidPermissionBridge {
  @override
  Future<NotificationPermissionStatus> checkNotificationPermission() async =>
      NotificationPermissionStatus.denied;

  @override
  Future<NotificationPermissionStatus> requestNotificationPermission() async =>
      NotificationPermissionStatus.denied;
}

class _SyntheticS01Backend {
  int revokeCalls = 0;
  int signOutCalls = 0;

  Map<String, dynamic> onboarding = <String, dynamic>{
    'currentStep': 'E03',
    'isCompleted': false,
    'completedAt': null,
    'skippedSteps': <String>[],
    'careerGoal': null,
    'careerContext': null,
    'agentDraft': null,
    'notificationChoice': 'unset',
    'version': 0,
    'updatedAt': null,
  };

  SyntheticDioAdapter createAdapter() {
    return SyntheticDioAdapter((options) async {
      final path = options.path;
      if (path == '/api/auth/sign-in/email') {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'token': 'tok_memu_alpha_1',
          'user': <String, dynamic>{
            'id': 'usr_alpha',
            'email': 'alpha.synthetic@example.invalid',
            'emailVerified': true,
          },
        });
      }
      if (path == '/api/auth/sign-out') {
        signOutCalls += 1;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'success': true});
      }
      if (path == '/me') {
        final auth = options.headers['Authorization']?.toString() ?? '';
        if (!auth.startsWith('Bearer ')) {
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'UNAUTHENTICATED',
              'message': 'Auth required',
              'statusCode': 401,
              'retryable': false,
            },
            statusCode: 401,
          );
        }
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'userId': 'usr_alpha',
          'accountId': 'acct_alpha',
          'accountEpoch': 1,
          'email': 'alpha.synthetic@example.invalid',
          'emailVerified': true,
          'displayName': 'Alpha Synthetic',
          'role': 'member',
          'onboarding': onboarding,
        });
      }
      if (path == '/onboarding' && options.method == 'PATCH') {
        final raw = options.data is String
            ? jsonDecode(options.data as String) as Map<String, dynamic>
            : Map<String, dynamic>.from(options.data as Map);
        final nextStep = raw['nextStep'] as String;
        final currentVersion = onboarding['version'] as int;
        final skipped = List<String>.from(
          onboarding['skippedSteps'] as List<dynamic>,
        );
        final markSkipped = raw['markSkippedStep'] as String?;
        if (markSkipped != null && !skipped.contains(markSkipped)) {
          skipped.add(markSkipped);
        }
        onboarding = <String, dynamic>{
          ...onboarding,
          'currentStep': nextStep,
          'isCompleted': nextStep == 'COMPLETED',
          'completedAt':
              nextStep == 'COMPLETED' ? '2026-12-26T08:00:00.000Z' : null,
          'skippedSteps': skipped,
          if (raw.containsKey('careerGoal')) 'careerGoal': raw['careerGoal'],
          if (raw.containsKey('careerContext'))
            'careerContext': raw['careerContext'],
          if (raw.containsKey('agentDraft')) 'agentDraft': raw['agentDraft'],
          if (raw.containsKey('notificationChoice'))
            'notificationChoice': raw['notificationChoice'],
          'version': currentVersion + 1,
          'updatedAt': '2026-12-26T08:00:00.000Z',
        };
        return SyntheticDioAdapter.jsonBody(onboarding);
      }
      if (path == '/jobs' && options.method == 'GET') {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'items': <dynamic>[],
          'nextCursor': null,
          'totalCount': 0,
        });
      }
      if (path == '/profile' && options.method == 'GET') {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'accountId': 'acct_alpha',
          'profileVersion': 1,
          'basics': <String, dynamic>{
            'fullName': 'Alpha Synthetic',
            'contactEmail': null,
            'phone': null,
            'headline': null,
            'location': null,
            'summary': null,
            'education': <dynamic>[],
            'links': <dynamic>[],
          },
          'careerGoal': null,
          'skills': <dynamic>[],
          'projects': <dynamic>[],
          'experiences': <dynamic>[],
          'completeness': <String, dynamic>{
            'percent': 25,
            'completedKeys': <String>['basics'],
            'missingKeys': <String>['careerGoal', 'skills', 'evidence'],
          },
          'updatedAt': '2026-12-26T08:00:00.000Z',
        });
      }
      if (path.startsWith('/notifications/bindings/') &&
          path.endsWith('/revoke')) {
        revokeCalls += 1;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'revoked': true});
      }
      if (path == '/notifications/preferences' && options.method == 'PUT') {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'pushConsentEnabled': true,
          'updatedBindings': 1,
        });
      }
      return SyntheticDioAdapter.jsonBody(
        <String, dynamic>{'errorCode': 'NOT_FOUND', 'message': 'Unknown route'},
        statusCode: 404,
      );
    });
  }
}

Future<void> _pumpUntilFound(
  WidgetTester tester,
  Finder finder, {
  Duration timeout = const Duration(seconds: 10),
}) async {
  final deadline = DateTime.now().add(timeout);
  while (DateTime.now().isBefore(deadline)) {
    await tester.pump(const Duration(milliseconds: 100));
    if (finder.evaluate().isNotEmpty) {
      await tester.pump(const Duration(milliseconds: 150));
      return;
    }
  }
  await tester.pumpAndSettle();
}

Future<void> _tapAndWait(
  WidgetTester tester,
  Finder finder, {
  Finder? waitFor,
}) async {
  await tester.ensureVisible(finder);
  await tester.tap(finder);
  await tester.pump();
  if (waitFor != null) {
    await _pumpUntilFound(tester, waitFor);
  } else {
    await tester.pump(const Duration(milliseconds: 350));
  }
}

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets(
      'Sprint 01 E2E on device: sign-in -> E03..E03C -> cold-restart resume at E03D -> H01 5-tab -> P06 theme -> sign out',
      (tester) async {
    final tokenStore = FlutterSecureStorageTokenStore();
    await tokenStore.clearAll();
    const prefStorage = FlutterSecureStorage(
      aOptions: AndroidOptions(
        encryptedSharedPreferences: true,
        resetOnError: true,
      ),
    );
    await prefStorage.delete(key: ThemeModeController.storageKey);

    final backend = _SyntheticS01Backend();
    final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
      ..httpClientAdapter = backend.createAdapter();
    final permBridge = _DeniedPermissionBridge();

    await tester.pumpWidget(
      MainApp(
        key: UniqueKey(),
        overrides: <Override>[
          dioProvider.overrideWithValue(dio),
          secureTokenStoreProvider.overrideWithValue(tokenStore),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          androidPermissionBridgeProvider.overrideWithValue(permBridge),
        ],
      ),
    );
    await tester.pumpAndSettle();

    // 1. Sign In (LS-E01 -> 'acct_alpha')
    expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
    await tester.enterText(
      find.byKey(const Key('sign_in_email_field')),
      'alpha.synthetic@example.invalid',
    );
    await tester.enterText(
      find.byKey(const Key('sign_in_password_field')),
      'SyntheticPass!2026',
    );
    await _tapAndWait(
      tester,
      find.byKey(const Key('sign_in_submit_btn')),
      waitFor: find.byKey(const Key('onboarding_step_e03')),
    );

    expect(find.byKey(const Key('onboarding_step_e03')), findsOneWidget);
    expect((await tokenStore.readSession())?.accountId, 'acct_alpha');

    // 2. E03 Welcome -> E03B (Skip) -> E03C ('Flutter, Dart' -> Continue -> E03D)
    await _tapAndWait(
      tester,
      find.byKey(const Key('onboarding_start_btn')),
      waitFor: find.byKey(const Key('onboarding_step_e03b')),
    );
    expect(find.byKey(const Key('onboarding_step_e03b')), findsOneWidget);

    await _tapAndWait(
      tester,
      find.byKey(const Key('onboarding_skip_btn')),
      waitFor: find.byKey(const Key('onboarding_step_e03c')),
    );
    expect(find.byKey(const Key('onboarding_step_e03c')), findsOneWidget);

    await tester.enterText(
      find.byKey(const Key('onboarding_context_skills_field')),
      'Flutter, Dart',
    );
    await _tapAndWait(
      tester,
      find.byKey(const Key('onboarding_continue_btn')),
      waitFor: find.byKey(const Key('onboarding_step_e03d')),
    );
    expect(find.byKey(const Key('onboarding_step_e03d')), findsOneWidget);

    // 3. Simulate process kill/restart with SAME persisted FlutterSecureStorageTokenStore
    await tester.pumpWidget(const SizedBox.shrink());
    await tester.pump();
    await tester.pumpWidget(
      MainApp(
        key: UniqueKey(),
        overrides: <Override>[
          dioProvider.overrideWithValue(dio),
          secureTokenStoreProvider.overrideWithValue(
            FlutterSecureStorageTokenStore(),
          ),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          androidPermissionBridgeProvider.overrideWithValue(permBridge),
        ],
      ),
    );
    await _pumpUntilFound(
      tester,
      find.byKey(const Key('onboarding_step_e03d')),
    );
    expect(find.byKey(const Key('onboarding_step_e03d')), findsOneWidget);

    // 4. Finish E03D (Skip) -> E03E (Skip) -> E03F (Kham pha Azync) -> LS-H01
    await _tapAndWait(
      tester,
      find.byKey(const Key('onboarding_skip_btn')),
      waitFor: find.byKey(const Key('onboarding_step_e03e')),
    );
    expect(find.byKey(const Key('onboarding_step_e03e')), findsOneWidget);

    await _tapAndWait(
      tester,
      find.byKey(const Key('onboarding_skip_btn')),
      waitFor: find.byKey(const Key('onboarding_step_e03f')),
    );
    expect(find.byKey(const Key('onboarding_step_e03f')), findsOneWidget);

    await _tapAndWait(
      tester,
      find.byKey(const Key('onboarding_finish_btn')),
      waitFor: find.byKey(const Key('home_screen_root')),
    );
    expect(find.byKey(const Key('home_screen_root')), findsOneWidget);

    // 5. Verify LS-H01 5-tab navigation (Home, Jobs, elevated Agent, Workspace, Profile)
    await _tapAndWait(
      tester,
      find.byKey(const Key('nav_item_jobs')),
      waitFor: find.byKey(const Key('jobs_feed_screen_root')),
    );
    expect(find.byKey(const Key('jobs_feed_screen_root')), findsOneWidget);

    await _tapAndWait(
      tester,
      find.byKey(const Key('nav_item_agent')),
      waitFor: find.byKey(const Key('agent_screen_root')),
    );
    expect(find.byKey(const Key('agent_screen_root')), findsOneWidget);

    await _tapAndWait(
      tester,
      find.byKey(const Key('nav_item_workspace')),
      waitFor: find.byKey(const Key('workspace_screen_root')),
    );
    expect(find.byKey(const Key('workspace_screen_root')), findsOneWidget);

    await _tapAndWait(
      tester,
      find.byKey(const Key('nav_item_profile')),
      waitFor: find.byKey(const Key('profile_hub_screen_root')),
    );
    expect(find.byKey(const Key('profile_hub_screen_root')), findsOneWidget);

    // 6. Navigate to AccountSettingsScreen (LS-P06) & toggle Light <-> AMOLED Dark
    await _tapAndWait(
      tester,
      find.byKey(const Key('profile_settings_btn')),
      waitFor: find.byKey(const Key('account_settings_screen_root')),
    );
    expect(
      find.byKey(const Key('account_settings_screen_root')),
      findsOneWidget,
    );

    await _tapAndWait(
      tester,
      find.byKey(const Key('settings_theme_tile')),
      waitFor: find.text(AzyncLocalizationsVi.settingsThemeDark),
    );
    await _tapAndWait(
      tester,
      find.text(AzyncLocalizationsVi.settingsThemeDark),
    );
    expect(
      Theme.of(
        tester.element(find.byKey(const Key('account_settings_screen_root'))),
      ).brightness,
      Brightness.dark,
    );

    await _tapAndWait(
      tester,
      find.byKey(const Key('settings_theme_tile')),
      waitFor: find.text(AzyncLocalizationsVi.settingsThemeLight),
    );
    await _tapAndWait(
      tester,
      find.text(AzyncLocalizationsVi.settingsThemeLight),
    );
    expect(
      Theme.of(
        tester.element(find.byKey(const Key('account_settings_screen_root'))),
      ).brightness,
      Brightness.light,
    );

    // 7. Sign Out -> revokes binding + clears FlutterSecureStorage -> LS-E01
    await tester.scrollUntilVisible(
      find.byKey(const Key('settings_sign_out_btn')),
      150,
      scrollable: find.byType(Scrollable).first,
    );
    await _tapAndWait(
      tester,
      find.byKey(const Key('settings_sign_out_btn')),
      waitFor: find.text(AzyncLocalizationsVi.settingsSignOutCta).last,
    );
    await _tapAndWait(
      tester,
      find.text(AzyncLocalizationsVi.settingsSignOutCta).last,
      waitFor: find.byKey(const Key('sign_in_screen_root')),
    );
    expect(backend.revokeCalls, 1);
    expect(backend.signOutCalls, 1);
    expect(await tokenStore.readSession(), isNull);
    expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
  });
}
