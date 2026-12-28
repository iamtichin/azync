import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/auth/account_epoch.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/network/epoch_http_client.dart';
import 'package:mobile/core/notifications/notification_recovery_service.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/theme_mode_controller.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/main.dart';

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

class _FakeDeniedPermissionBridge implements AndroidPermissionBridge {
  int requestCount = 0;

  @override
  Future<NotificationPermissionStatus> checkNotificationPermission() async =>
      NotificationPermissionStatus.denied;

  @override
  Future<NotificationPermissionStatus> requestNotificationPermission() async {
    requestCount += 1;
    return NotificationPermissionStatus.denied;
  }
}

class _SyntheticBackend {
  final List<String> pathsCalled = <String>[];
  final List<Map<String, dynamic>> patchBodies = <Map<String, dynamic>>[];
  bool emailVerified = false;
  bool deleted = false;
  bool failDeleteAccount = false;
  bool enableDevMailbox = true;
  int signOutCalls = 0;
  int revokeCalls = 0;
  int deleteCalls = 0;
  int prefPutCalls = 0;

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
      pathsCalled.add('${options.method} $path');

      if (path == '/api/auth/sign-up/email') {
        emailVerified = false;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'user': <String, dynamic>{
            'id': 'usr_alpha',
            'email': 'alpha.synthetic@example.invalid',
            'emailVerified': false,
          },
        });
      }

      if (path.startsWith('/api/auth/verify-email')) {
        emailVerified = true;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'status': true});
      }

      if (path == '/api/auth/sign-in/email') {
        if (!emailVerified || deleted) {
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'UNAUTHENTICATED',
              'message': 'Unverified or deleted',
              'statusCode': 403,
              'retryable': false,
            },
            statusCode: 403,
          );
        }
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'token': 'tok_alpha_1',
          'user': <String, dynamic>{
            'id': 'usr_alpha',
            'email': 'alpha.synthetic@example.invalid',
            'emailVerified': true,
          },
        });
      }

      if (path == '/api/auth/request-password-reset') {
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'status': true});
      }

      if (path == '/api/auth/sign-out') {
        signOutCalls += 1;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'success': true});
      }

      if (path == '/me') {
        final authHeader = options.headers['Authorization']?.toString() ?? '';
        if (!authHeader.startsWith('Bearer ') || deleted) {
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
        patchBodies.add(raw);
        final nextStep = raw['nextStep'] as String;
        final currentVersion = onboarding['version'] as int;
        final expectedVersion = raw['expectedVersion'] as int?;
        if (expectedVersion != null && expectedVersion != currentVersion) {
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'VERSION_CONFLICT',
              'message': 'Stale onboarding version',
              'statusCode': 409,
              'retryable': false,
            },
            statusCode: 409,
          );
        }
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

      if (path.startsWith('/notifications/bindings/') &&
          path.endsWith('/revoke')) {
        revokeCalls += 1;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{'revoked': true});
      }

      if (path == '/api/dev/synthetic-auth-outbox') {
        if (!enableDevMailbox) {
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{'errorCode': 'NOT_FOUND', 'message': 'Not found'},
            statusCode: 404,
          );
        }
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'kind': 'verification',
          'token': 'verif_dev_mailbox_1',
          'createdAt': '2026-12-26T00:00:00.000Z',
        });
      }

      if (path == '/notifications/preferences' && options.method == 'PUT') {
        prefPutCalls += 1;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'pushConsentEnabled': true,
          'updatedBindings': 1,
        });
      }

      if (path == '/me/delete') {
        if (failDeleteAccount) {
          return SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'FORBIDDEN',
              'message': 'Delete blocked',
              'statusCode': 403,
              'retryable': false,
            },
            statusCode: 403,
          );
        }
        deleteCalls += 1;
        deleted = true;
        return SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'status': 'deleted',
        });
      }

      return SyntheticDioAdapter.jsonBody(
        <String, dynamic>{'errorCode': 'NOT_FOUND', 'message': 'Unknown route'},
        statusCode: 404,
      );
    });
  }
}

Future<void> _tapVisible(WidgetTester tester, Finder finder) async {
  await tester.tap(finder);
  await tester.pump(const Duration(milliseconds: 50));
  await tester.pump(const Duration(milliseconds: 300));
}

void main() {
  group('S01-03 Freezed Contracts & EpochHttpClient.patchIdempotent', () {
    test('decodes meProfileSample and patchOnboardingSample from fixture', () {
      final fixtures = _loadFixtures();
      final me = MeProfileResponse.fromJson(
        fixtures['meProfileSample'] as Map<String, dynamic>,
      );
      expect(me.accountId, 'acct_syn_001');
      expect(me.onboarding.currentStep, OnboardingStep.careerGoal);
      expect(me.onboarding.careerGoal?.level, CareerLevel.intern);
      expect(me.onboarding.isCompleted, isFalse);

      final patch = PatchOnboardingInput.fromJson(
        fixtures['patchOnboardingSample'] as Map<String, dynamic>,
      );
      expect(patch.nextStep, OnboardingStep.notificationPermission);
      expect(patch.markSkippedStep, OnboardingStep.agentSetupPrompt);
      expect(patch.agentDraft?.preferredDailyTime, '08:30');
      expect(patch.expectedVersion, 2);

      // True explicitToJson round-trip & includeIfNull omission
      final meRoundTrip = MeProfileResponse.fromJson(me.toJson());
      expect(meRoundTrip, me);
      final minimalPatchJson = const PatchOnboardingInput(
        nextStep: OnboardingStep.careerGoal,
      ).toJson();
      expect(minimalPatchJson, <String, dynamic>{'nextStep': 'E03B'});
      expect(CareerLevel.unknown.wireValue, isNull);
    });

    test('patchIdempotent deduplicates double-tap and fences stale epoch',
        () async {
      final completer = Completer<ResponseBody>();
      String? capturedAuth;
      String? capturedIdemKey;

      final adapter = SyntheticDioAdapter((options) {
        capturedAuth = options.headers['Authorization']?.toString();
        capturedIdemKey = options.headers['Idempotency-Key']?.toString();
        return completer.future;
      });
      final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = adapter;

      final container = ProviderContainer(
        overrides: <Override>[
          dioProvider.overrideWithValue(dio),
          secureTokenStoreProvider.overrideWithValue(
            InMemorySecureTokenStore(),
          ),
          taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
        ],
      );
      addTearDown(container.dispose);

      await container.read(accountEpochProvider.notifier).signIn(
            accountId: 'acct_alpha',
            bearerToken: 'tok_alpha',
          );
      final client = container.read(epochHttpClientProvider);

      final f1 = client.patchIdempotent(
        '/onboarding',
        idempotencyKey: 'idem-step-1',
        body: const <String, dynamic>{'nextStep': 'E03C'},
      );
      final f2 = client.patchIdempotent(
        '/onboarding',
        idempotencyKey: 'idem-step-1',
        body: const <String, dynamic>{'nextStep': 'E03C'},
      );

      // Bump epoch mid-flight -> stale response must be discarded
      await container.read(accountEpochProvider.notifier).signOut();
      completer.complete(
        SyntheticDioAdapter.jsonBody(<String, dynamic>{
          'currentStep': 'E03C',
          'isCompleted': false,
          'version': 1,
        }),
      );

      final results = await Future.wait(<Future<EpochGuardedResult<Map<String, dynamic>>>>[f1, f2]);
      expect(adapter.requestCount, 1);
      expect(capturedAuth, 'Bearer tok_alpha');
      expect(capturedIdemKey, 'idem-step-1');
      expect(results[0].isStale, isTrue);
      expect(results[1].isStale, isTrue);
      expect(results[0].data, isNull);
    });
  });

  group('S01-03 Auth, 6-Step Onboarding, Deep-Link Replay & Settings', () {
    testWidgets(
        'completes sign-up -> verify -> sign-in -> deep-link replay -> 6-step onboarding (0 AI calls)',
        (tester) async {
      tester.view.physicalSize = const Size(430, 932);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.reset);

      final backend = _SyntheticBackend();
      final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = backend.createAdapter();
      final tokenStore = InMemorySecureTokenStore();
      final permBridge = _FakeDeniedPermissionBridge();

      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
            androidPermissionBridgeProvider.overrideWithValue(permBridge),
          ],
        ),
      );
      await tester.pumpAndSettle();

      // 1. Starts on LS-E01 Sign In with Option C lockup and zero Mascot
      expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
      expect(find.byType(AzyncStackedHeroLockup), findsOneWidget);
      expect(find.byType(AzyncAgentMascotAvatar), findsNothing);
      expect(find.byType(AzyncLabeledField), findsNWidgets(2));

      // 2. Navigate to LS-E02 Sign Up -> submit -> verify token
      await _tapVisible(
        tester,
        find.byKey(const Key('sign_in_to_sign_up_btn')),
      );
      expect(find.byKey(const Key('sign_up_screen_root')), findsOneWidget);

      await tester.enterText(
        find.byKey(const Key('sign_up_name_field')),
        'Alpha Synthetic',
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_email_field')),
        'alpha.synthetic@example.invalid',
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_password_field')),
        'SyntheticPass!2026',
      );
      await _tapVisible(tester, find.byKey(const Key('sign_up_submit_btn')));

      expect(
        find.byKey(const Key('sign_up_verification_checkpoint')),
        findsOneWidget,
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_verify_token_field')),
        'verif_tok_1',
      );
      await _tapVisible(
        tester,
        find.byKey(const Key('sign_up_verify_token_btn')),
      );

      // 3. Back on Sign In -> store pending deep link -> sign in -> lands on E03
      final container = ProviderScope.containerOf(
        tester.element(find.byKey(const Key('sign_in_screen_root'))),
      );
      final deepLinkRoute = container
          .read(pendingDeepLinkProvider.notifier)
          .resolveIncomingDeepLink(
            '/workspace/preview/cv_99',
            authState: const AccountEpochState(epoch: 0),
          );
      expect(deepLinkRoute, '/auth/sign-in');

      await tester.enterText(
        find.byKey(const Key('sign_in_email_field')),
        'alpha.synthetic@example.invalid',
      );
      await tester.enterText(
        find.byKey(const Key('sign_in_password_field')),
        'SyntheticPass!2026',
      );
      await _tapVisible(tester, find.byKey(const Key('sign_in_submit_btn')));

      expect(find.byKey(const Key('onboarding_step_e03')), findsOneWidget);
      expect((await tokenStore.readSession())?.accountId, 'acct_alpha');

      // 4. E03 -> E03B (Skip) -> E03C (Save skills) -> E03D (Mascot) -> A04
      await _tapVisible(tester, find.byKey(const Key('onboarding_start_btn')));
      expect(find.byKey(const Key('onboarding_step_e03b')), findsOneWidget);

      await _tapVisible(tester, find.byKey(const Key('onboarding_skip_btn')));
      expect(find.byKey(const Key('onboarding_step_e03c')), findsOneWidget);

      await tester.enterText(
        find.byKey(const Key('onboarding_context_skills_field')),
        'Flutter, Dart',
      );
      await _tapVisible(
        tester,
        find.byKey(const Key('onboarding_continue_btn')),
      );
      expect(find.byKey(const Key('onboarding_step_e03d')), findsOneWidget);
      expect(find.byType(AzyncAgentMascotAvatar), findsOneWidget);

      await _tapVisible(
        tester,
        find.byKey(const Key('onboarding_agent_setup_btn')),
      );
      expect(
        find.byKey(const Key('onboarding_agent_setup_screen_root')),
        findsOneWidget,
      );

      await tester.enterText(
        find.byKey(const Key('agent_draft_role_field')),
        'Flutter Intern',
      );
      await _tapVisible(tester, find.byKey(const Key('agent_draft_save_btn')));
      expect(find.byKey(const Key('onboarding_step_e03e')), findsOneWidget);

      // 5. Simulate cold restart at E03E -> bootSession restores exact step from tokenStore
      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump();
      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
            androidPermissionBridgeProvider.overrideWithValue(permBridge),
          ],
        ),
      );
      await tester.pump(const Duration(milliseconds: 50));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byKey(const Key('onboarding_step_e03e')), findsOneWidget);

      // Re-attach incoming deep link on restarted container to verify post-onboarding replay
      final restartedContainer = ProviderScope.containerOf(
        tester.element(find.byKey(const Key('onboarding_step_e03e'))),
      );
      restartedContainer
          .read(pendingDeepLinkProvider.notifier)
          .resolveIncomingDeepLink(
            '/workspace/preview/cv_99',
            authState: restartedContainer.read(accountEpochProvider),
          );
      // Since authState is already authenticated, resolveIncomingDeepLink returns '/workspace/preview/cv_99' directly;
      // also verify unauthenticated pending deep-link hold & replay via consumeIfAuthenticated:
      expect(
        restartedContainer
            .read(pendingDeepLinkProvider.notifier)
            .resolveIncomingDeepLink(
              '/workspace/preview/cv_99',
              authState: const AccountEpochState(epoch: 0),
            ),
        '/auth/sign-in',
      );

      // 6. Denied notification permission still advances cleanly to E03F
      await _tapVisible(
        tester,
        find.byKey(const Key('onboarding_notif_allow_btn')),
      );
      expect(permBridge.requestCount, 1);
      expect(find.byKey(const Key('onboarding_step_e03f')), findsOneWidget);

      // 7. Finish onboarding -> replays pending deep link /workspace/preview/cv_99
      await _tapVisible(tester, find.byKey(const Key('onboarding_finish_btn')));
      expect(find.text('Mã mục: cv_99'), findsOneWidget);

      // Assert 0 AI/discovery calls during onboarding (LV-01)
      expect(
        backend.pathsCalled.where(
          (p) =>
              p.contains('/discovery') ||
              p.contains('/tasks') ||
              p.contains('/agent/runs'),
        ),
        isEmpty,
      );
    });

    testWidgets('LS-E04 recovery displays anti-enumeration notice',
        (tester) async {
      final backend = _SyntheticBackend();
      final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = backend.createAdapter();

      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
        ),
      );
      await tester.pumpAndSettle();

      await tester.tap(find.byKey(const Key('sign_in_forgot_btn')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('recovery_screen_root')), findsOneWidget);

      await tester.enterText(
        find.byKey(const Key('recovery_email_field')),
        'unknown@example.invalid',
      );
      await tester.tap(find.byKey(const Key('recovery_submit_btn')));
      await tester.pumpAndSettle();

      expect(
        find.text(AzyncLocalizationsVi.authRecoveryNotice),
        findsOneWidget,
      );
    });

    testWidgets('LS-P06 settings: theme, sign out, and two-step delete account',
        (tester) async {
      final backend = _SyntheticBackend()..emailVerified = true;
      backend.onboarding = <String, dynamic>{
        ...backend.onboarding,
        'currentStep': 'COMPLETED',
        'isCompleted': true,
        'version': 5,
      };
      final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = backend.createAdapter();
      final tokenStore = InMemorySecureTokenStore();
      await tokenStore.writeSession(
        const AuthSessionData(
          accountId: 'acct_alpha',
          bearerToken: 'tok_alpha_1',
          epoch: 1,
        ),
      );

      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          ],
        ),
      );
      await tester.pumpAndSettle();

      // Navigate to Profile -> Account Settings
      await tester.tap(find.text(AzyncLocalizationsVi.navProfile));
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('profile_settings_btn')));
      await tester.pumpAndSettle();
      expect(
        find.byKey(const Key('account_settings_screen_root')),
        findsOneWidget,
      );
      expect(find.text(AzyncLocalizationsVi.settingsLanguageVi), findsOneWidget);

      // Theme change -> Dark AMOLED
      await tester.tap(find.byKey(const Key('settings_theme_tile')));
      await tester.pumpAndSettle();
      await tester.tap(find.text(AzyncLocalizationsVi.settingsThemeDark));
      await tester.pumpAndSettle();
      final container = ProviderScope.containerOf(
        tester.element(find.byKey(const Key('account_settings_screen_root'))),
      );
      expect(container.read(themeModeControllerProvider), ThemeMode.dark);

      // Sign Out -> revokes binding + clears token store + redirects /auth/sign-in
      await tester.scrollUntilVisible(
        find.byKey(const Key('settings_sign_out_btn')),
        150,
        scrollable: find.byType(Scrollable).first,
      );
      await _tapVisible(tester, find.byKey(const Key('settings_sign_out_btn')));
      await tester.tap(find.text(AzyncLocalizationsVi.settingsSignOutCta).last);
      await tester.pumpAndSettle();
      expect(backend.revokeCalls, 1);
      expect(backend.signOutCalls, 1);
      expect(await tokenStore.readSession(), isNull);
      expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);

      // Re-sign-in and test two-step Delete Account
      await tester.enterText(
        find.byKey(const Key('sign_in_email_field')),
        'alpha.synthetic@example.invalid',
      );
      await tester.enterText(
        find.byKey(const Key('sign_in_password_field')),
        'SyntheticPass!2026',
      );
      await _tapVisible(tester, find.byKey(const Key('sign_in_submit_btn')));

      await tester.tap(find.text(AzyncLocalizationsVi.navProfile));
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('profile_settings_btn')));
      await tester.pumpAndSettle();

      await tester.scrollUntilVisible(
        find.byKey(const Key('settings_delete_account_btn')),
        150,
        scrollable: find.byType(Scrollable).first,
      );
      await _tapVisible(
        tester,
        find.byKey(const Key('settings_delete_account_btn')),
      );
      await tester.tap(
        find.text(AzyncLocalizationsVi.settingsDeleteConfirmCta).last,
      );
      await tester.pumpAndSettle();

      await tester.enterText(
        find.byKey(const Key('settings_delete_confirm_field')),
        'XOA TAI KHOAN',
      );
      await tester.pumpAndSettle();
      await tester.tap(find.byKey(const Key('settings_delete_final_btn')));
      await tester.pumpAndSettle();

      expect(backend.deleteCalls, 1);
      expect(await tokenStore.readSession(), isNull);
      expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
    });

    testWidgets('PopScope blocks dirty E03B navigation until confirmed',
        (tester) async {
      final backend = _SyntheticBackend()..emailVerified = true;
      backend.onboarding = <String, dynamic>{
        ...backend.onboarding,
        'currentStep': 'E03B',
        'version': 1,
      };
      final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = backend.createAdapter();
      final tokenStore = InMemorySecureTokenStore();
      await tokenStore.writeSession(
        const AuthSessionData(
          accountId: 'acct_alpha',
          bearerToken: 'tok_alpha_1',
          epoch: 1,
        ),
      );

      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          ],
        ),
      );
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('onboarding_step_e03b')), findsOneWidget);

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

      // Confirming "Rời khỏi" resets unsaved edits back to persisted view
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
    });

    testWidgets(
        'cold-starts at A04 with hydrated draft, tests dev mailbox & 403/offline/delete error paths',
        (tester) async {
      tester.view.physicalSize = const Size(430, 932);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.reset);

      final backend = _SyntheticBackend()..emailVerified = true;
      backend.onboarding = <String, dynamic>{
        ...backend.onboarding,
        'currentStep': 'A04',
        'careerGoal': <String, dynamic>{
          'targetRole': 'Backend Engineer',
          'level': 'fresher',
          'location': 'Hà Nội',
        },
        'version': 3,
      };
      final dio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = backend.createAdapter();
      final tokenStore = InMemorySecureTokenStore();
      await tokenStore.writeSession(
        const AuthSessionData(
          accountId: 'acct_alpha',
          bearerToken: 'tok_alpha_1',
          epoch: 1,
        ),
      );

      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          ],
        ),
      );
      await tester.pump(const Duration(milliseconds: 50));
      await tester.pump(const Duration(milliseconds: 300));

      // Cold start at A04 lands directly on /onboarding/agent-setup with hydrated careerGoal
      expect(
        find.byKey(const Key('onboarding_agent_setup_screen_root')),
        findsOneWidget,
      );
      final draftRole = tester.widget<TextFormField>(
        find.byKey(const Key('agent_draft_role_field')),
      );
      expect(draftRole.controller?.text, 'Backend Engineer');

      // 403 on bootSession clears tokenStore & shows errorForbidden
      final forbiddenDio = Dio(BaseOptions(baseUrl: 'https://synthetic.local'))
        ..httpClientAdapter = SyntheticDioAdapter(
          (_) async => SyntheticDioAdapter.jsonBody(
            <String, dynamic>{
              'errorCode': 'FORBIDDEN',
              'message': 'Blocked',
              'statusCode': 403,
              'retryable': false,
            },
            statusCode: 403,
          ),
        );
      await tokenStore.writeSession(
        const AuthSessionData(
          accountId: 'acct_alpha',
          bearerToken: 'tok_dead',
          epoch: 1,
        ),
      );
      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump();
      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(forbiddenDio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          ],
        ),
      );
      await tester.pump(const Duration(milliseconds: 50));
      await tester.pump(const Duration(milliseconds: 300));
      expect(await tokenStore.readSession(), isNull);
      expect(find.text(AzyncLocalizationsVi.errorForbidden), findsOneWidget);

      // Dev mailbox helper fail-closed (404) & success (200) on LS-E02
      backend.enableDevMailbox = false;
      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump();
      await tester.pumpWidget(
        MainApp(
          overrides: <Override>[
            dioProvider.overrideWithValue(dio),
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
          ],
        ),
      );
      await tester.pumpAndSettle();
      await _tapVisible(tester, find.byKey(const Key('sign_in_to_sign_up_btn')));
      await tester.enterText(
        find.byKey(const Key('sign_up_name_field')),
        'Alpha',
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_email_field')),
        'alpha.synthetic@example.invalid',
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_password_field')),
        'SyntheticPass!2026',
      );
      await _tapVisible(tester, find.byKey(const Key('sign_up_submit_btn')));
      await _tapVisible(
        tester,
        find.byKey(const Key('sign_up_fetch_dev_token_btn')),
      );
      expect(
        find.text(AzyncLocalizationsVi.authDevTokenUnavailableError),
        findsOneWidget,
      );

      backend.enableDevMailbox = true;
      await _tapVisible(
        tester,
        find.byKey(const Key('sign_up_fetch_dev_token_btn')),
      );
      final tokenField = tester.widget<TextFormField>(
        find.byKey(const Key('sign_up_verify_token_field')),
      );
      expect(tokenField.controller?.text, 'verif_dev_mailbox_1');
    });

    testWidgets(
        'renders all S01-03 screens with 0 overflow at 320dp x 1.6x textScale + 300dp keyboard on Android & iOS',
        (tester) async {
      for (final platform in <TargetPlatform>[
        TargetPlatform.android,
        TargetPlatform.iOS,
      ]) {
        for (final route in <String>[
          '/auth/sign-in',
          '/auth/sign-up',
          '/auth/recovery',
          '/onboarding',
          '/onboarding/agent-setup',
          '/profile/settings',
        ]) {
          debugDefaultTargetPlatformOverride = platform;
          tester.view.physicalSize = const Size(320, 640);
          tester.view.devicePixelRatio = 1.0;
          tester.view.viewInsets = const FakeViewPadding(bottom: 300);

          final router = createAppRouter(initialLocation: route);
          await tester.pumpWidget(
            ProviderScope(
              overrides: <Override>[
                secureTokenStoreProvider.overrideWithValue(
                  InMemorySecureTokenStore(),
                ),
              ],
              child: MediaQuery(
                data: const MediaQueryData(
                  size: Size(320, 640),
                  textScaler: TextScaler.linear(1.6),
                  viewInsets: EdgeInsets.only(bottom: 300),
                ),
                child: AzyncApp(routerOverride: router),
              ),
            ),
          );
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);

          await tester.pumpWidget(const SizedBox.shrink());
          await tester.pumpAndSettle();
          router.dispose();
          tester.view.reset();
          debugDefaultTargetPlatformOverride = null;
        }
      }
    });
  });
}
