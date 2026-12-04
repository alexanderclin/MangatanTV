import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:mangayomi/l10n/generated/app_localizations.dart';
import 'package:mangayomi/modules/dictionary/dictionary_lookup_screen.dart';
import 'package:mangayomi/services/mining/anki_markers.dart';
import 'package:mangayomi/services/mining/mining_preferences.dart';
import 'package:mangayomi/utils/platform_utils.dart';

const _emptyDictionaryData = DictionaryLookupData(
  dictionaries: [],
  preferences: DictionaryPopupPreferences(
    width: 430,
    height: 360,
    fontSize: 14,
    theme: DictionaryThemePreference.system,
    eInkMode: false,
    paginatedScrolling: false,
    customCss: '',
    showFrequencyHarmonic: false,
    showFrequencyAverage: false,
    showPitchNumber: true,
    showPitchText: true,
  ),
  ankiProfile: AnkiMiningProfile(),
);

void main() {
  tearDown(() => debugIsTvOverride = null);

  testWidgets('TV Down moves from search to dictionary setup', (tester) async {
    debugIsTvOverride = true;
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: DictionaryLookupScreen(
          dataLoader: () async => _emptyDictionaryData,
        ),
      ),
    );
    await tester.pumpAndSettle();
    final field = tester.widget<TextField>(find.byType(TextField));
    expect(field.focusNode?.hasPrimaryFocus, isTrue);

    tester.testTextInput.hide();
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
    await tester.pump();
    expect(field.focusNode?.hasPrimaryFocus, isFalse);
    expect(FocusManager.instance.primaryFocus, isNotNull);
  });

  test('uses the Flutter renderer on Linux', () {
    expect(dictionaryLookupUsesNativeRenderer(TargetPlatform.linux), isTrue);
    expect(dictionaryLookupUsesNativeRenderer(TargetPlatform.macOS), isFalse);
  });

  testWidgets('shows dictionary setup state and focuses search', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: DictionaryLookupScreen(
          dataLoader: () async => _emptyDictionaryData,
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Dictionary'), findsOneWidget);
    expect(find.text('No dictionaries installed'), findsOneWidget);
    expect(find.text('Set up dictionaries'), findsOneWidget);
    expect(
      tester.widget<TextField>(find.byType(TextField)).focusNode?.hasFocus,
      isTrue,
    );
  });

  testWidgets('shows a clear action when the query has text', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: DictionaryLookupScreen(
          dataLoader: () async => _emptyDictionaryData,
        ),
      ),
    );
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField), '漫画');
    await tester.pump();
    expect(find.byTooltip('Clear search'), findsOneWidget);

    await tester.tap(find.byTooltip('Clear search'));
    await tester.pump();
    expect(find.byTooltip('Clear search'), findsNothing);
    expect(find.text('漫画'), findsNothing);
  });

  testWidgets('reader search closes back to the same reader widget', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: Builder(
          builder: (context) => Scaffold(
            body: TextButton(
              onPressed: () => showDialog<void>(
                context: context,
                builder: (_) => Dialog.fullscreen(
                  child: DictionaryLookupScreen(
                    inReader: true,
                    dataLoader: () async => _emptyDictionaryData,
                  ),
                ),
              ),
              child: const Text('Reader page 7'),
            ),
          ),
        ),
      ),
    );
    await tester.tap(find.text('Reader page 7'));
    await tester.pumpAndSettle();
    expect(find.byTooltip('Return to reader'), findsOneWidget);
    await tester.tap(find.byTooltip('Return to reader'));
    await tester.pumpAndSettle();
    expect(find.text('Reader page 7'), findsOneWidget);
  });

  testWidgets('returns from dictionary settings without a setState error', (
    tester,
  ) async {
    final router = GoRouter(
      initialLocation: '/dictionaryLookup',
      routes: [
        GoRoute(
          path: '/dictionaryLookup',
          builder: (_, _) => DictionaryLookupScreen(
            dataLoader: () async => _emptyDictionaryData,
          ),
        ),
        GoRoute(
          path: '/dictionary',
          builder: (_, _) =>
              Scaffold(appBar: AppBar(title: Text('Dictionary settings'))),
        ),
      ],
    );

    await tester.pumpWidget(
      MaterialApp.router(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        routerConfig: router,
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.byIcon(Icons.tune));
    await tester.pumpAndSettle();
    expect(find.text('Dictionary settings'), findsOneWidget);

    router.pop();
    await tester.pumpAndSettle();
    expect(find.text('No dictionaries installed'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
