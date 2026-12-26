import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/secure_token_store.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('starts the Android harness and switches 5-tab shell branches',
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

    expect(find.text(AzyncLocalizationsVi.navHome), findsOneWidget);
    expect(find.text(AzyncLocalizationsVi.navJobs), findsOneWidget);

    await tester.tap(find.text(AzyncLocalizationsVi.navJobs));
    await tester.pumpAndSettle();
    expect(find.text('Kỹ sư Flutter (Mẫu tổng hợp)'), findsOneWidget);

    await tester.tap(find.text(AzyncLocalizationsVi.navHome));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('today_open_task_btn')));
    await tester.pumpAndSettle();
    expect(find.text('Mã mục: task-01'), findsOneWidget);
  });
}
