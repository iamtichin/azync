import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mobile/main.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('starts the Android harness', (tester) async {
    await tester.pumpWidget(const MainApp());
    expect(find.text('Azync'), findsOneWidget);
  });
}
