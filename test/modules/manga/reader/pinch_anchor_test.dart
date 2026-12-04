import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/modules/manga/reader/utils/pinch_anchor.dart';

void main() {
  test('two-finger translation follows the focal point at constant scale', () {
    expect(
      pinchAnchoredTranslation(
        startFocalPoint: const Offset(100, 80),
        currentFocalPoint: const Offset(60, 110),
        startTranslation: const Offset(10, 20),
        scaleRatio: 1,
      ),
      const Offset(-30, 50),
    );
  });

  test('a fixed focal point stays anchored while pinching', () {
    expect(
      pinchAnchoredTranslation(
        startFocalPoint: const Offset(100, 80),
        currentFocalPoint: const Offset(100, 80),
        startTranslation: const Offset(10, 20),
        scaleRatio: 1.5,
      ),
      const Offset(-35, -10),
    );
  });

  test('pinching and moving both affect translation', () {
    expect(
      pinchAnchoredTranslation(
        startFocalPoint: const Offset(100, 80),
        currentFocalPoint: const Offset(60, 110),
        startTranslation: const Offset(10, 20),
        scaleRatio: 1.5,
      ),
      const Offset(-75, 20),
    );
  });
}
