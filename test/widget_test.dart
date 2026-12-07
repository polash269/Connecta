import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:connecta/main.dart';
import 'package:connecta/features/home/home_screen.dart';

void main() {
  testWidgets('App opens the CONNECTA welcome screen after splash', (tester) async {
    await tester.pumpWidget(const ConnectaApp());
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pump();
    expect(find.text('Welcome to CONNECTA'), findsOneWidget);
    expect(find.text('Get Started'), findsOneWidget);
    expect(find.text('Log In'), findsOneWidget);
  });

  testWidgets('Get Started opens the registration form', (tester) async {
    await tester.pumpWidget(const ConnectaApp());
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pump();
    await tester.tap(find.text('Get Started'));
    await tester.pumpAndSettle();
    expect(find.text('Create Account'), findsNWidgets(2));
    expect(find.text('Full Name'), findsOneWidget);
    expect(find.text('Confirm Password'), findsOneWidget);
  });

  testWidgets('Home tabs navigate and a chat can send a local preview message', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: HomeScreen()));
    await tester.pump();
    expect(find.text('Maya Lin'), findsOneWidget);
    await tester.tap(find.text('Maya Lin'));
    await tester.pumpAndSettle();
    expect(find.text('That sounds great! See you soon.'), findsOneWidget);
    await tester.enterText(find.byType(TextField).last, 'Testing CONNECTA');
    await tester.tap(find.byIcon(Icons.send_rounded));
    await tester.pump();
    expect(find.text('Testing CONNECTA'), findsOneWidget);
  });

  testWidgets('Home navigation exposes updates, calls and settings', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: HomeScreen()));
    await tester.pump();
    await tester.tap(find.byIcon(Icons.circle_outlined));
    await tester.pumpAndSettle();
    expect(find.text('Share a moment'), findsOneWidget);
    await tester.tap(find.byIcon(Icons.call_outlined).first);
    await tester.pumpAndSettle();
    expect(find.text('Stay connected'), findsOneWidget);
    await tester.tap(find.byIcon(Icons.settings_outlined));
    await tester.pumpAndSettle();
    expect(find.text('Appearance'), findsOneWidget);
  });

  testWidgets('Registration preview navigates through verification and profile setup to home', (tester) async {
    await tester.pumpWidget(const ConnectaApp());
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pump();
    await tester.tap(find.text('Get Started'));
    await tester.pumpAndSettle();
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'Test User');
    await tester.enterText(fields.at(1), 'test.user@example.com');
    await tester.enterText(fields.at(2), 'password123');
    await tester.enterText(fields.at(3), 'password123');
    await tester.ensureVisible(find.text('Create Account').last);
    await tester.tap(find.text('Create Account').last);
    await tester.pumpAndSettle();
    expect(find.text('Verify Your Email'), findsOneWidget);
    await tester.tap(find.text('Continue to Profile Setup'));
    await tester.pumpAndSettle();
    expect(find.text('Set Up Your Profile'), findsOneWidget);
    await tester.ensureVisible(find.text('Complete Profile'));
    await tester.tap(find.text('Complete Profile'));
    await tester.pumpAndSettle();
    expect(find.text('RECENT CONVERSATIONS'), findsOneWidget);
  });

  testWidgets('Login preview opens the main home screen', (tester) async {
    await tester.pumpWidget(const ConnectaApp());
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pump();
    await tester.tap(find.text('Log In'));
    await tester.pumpAndSettle();
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'demo@example.com');
    await tester.enterText(fields.at(1), 'password123');
    await tester.tap(find.text('Log In').last);
    await tester.pumpAndSettle();
    expect(find.text('RECENT CONVERSATIONS'), findsOneWidget);
  });}