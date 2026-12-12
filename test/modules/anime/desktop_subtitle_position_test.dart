import 'dart:io';
import 'dart:ui' show PointerDeviceKind;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hive/hive.dart';
import 'package:mangayomi/models/settings.dart';
import 'package:mangayomi/modules/anime/providers/state_provider.dart';
import 'package:mangayomi/modules/anime/widgets/custom_seekbar.dart';
import 'package:mangayomi/modules/anime/widgets/desktop.dart';
import 'package:mangayomi/services/mining/mining_preferences.dart';
import 'package:mangayomi/services/player_hotkeys.dart';
import 'package:material_ui/material_ui.dart';
import 'package:media_kit/media_kit.dart';
import 'package:media_kit_video/media_kit_video.dart';

void main() {
  testWidgets(
    'paused subtitles stay put when desktop controls hide and return',
    (tester) async {
      final directory = Directory.systemTemp.createTempSync();
      Hive.init(directory.path);
      addTearDown(() async {
        await Hive.close();
        await directory.delete(recursive: true);
      });
      await tester.runAsync(() async {
        await PlayerHotkeyStore.load();
        await MiningPreferences.getSubtitleRegexFilters();
      });

      final player = Player(platformPlayer: _PausedPlayer());
      final chapterMarks = ValueNotifier<List<(String, int)>>([]);
      addTearDown(player.dispose);
      addTearDown(chapterMarks.dispose);
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            subtitleSettingsStateProvider.overrideWith(_Settings.new),
          ],
          child: MaterialApp(
            home: Scaffold(
              body: DesktopControllerWidget(
                videoController: _VideoController(player),
                topButtonBarWidget: const SizedBox(height: 48),
                primaryButtonBarWidget: const SizedBox(),
                bottomButtonBarWidget: const SizedBox(height: 48),
                tempDuration: (_) {},
                doubleSpeed: (_) {},
                defaultSkipIntroLength: 0,
                desktopFullScreenPlayer: (_) {},
                chapterMarks: chapterMarks,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final subtitle = find.text('Paused subtitle').last;
      final seekBar = find.byType(CustomSeekBar);
      final subtitlePosition = tester.getRect(subtitle);
      expect(subtitlePosition.bottom, lessThan(tester.getTopLeft(seekBar).dy));

      await tester.pump(const Duration(seconds: 3));
      await tester.pumpAndSettle();
      expect(seekBar, findsNothing);
      expect(tester.getRect(subtitle), subtitlePosition);

      final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
      await mouse.addPointer(location: const Offset(50, 50));
      await tester.pumpAndSettle();
      expect(seekBar, findsOneWidget);
      expect(tester.getRect(subtitle), subtitlePosition);
      await mouse.removePointer();
      await tester.pumpWidget(const SizedBox());
    },
  );
}

class _PausedPlayer extends PlatformPlayer {
  _PausedPlayer() : super(configuration: const PlayerConfiguration()) {
    state = const PlayerState(
      duration: Duration(minutes: 1),
      subtitle: ['Paused subtitle', ''],
    );
  }
}

class _VideoController implements VideoController {
  _VideoController(this.player);

  @override
  final Player player;

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

class _Settings extends SubtitleSettingsState {
  @override
  PlayerSubtitleSettings build() =>
      PlayerSubtitleSettings(fontSize: 45, position: 0);
}
