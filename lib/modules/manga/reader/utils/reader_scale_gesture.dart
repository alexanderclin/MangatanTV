import 'package:flutter/gestures.dart';
import 'package:flutter/widgets.dart';

/// Forwards a second touch across PageView's pointer blocker during a drag.
class ReaderPageController extends PageController {
  ReaderPageController({super.initialPage});

  ReaderScaleGestureRecognizer? _pinchCandidate;

  void forwardPinchPointer(PointerDownEvent event) {
    if (positions.length == 1 && position.isScrollingNotifier.value) {
      _pinchCandidate?._receiveForwardedTouch(event);
    }
  }
}

/// Lets a touch pinch start after the reader's scrollable has won the first
/// finger. Single-finger drags still use the scrollable's normal recognizer.
class ReaderScaleGestureRecognizer extends ScaleGestureRecognizer {
  ReaderScaleGestureRecognizer({
    super.debugOwner,
    super.supportedDevices,
    super.allowedButtonsFilter,
  });

  ScrollController? scrollController;
  BuildContext? pageContext;
  final Set<int> _touchPointers = {};
  final Set<int> _rejectedTouches = {};
  ScrollHoldController? _scrollHold;
  bool _tookOver = false;
  Matrix4? _latestTouchTransform;

  @override
  void addAllowedPointer(PointerDownEvent event) {
    if (event.kind == PointerDeviceKind.touch && scrollController != null) {
      _touchPointers.add(event.pointer);
      _latestTouchTransform = event.transform;
    }
    super.addAllowedPointer(event);
  }

  @override
  void rejectGesture(int pointer) {
    if (_touchPointers.contains(pointer)) {
      // Leave the pointer route installed until lift. The parent still owns
      // the drag, but a later second touch can use this finger's live position.
      _rejectedTouches.add(pointer);
      final controller = scrollController;
      if (controller is ReaderPageController) {
        controller._pinchCandidate ??= this;
      }
      return;
    }
    super.rejectGesture(pointer);
  }

  void _receiveForwardedTouch(PointerDownEvent event) {
    if (event.kind != PointerDeviceKind.touch ||
        _touchPointers.length != 1 ||
        _touchPointers.contains(event.pointer) ||
        _rejectedTouches.isEmpty) {
      return;
    }
    final box = pageContext?.findRenderObject();
    if (box is! RenderBox || !box.attached) return;
    final transform = Matrix4.tryInvert(box.getTransformTo(null));
    if (transform != null) addPointer(event.transformed(transform));
  }

  @override
  void handleEvent(PointerEvent event) {
    if (_rejectedTouches.isNotEmpty && _touchPointers.length > 1) {
      // A paged view can move between the two downs. Use the same local
      // coordinate frame for both fingers once they form a pinch.
      event = event.transformed(_latestTouchTransform);
    }
    super.handleEvent(event);
  }

  @override
  void resolve(GestureDisposition disposition) {
    if (disposition != GestureDisposition.accepted ||
        _rejectedTouches.isEmpty ||
        _tookOver) {
      super.resolve(disposition);
      return;
    }
    if (pointerCount < 2 || _touchPointers.length < 2) return;

    final rejectedPointer = _rejectedTouches.first;
    final tookOver = _pauseScrolling();
    super.resolve(disposition);
    if (tookOver) {
      // The parent may already own both arenas. Acceptance restarts the
      // scale baseline now that we have paused the drag, with no zoom jump.
      acceptGesture(rejectedPointer);
    }
  }

  @override
  void acceptGesture(int pointer) {
    if (_rejectedTouches.isNotEmpty && _touchPointers.length > 1) {
      _pauseScrolling();
    }
    final original = dragStartBehavior;
    if (_tookOver) dragStartBehavior = DragStartBehavior.start;
    try {
      super.acceptGesture(pointer);
    } finally {
      dragStartBehavior = original;
    }
  }

  bool _pauseScrolling() {
    final controller = scrollController;
    if (_tookOver || controller == null || controller.positions.length != 1) {
      return false;
    }
    final position = controller.position;
    if (!position.isScrollingNotifier.value) return false;
    _tookOver = true;
    _scrollHold = position.hold(() => _scrollHold = null);
    return true;
  }

  @override
  void stopTrackingPointer(int pointer) {
    _touchPointers.remove(pointer);
    _rejectedTouches.remove(pointer);
    super.stopTrackingPointer(pointer);
    if (_touchPointers.isEmpty) _releaseScroll();
  }

  void _releaseScroll() {
    final controller = scrollController;
    if (controller is ReaderPageController &&
        identical(controller._pinchCandidate, this)) {
      controller._pinchCandidate = null;
    }
    _scrollHold?.cancel();
    _scrollHold = null;
    _tookOver = false;
  }

  @override
  void dispose() {
    _releaseScroll();
    _touchPointers.clear();
    _rejectedTouches.clear();
    super.dispose();
  }
}
