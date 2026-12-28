import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

void main() {
  group('F02 5-branch GoRouter shell, nested stacks, back, deep links, overlay',
      () {
    testWidgets(
        'preserves independent branch stack and renders root overlay without mutating branch',
        (tester) async {
      final router = createAppRouter(initialLocation: '/home');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: AzyncApp(routerOverride: router),
        ),
      );
      await tester.pumpAndSettle();

      // Verify 5 bottom navigation destinations exist.
      expect(find.text(AzyncLocalizationsVi.navHome), findsOneWidget);
      expect(find.text(AzyncLocalizationsVi.navJobs), findsOneWidget);
      expect(find.text(AzyncLocalizationsVi.navAgent), findsOneWidget);
      expect(find.text(AzyncLocalizationsVi.navWorkspace), findsOneWidget);
      expect(find.text(AzyncLocalizationsVi.navProfile), findsOneWidget);

      // Push nested route on Today branch.
      await tester.tap(find.byKey(const Key('today_open_task_btn')));
      await tester.pumpAndSettle();
      expect(find.text('Mã mục: task-01'), findsOneWidget);

      // Switch to Jobs branch and push nested job detail.
      await tester.tap(find.text(AzyncLocalizationsVi.navJobs));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Kỹ sư Flutter (Mẫu tổng hợp)'));
      await tester.pumpAndSettle();
      expect(find.text('Mã mục: job-01'), findsOneWidget);

      // Switch back to Home branch -> nested stack preserved on task-01.
      await tester.tap(find.text(AzyncLocalizationsVi.navHome));
      await tester.pumpAndSettle();
      expect(find.text('Mã mục: task-01'), findsOneWidget);

      // System back pops nested detail back to Today root.
      await router.routerDelegate.popRoute();
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('today_show_overlay_btn')), findsOneWidget);

      // Trigger root overlay banner without mutating branch stack.
      await tester.tap(find.byKey(const Key('today_show_overlay_btn')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('root_task_overlay')), findsOneWidget);

      // Dismiss overlay cleanly.
      await tester.tap(find.byKey(const Key('root_overlay_dismiss_btn')));
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('root_task_overlay')), findsNothing);
    });

    testWidgets('resolves deep-link initialLocation to nested branch route',
        (tester) async {
      final router = createAppRouter(initialLocation: '/documents/preview/cv-99');
      await tester.pumpWidget(
        ProviderScope(
          overrides: <Override>[
            secureTokenStoreProvider.overrideWithValue(
              InMemorySecureTokenStore(),
            ),
          ],
          child: AzyncApp(routerOverride: router),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Xem trước CV'), findsOneWidget);
      expect(find.text('Mã mục: cv-99'), findsOneWidget);
    });
  });
}
