import 'package:flutter/gestures.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/modules/manga/reader/image_view_webtoon.dart';
import 'package:mangayomi/modules/manga/reader/utils/reader_scale_gesture.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  for (final paged in [false, true]) {
    group(paged ? 'paged reader' : 'webtoon reader', () {
      final alongScroll = paged ? const Offset(-1, 0) : const Offset(0, -1);
      final acrossScroll = paged ? const Offset(0, 1) : const Offset(1, 0);

      Future<ScrollController> mountReader(
        WidgetTester tester,
        List<ScaleUpdateDetails> updates,
      ) async {
        final controller = paged ? ReaderPageController() : ScrollController();
        addTearDown(controller.dispose);

        void configure(ReaderScaleGestureRecognizer recognizer) {
          if (paged) recognizer.dragStartBehavior = DragStartBehavior.start;
          recognizer
            ..scrollController = controller
            ..onStart = (_) {}
            ..onUpdate = updates.add
            ..onEnd = (_) {};
        }

        Widget recognize(Widget child, {BuildContext? pageContext}) {
          return RawGestureDetector(
            behavior: HitTestBehavior.opaque,
            gestures: {
              if (paged)
                ReaderScaleGestureRecognizer:
                    GestureRecognizerFactoryWithHandlers<
                      ReaderScaleGestureRecognizer
                    >(ReaderScaleGestureRecognizer.new, (recognizer) {
                      recognizer.pageContext = pageContext;
                      configure(recognizer);
                    })
              else
                WebtoonScaleGestureRecognizer:
                    GestureRecognizerFactoryWithHandlers<
                      WebtoonScaleGestureRecognizer
                    >(WebtoonScaleGestureRecognizer.new, configure),
            },
            child: child,
          );
        }

        await tester.pumpWidget(
          MaterialApp(
            home: paged
                ? Listener(
                    onPointerDown: (controller as ReaderPageController)
                        .forwardPinchPointer,
                    child: PageView.builder(
                      controller: controller,
                      itemCount: 5,
                      itemBuilder: (_, _) => LayoutBuilder(
                        builder: (context, _) => recognize(
                          const SizedBox.expand(),
                          pageContext: context,
                        ),
                      ),
                    ),
                  )
                : recognize(
                    ListView.builder(
                      controller: controller,
                      itemExtent: 250,
                      itemCount: 20,
                      itemBuilder: (_, _) => const SizedBox.expand(),
                    ),
                  ),
          ),
        );
        return controller;
      }

      testWidgets('a second finger takes over an active native drag', (
        tester,
      ) async {
        final updates = <ScaleUpdateDetails>[];
        final controller = await mountReader(tester, updates);

        const start = Offset(350, 250);
        final first = await tester.startGesture(start);
        await first.moveBy(alongScroll * 28);
        await first.moveBy(alongScroll * 32);
        await tester.pump();
        expect(controller.offset, greaterThan(0));
        expect(updates, isEmpty);

        final second = await tester.startGesture(
          start + alongScroll * 60 + acrossScroll * 100,
        );
        await second.moveBy(acrossScroll * 48);
        await second.moveBy(acrossScroll * 24);
        await tester.pump();
        expect(
          updates.any((event) => event.pointerCount == 2 && event.scale > 1),
          isTrue,
        );
        final before = updates.last;
        final heldOffset = controller.offset;

        await first.moveBy(alongScroll * 20);
        await second.moveBy(alongScroll * 20);
        await tester.pump();
        expect(controller.offset, closeTo(heldOffset, 0.01));
        expect(updates.last.scale, closeTo(before.scale, 0.001));
        expect(
          updates.last.localFocalPoint,
          before.localFocalPoint + alongScroll * 20,
        );

        await second.cancel();
        await first.up();
        await tester.pumpAndSettle();

        // The old drag was canceled, but the next touch sequence scrolls.
        final settled = controller.offset;
        final next = await tester.startGesture(start);
        await next.moveBy(alongScroll * 36);
        await next.moveBy(alongScroll * 32);
        expect(controller.offset, greaterThan(settled));
        await next.up();
        await tester.pumpAndSettle();
      });

      testWidgets('two fingers landing together still zoom', (tester) async {
        final updates = <ScaleUpdateDetails>[];
        final controller = await mountReader(tester, updates);
        const start = Offset(350, 250);
        final first = await tester.startGesture(start);
        final second = await tester.startGesture(start + acrossScroll * 100);
        await second.moveBy(acrossScroll * 48);
        await second.moveBy(acrossScroll * 24);
        await tester.pump();

        expect(
          updates.any((event) => event.pointerCount == 2 && event.scale > 1),
          isTrue,
        );
        expect(controller.offset, 0);
        await first.up();
        await second.up();
        await tester.pumpAndSettle();
      });
    });
  }
}
