import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mobile/core/storage/secure_token_store.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/main.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('starts the Android harness and switches 5-tab shell branches',
      (tester) async {
    await tester.pumpWidget(
      MainApp(
        overrides: <Override>[
          secureTokenStoreProvider.overrideWithValue(
            InMemorySecureTokenStore(),
          ),
        ],
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text(AzyncStringsVi.tabToday), findsOneWidget);
    expect(find.text(AzyncStringsVi.tabJobs), findsOneWidget);

    await tester.tap(find.text(AzyncStringsVi.tabJobs));
    await tester.pumpAndSettle();
    expect(find.text('Kỹ sư Flutter (Mẫu tổng hợp)'), findsOneWidget);

    await tester.tap(find.text(AzyncStringsVi.tabToday));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('today_open_task_btn')));
    await tester.pumpAndSettle();
    expect(find.text('Mã mục: task-01'), findsOneWidget);
  });
}
