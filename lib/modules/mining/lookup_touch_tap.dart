import 'package:flutter/gestures.dart';

/// Tracks whether a touch stayed within Flutter's tap slop for its whole
/// lifetime. Once a second finger joins, neither lift counts as a tap.
class LookupTouchTap {
  final Set<int> _pointers = {};
  Offset? _origin;

  void track(PointerEvent event) {
    if (event.kind != PointerDeviceKind.touch) return;
    if (event is PointerDownEvent) {
      _pointers.add(event.pointer);
      _origin = _pointers.length == 1 ? event.position : null;
    } else if (event is PointerMoveEvent && _pointers.contains(event.pointer)) {
      if (!_isWithinSlop(event.position)) _origin = null;
    } else if (event is PointerUpEvent || event is PointerCancelEvent) {
      if (_pointers.remove(event.pointer)) _origin = null;
    }
  }

  /// Call before passing the lift to [track]. Mouse and stylus keep their
  /// existing button behavior.
  bool allowsLift(PointerUpEvent event) =>
      event.kind != PointerDeviceKind.touch ||
      (_pointers.contains(event.pointer) && _isWithinSlop(event.position));

  bool _isWithinSlop(Offset position) {
    final origin = _origin;
    return origin != null &&
        (position - origin).distanceSquared <= kTouchSlop * kTouchSlop;
  }
}
