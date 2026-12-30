import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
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

Future<void> _pumpUntilFound(
  WidgetTester tester,
  Finder finder, {
  Duration timeout = const Duration(seconds: 15),
}) async {
  final deadline = DateTime.now().add(timeout);
  while (DateTime.now().isBefore(deadline)) {
    await tester.pump(const Duration(milliseconds: 120));
    if (finder.evaluate().isNotEmpty) {
      await tester.pump(const Duration(milliseconds: 200));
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
    await tester.pump(const Duration(milliseconds: 400));
  }
}

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets(
    'Live API E2E on MuMu: Sign-Up -> Dev Mailbox Verify -> Sign-In -> Onboarding -> Profile Edit & Save (P01/P02/P03) -> Browse & Save DB Job (J01/J02) -> Sign Out',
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

      final permBridge = _DeniedPermissionBridge();
      final ts = DateTime.now().millisecondsSinceEpoch;
      final email = 'mumu.s0204.$ts@example.invalid';
      final password = 'SyntheticMumuPass!2026';

      await tester.pumpWidget(
        MainApp(
          key: UniqueKey(),
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(tokenStore),
            taskStateStoreProvider.overrideWithValue(InMemoryTaskStateStore()),
            androidPermissionBridgeProvider.overrideWithValue(permBridge),
          ],
        ),
      );
      await tester.pumpAndSettle();

      // 1. Sign Up -> Dev Mailbox Verify
      expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
      await _tapAndWait(
        tester,
        find.byKey(const Key('sign_in_to_sign_up_btn')),
        waitFor: find.byKey(const Key('sign_up_screen_root')),
      );

      await tester.enterText(
        find.byKey(const Key('sign_up_name_field')),
        'MuMu Synthetic',
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_email_field')),
        email,
      );
      await tester.enterText(
        find.byKey(const Key('sign_up_password_field')),
        password,
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('sign_up_submit_btn')),
        waitFor: find.byKey(const Key('sign_up_verification_checkpoint')),
      );

      await _tapAndWait(
        tester,
        find.byKey(const Key('sign_up_fetch_dev_token_btn')),
      );
      await tester.pump(const Duration(seconds: 1));
      await _tapAndWait(
        tester,
        find.byKey(const Key('sign_up_verify_token_btn')),
        waitFor: find.byKey(const Key('sign_in_screen_root')),
      );

      // 2. Sign In -> Onboarding
      await tester.enterText(
        find.byKey(const Key('sign_in_email_field')),
        email,
      );
      await tester.enterText(
        find.byKey(const Key('sign_in_password_field')),
        password,
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('sign_in_submit_btn')),
        waitFor: find.byKey(const Key('onboarding_step_e03')),
      );

      // 3. Complete Onboarding (E03 -> E03B skip -> E03C skip -> E03D skip -> E03E skip -> E03F finish -> Home)
      await _tapAndWait(
        tester,
        find.byKey(const Key('onboarding_start_btn')),
        waitFor: find.byKey(const Key('onboarding_step_e03b')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('onboarding_skip_btn')),
        waitFor: find.byKey(const Key('onboarding_step_e03c')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('onboarding_skip_btn')),
        waitFor: find.byKey(const Key('onboarding_step_e03d')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('onboarding_skip_btn')),
        waitFor: find.byKey(const Key('onboarding_step_e03e')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('onboarding_skip_btn')),
        waitFor: find.byKey(const Key('onboarding_step_e03f')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('onboarding_finish_btn')),
        waitFor: find.byKey(const Key('home_screen_root')),
      );

      // 4. LS-P01 -> LS-P02 Basics Edit & Save -> LS-P03 Add Skill
      await _tapAndWait(
        tester,
        find.byKey(const Key('nav_item_profile')),
        waitFor: find.byKey(const Key('profile_hub_screen_root')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('profile_basics_card')),
        waitFor: find.byKey(const Key('profile_basics_screen_root')),
      );
      await tester.enterText(
        find.byKey(const Key('profile_full_name_field')),
        'Nguyen Van MuMu',
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('profile_basics_save_btn')),
      );
      await _pumpUntilFound(
        tester,
        find.text(AzyncLocalizationsVi.profileSaveCta),
      );
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('profile_error_banner')), findsNothing);
      expect(find.byKey(const Key('profile_conflict_banner')), findsNothing);
      await Navigator.of(
        tester.element(find.byKey(const Key('profile_basics_screen_root'))),
      ).maybePop();
      await tester.pumpAndSettle();
      await _pumpUntilFound(
        tester,
        find.byKey(const Key('profile_hub_screen_root')),
      );
      expect(find.byKey(const Key('profile_basics_screen_root')), findsNothing);
      expect(find.text('Nguyen Van MuMu'), findsOneWidget);

      if (find.byKey(const Key('profile_skills_card')).evaluate().isEmpty) {
        await tester.dragUntilVisible(
          find.byKey(const Key('profile_skills_card')),
          find.byType(CustomScrollView),
          const Offset(0, -200),
        );
      }
      await _tapAndWait(
        tester,
        find.byKey(const Key('profile_skills_card')),
        waitFor: find.byKey(const Key('profile_skills_screen_root')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('profile_skill_add_btn')),
        waitFor: find.byKey(const Key('profile_skill_name_field')),
      );
      await tester.enterText(
        find.byKey(const Key('profile_skill_name_field')),
        'Flutter',
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('profile_skill_save_btn')),
        waitFor: find.text('Flutter'),
      );
      await Navigator.of(
        tester.element(find.byKey(const Key('profile_skills_screen_root'))),
      ).maybePop();
      await _pumpUntilFound(
        tester,
        find.byKey(const Key('profile_hub_screen_root')),
      );

      // 5. LS-J01 -> LS-J02 Browse & Bookmark DB Job
      await _tapAndWait(
        tester,
        find.byKey(const Key('nav_item_jobs')),
        waitFor: find.byKey(const Key('jobs_feed_screen_root')),
      );
      await _pumpUntilFound(
        tester,
        find.byKey(const Key('jobs_card_job_vn_dev_01')),
      );
      if (find.byKey(const Key('jobs_card_job_vn_dev_01')).evaluate().isEmpty) {
        final retryFinder = find.byKey(const Key('jobs_retry_btn'));
        if (retryFinder.evaluate().isNotEmpty) {
          await _tapAndWait(tester, retryFinder);
          await _pumpUntilFound(
            tester,
            find.byKey(const Key('jobs_card_job_vn_dev_01')),
          );
        }
      }
      expect(find.byKey(const Key('jobs_card_job_vn_dev_01')), findsOneWidget);
      await _tapAndWait(
        tester,
        find.byKey(const Key('jobs_card_job_vn_dev_01')),
        waitFor: find.byKey(const Key('job_detail_screen_root')),
      );
      await tester.dragUntilVisible(
        find.byKey(const Key('job_detail_save_btn')),
        find.byType(ListView),
        const Offset(0, -250),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('job_detail_save_btn')),
        waitFor: find.text(AzyncLocalizationsVi.jobDetailSavedCta),
      );
      GoRouter.of(
        tester.element(find.byKey(const Key('job_detail_screen_root'))),
      ).go('/jobs');
      await tester.pumpAndSettle();
      if (find.byKey(const Key('jobs_filter_saved')).evaluate().isEmpty) {
        await tester.drag(find.byType(CustomScrollView), const Offset(0, 500));
        await tester.pumpAndSettle();
      }
      await _pumpUntilFound(
        tester,
        find.byKey(const Key('jobs_filter_saved')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('jobs_filter_saved')),
      );
      await _pumpUntilFound(
        tester,
        find.byKey(const Key('jobs_card_job_vn_dev_01')),
      );
      expect(find.byKey(const Key('jobs_card_job_vn_dev_01')), findsOneWidget);

      // 6. Sign Out
      await _tapAndWait(
        tester,
        find.byKey(const Key('nav_item_profile')),
        waitFor: find.byKey(const Key('profile_hub_screen_root')),
      );
      await _tapAndWait(
        tester,
        find.byKey(const Key('profile_settings_btn')),
        waitFor: find.byKey(const Key('account_settings_screen_root')),
      );
      await tester.drag(find.byType(ListView), const Offset(0, -250));
      await tester.pumpAndSettle();
      await _tapAndWait(
        tester,
        find.byKey(const Key('settings_sign_out_btn')),
        waitFor: find.text(AzyncLocalizationsVi.settingsSignOutConfirmTitle),
      );
      await _tapAndWait(
        tester,
        find.text(AzyncLocalizationsVi.settingsSignOutCta).last,
        waitFor: find.byKey(const Key('sign_in_screen_root')),
      );
      expect(find.byKey(const Key('sign_in_screen_root')), findsOneWidget);
      // ignore: avoid_print
      print('[PASS] Live MuMu API smoke completed with 0 crashes');
    },
  );
}
