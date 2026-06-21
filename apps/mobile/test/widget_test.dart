import 'package:flutter_test/flutter_test.dart';
import 'package:bakeryos/app.dart';

void main() {
  testWidgets('App renders correctly', (WidgetTester tester) async {
    await tester.pumpWidget(const AppShell());

    expect(find.text('BakeryOS'), findsOneWidget);
  });
}
