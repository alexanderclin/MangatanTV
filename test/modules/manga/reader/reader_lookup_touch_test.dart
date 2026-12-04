import 'package:flutter/gestures.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/modules/manga/reader/widgets/reader_gesture_handler.dart';
import 'package:mangayomi/modules/mining/lookup_touch_tap.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  test('a drag back to the starting point cannot open or dismiss lookup', () {
    final tap = LookupTouchTap();
    const start = Offset(100, 100);
    tap.track(const PointerDownEvent(pointer: 1, position: start));
    tap.track(const PointerMoveEvent(pointer: 1, position: Offset(100, 130)));
    tap.track(const PointerMoveEvent(pointer: 1, position: start));
    const lift = PointerUpEvent(pointer: 1, position: start);
    expect(tap.allowsLift(lift), isFalse);
    tap.track(lift);

    tap.track(const PointerDownEvent(pointer: 2, position: start));
    expect(
      tap.allowsLift(
        const PointerUpEvent(pointer: 2, position: Offset(104, 105)),
      ),
      isTrue,
    );
  });

  test(
    'pinch suppresses both lifts, including the finger that stayed still',
    () {
      final tap = LookupTouchTap();
      const first = Offset(100, 100);
      const second = Offset(150, 100);
      tap.track(const PointerDownEvent(pointer: 1, position: first));
      tap.track(const PointerDownEvent(pointer: 2, position: second));
      tap.track(const PointerMoveEvent(pointer: 2, position: Offset(180, 100)));
      const stillLift = PointerUpEvent(pointer: 1, position: first);
      expect(tap.allowsLift(stillLift), isFalse);
      tap.track(stillLift);
      expect(
        tap.allowsLift(
          const PointerUpEvent(pointer: 2, position: Offset(180, 100)),
        ),
        isFalse,
      );
      tap.track(const PointerCancelEvent(pointer: 2));
      tap.track(const PointerDownEvent(pointer: 3, position: second));
      expect(
        tap.allowsLift(const PointerUpEvent(pointer: 3, position: second)),
        isTrue,
      );
    },
  );

  test('mouse lifts still follow the desktop button path', () {
    final tap = LookupTouchTap();
    expect(
      tap.allowsLift(const PointerUpEvent(kind: PointerDeviceKind.mouse)),
      isTrue,
    );
  });

  testWidgets('touches split across navigation zones do not turn a page', (
    tester,
  ) async {
    var turns = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: ReaderGestureHandler(
          usePageTapZones: true,
          navigationLayout: 4,
          isRTL: false,
          hasImageError: false,
          isContinuousMode: false,
          onToggleUI: () {},
          onPreviousPage: () => turns++,
          onNextPage: () => turns++,
        ),
      ),
    );

    const left = Offset(100, 300);
    const right = Offset(600, 300);
    final first = await tester.startGesture(left);
    final second = await tester.startGesture(right);
    await second.moveBy(const Offset(0, 30));
    await first.up();
    await second.up();
    expect(turns, 0);

    await tester.tapAt(left);
    expect(turns, 1);
  });
}
