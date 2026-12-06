import 'dart:async';

import 'package:flutter/gestures.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mangayomi/modules/mining/lookup_touch_tap.dart';
import 'package:mangayomi/modules/mining/reader_lookup_trigger.dart';
import 'package:mangayomi/modules/mining/widgets/reader_ocr_overlay.dart';
import 'package:mangayomi/utils/extensions/build_context_extensions.dart';
import 'package:mangayomi/utils/platform_utils.dart';

/// Navigation layout variants matching Mihon.
///
///  0 = Default  – current three-column + top/bottom zones
///  1 = L-shaped – top-left = prev, bottom-right = next, rest = UI
///  2 = Kindle   – top = UI, bottom split left = prev / right = next
///  3 = Edge     – thin side strips for prev/next, rest = UI
///  4 = Right & Left – simple two-zone left = prev / right = next
///  5 = Disabled – full screen = toggle UI
///
/// For horizontal reading (LTR), the default layout is:
/// ```
/// ┌─────────────────────────┐
/// │     TOP (prev page)     │
/// ├───────┬───────┬─────────┤
/// │ LEFT  │CENTER │  RIGHT  │
/// │(prev) │ (UI)  │ (next)  │
/// ├───────┴───────┴─────────┤
/// │   BOTTOM (next page)    │
/// └─────────────────────────┘
/// ```
///
/// For RTL mode, LEFT and RIGHT actions are reversed.
class ReaderGestureHandler extends StatelessWidget {
  /// Whether tap zones are enabled for navigation
  final bool usePageTapZones;

  /// Whether the reader is in RTL mode
  final bool isRTL;

  /// Whether there's an image loading error
  final bool hasImageError;

  /// Whether the reader is in continuous scroll mode
  final bool isContinuousMode;

  /// Navigation layout index (0-5), see class docs.
  final int navigationLayout;

  /// Tapping zone inversion mode (0 = None, 1 = Horizontal, 2 = Vertical, 3 = Both)
  final int tappingInversion;

  /// Callback when UI should be toggled
  final VoidCallback onToggleUI;

  /// Callback to go to previous page
  final VoidCallback onPreviousPage;

  /// Callback to go to next page
  final VoidCallback onNextPage;

  /// Callback for double-tap to zoom (with position)
  final void Function(Offset position)? onDoubleTapDown;

  /// Callback for double-tap gesture complete
  final VoidCallback? onDoubleTap;

  /// Callback for secondary tap (right-click on desktop)
  final void Function(Offset position)? onSecondaryTapDown;

  /// Callback for secondary tap complete
  final VoidCallback? onSecondaryTap;

  const ReaderGestureHandler({
    super.key,
    required this.usePageTapZones,
    required this.isRTL,
    required this.hasImageError,
    required this.isContinuousMode,
    required this.onToggleUI,
    required this.onPreviousPage,
    required this.onNextPage,
    this.navigationLayout = 0,
    this.tappingInversion = 0,
    this.onDoubleTapDown,
    this.onDoubleTap,
    this.onSecondaryTapDown,
    this.onSecondaryTap,
  });

  @override
  Widget build(BuildContext context) {
    // Two fingers tapped together turn the OCR boxes on and off; hovering
    // over them, or moving with the middle button held, looks words up.
    return _TwoFingerOcrToggle(
      child: RawGestureDetector(
        behavior: HitTestBehavior.translucent,
        gestures: {
          _MiddleLookupClaim:
              GestureRecognizerFactoryWithHandlers<_MiddleLookupClaim>(
                _MiddleLookupClaim.new,
                (_) {},
              ),
        },
        child: Listener(
          onPointerMove: (event) {
            ReaderOcrState.handleMiddleLookupMove(event.position);
          },
          child: MouseRegion(
            opaque: false,
            onHover: (event) {
              unawaited(ReaderOcrState.handleHover(event.position));
            },
            onExit: (_) => ReaderOcrState.handleHoverExit(),
            child: _buildZones(context),
          ),
        ),
      ),
    );
  }

  Widget _buildZones(BuildContext context) {
    if (hasImageError && !isContinuousMode) {
      // When the visible page has an error:
      // - The center box (25% to 65% height, 20% to 80% width) is left empty
      //   so hit-tests fall straight through to the Retry button.
      // - Top & bottom center zones trigger onToggleUI (to show/hide menus).
      // - Left & right strips allow page navigation.
      final topHeight = context.height(0.25);
      final bottomHeight = context.height(0.35);
      final sideWidth = context.width(0.20);
      final prevAction = _shouldInvertHorizontal ? _next() : _prev();
      final nextAction = _shouldInvertHorizontal ? _prev() : _next();

      return Stack(
        children: [
          // Top zone: left/right turn pages, center toggles UI
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            height: topHeight,
            child: Row(
              children: [
                SizedBox(width: sideWidth, child: _zone(prevAction)),
                Expanded(child: _uiZone()),
                SizedBox(width: sideWidth, child: _zone(nextAction)),
              ],
            ),
          ),
          // Bottom zone: left/right turn pages, center toggles UI
          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            height: bottomHeight,
            child: Row(
              children: [
                SizedBox(width: sideWidth, child: _zone(prevAction)),
                Expanded(child: _uiZone()),
                SizedBox(width: sideWidth, child: _zone(nextAction)),
              ],
            ),
          ),
          // Left middle strip (between top and bottom)
          Positioned(
            top: topHeight,
            bottom: bottomHeight,
            left: 0,
            width: sideWidth,
            child: _zone(prevAction),
          ),
          // Right middle strip (between top and bottom)
          Positioned(
            top: topHeight,
            bottom: bottomHeight,
            right: 0,
            width: sideWidth,
            child: _zone(nextAction),
          ),
        ],
      );
    }

    return switch (navigationLayout) {
      1 => _buildLShaped(context),
      2 => _buildKindle(context),
      3 => _buildEdge(context),
      4 => _buildRightAndLeft(context),
      5 => _buildDisabled(context),
      _ => _buildDefault(context),
    };
  }

  // ── helpers ──

  bool get _shouldInvertHorizontal =>
      tappingInversion == 1 || tappingInversion == 3;
  bool get _shouldInvertVertical =>
      tappingInversion == 2 || tappingInversion == 3;

  VoidCallback _prev() => isRTL ? onNextPage : onPreviousPage;
  VoidCallback _next() => isRTL ? onPreviousPage : onNextPage;

  _ZoneGestureDetector _zone(VoidCallback onTap) => _ZoneGestureDetector(
    onTap: usePageTapZones ? onTap : onToggleUI,
    onDoubleTapDown: isContinuousMode ? onDoubleTapDown : null,
    onDoubleTap: isContinuousMode ? onDoubleTap : null,
    onSecondaryTapDown: isContinuousMode ? onSecondaryTapDown : null,
    onSecondaryTap: isContinuousMode ? onSecondaryTap : null,
  );

  _ZoneGestureDetector _uiZone() => _ZoneGestureDetector(
    onTap: onToggleUI,
    onDoubleTapDown: isContinuousMode ? onDoubleTapDown : null,
    onDoubleTap: isContinuousMode ? onDoubleTap : null,
    onSecondaryTapDown: isContinuousMode ? onSecondaryTapDown : null,
    onSecondaryTap: isContinuousMode ? onSecondaryTap : null,
  );

  // ── Layout 0: Default (original 3-col + top/bottom) ──

  Widget _buildDefault(BuildContext context) {
    return Stack(
      children: [
        _buildDefaultHorizontalZones(context),
        _buildDefaultVerticalZones(context),
      ],
    );
  }

  Widget _buildDefaultHorizontalZones(BuildContext context) {
    final leftAction = _shouldInvertHorizontal ? _next() : _prev();
    final rightAction = _shouldInvertHorizontal ? _prev() : _next();
    return Row(
      children: [
        Expanded(flex: 2, child: _zone(leftAction)),
        Expanded(flex: 2, child: _uiZone()),
        Expanded(flex: 2, child: _zone(rightAction)),
      ],
    );
  }

  Widget _buildDefaultVerticalZones(BuildContext context) {
    final topAction = _shouldInvertVertical ? onNextPage : onPreviousPage;
    final bottomAction = _shouldInvertVertical ? onPreviousPage : onNextPage;
    return Column(
      children: [
        Expanded(flex: 2, child: _zone(topAction)),
        const Expanded(flex: 5, child: SizedBox.shrink()),
        Expanded(flex: 2, child: _zone(bottomAction)),
      ],
    );
  }

  // ── Layout 1: L-shaped ──
  // ┌───────┬───────────────┐
  // │ PREV  │               │
  // ├───────┘               │
  // │          UI           │
  // │               ┌───────┤
  // │               │ NEXT  │
  // └───────────────┴───────┘

  Widget _buildLShaped(BuildContext context) {
    final action1 = (_shouldInvertHorizontal ^ _shouldInvertVertical)
        ? _next()
        : _prev();
    final action2 = (_shouldInvertHorizontal ^ _shouldInvertVertical)
        ? _prev()
        : _next();
    return Column(
      children: [
        Expanded(
          flex: 1,
          child: Row(
            children: [
              Expanded(flex: 1, child: _zone(action1)),
              Expanded(flex: 2, child: _uiZone()),
            ],
          ),
        ),
        Expanded(flex: 2, child: _uiZone()),
        Expanded(
          flex: 1,
          child: Row(
            children: [
              Expanded(flex: 2, child: _uiZone()),
              Expanded(flex: 1, child: _zone(action2)),
            ],
          ),
        ),
      ],
    );
  }

  // ── Layout 2: Kindle ──
  // ┌───────────────────────┐
  // │       UI (toggle)     │
  // ├───────────┬───────────┤
  // │   PREV    │   NEXT    │
  // └───────────┴───────────┘

  Widget _buildKindle(BuildContext context) {
    final leftAction = _shouldInvertHorizontal ? _next() : _prev();
    final rightAction = _shouldInvertHorizontal ? _prev() : _next();
    return Column(
      children: [
        Expanded(flex: 1, child: _uiZone()),
        Expanded(
          flex: 3,
          child: Row(
            children: [
              Expanded(child: _zone(leftAction)),
              Expanded(child: _zone(rightAction)),
            ],
          ),
        ),
      ],
    );
  }

  // ── Layout 3: Edge ──
  // ┌──┬──────────────┬──┐
  // │P │              │N │
  // │R │     UI       │E │
  // │E │   (toggle)   │X │
  // │V │              │T │
  // └──┴──────────────┴──┘

  Widget _buildEdge(BuildContext context) {
    final leftAction = _shouldInvertHorizontal ? _next() : _prev();
    final rightAction = _shouldInvertHorizontal ? _prev() : _next();
    return Row(
      children: [
        Expanded(flex: 1, child: _zone(leftAction)),
        Expanded(flex: 5, child: _uiZone()),
        Expanded(flex: 1, child: _zone(rightAction)),
      ],
    );
  }

  // ── Layout 4: Right and Left ──
  // ┌───────────┬───────────┐
  // │           │           │
  // │   PREV    │   NEXT    │
  // │           │           │
  // └───────────┴───────────┘

  Widget _buildRightAndLeft(BuildContext context) {
    final leftAction = _shouldInvertHorizontal ? _next() : _prev();
    final rightAction = _shouldInvertHorizontal ? _prev() : _next();
    return Row(
      children: [
        Expanded(child: _zone(leftAction)),
        Expanded(child: _zone(rightAction)),
      ],
    );
  }

  // ── Layout 5: Disabled ──

  Widget _buildDisabled(BuildContext context) {
    return SizedBox.expand(child: _uiZone());
  }
}

/// Takes a middle-button press while it looks words up, so the page under
/// it does not also drag along: the image views' pan and zoom gestures
/// accept any button.
class _MiddleLookupClaim extends OneSequenceGestureRecognizer {
  _MiddleLookupClaim()
    : super(allowedButtonsFilter: (buttons) => buttons == kMiddleMouseButton);

  @override
  void addAllowedPointer(PointerDownEvent event) {
    if (!ReaderOcrState.middleLookupAvailable) return;
    super.addAllowedPointer(event);
    resolvePointer(event.pointer, GestureDisposition.accepted);
  }

  @override
  void handleEvent(PointerEvent event) {
    if (event is PointerUpEvent || event is PointerCancelEvent) {
      stopTrackingPointer(event.pointer);
    }
  }

  @override
  void didStopTrackingLastPointer(int pointer) {}

  @override
  String get debugDescription => 'middle-button lookup';
}

class _TwoFingerOcrToggle extends StatefulWidget {
  const _TwoFingerOcrToggle({required this.child});

  final Widget child;

  @override
  State<_TwoFingerOcrToggle> createState() => _TwoFingerOcrToggleState();
}

class _TwoFingerOcrToggleState extends State<_TwoFingerOcrToggle> {
  final _lookupTap = LookupTouchTap();
  final Set<int> _pointers = {};
  final Map<int, Offset> _starts = {};
  DateTime? _startedAt;
  bool _candidate = false;

  void _down(PointerDownEvent event) {
    _lookupTap.track(event);
    if (isDesktop) return;
    _pointers.add(event.pointer);
    _starts[event.pointer] = event.position;
    if (_pointers.length == 2) {
      _candidate = true;
      _startedAt = DateTime.now();
    } else if (_pointers.length > 2) {
      _candidate = false;
    }
  }

  void _move(PointerMoveEvent event) {
    _lookupTap.track(event);
    final start = _starts[event.pointer];
    if (_candidate && start != null && (event.position - start).distance > 24) {
      _candidate = false;
    }
  }

  void _up(PointerUpEvent event) {
    _lookupTap.track(event);
    final shouldToggle =
        _candidate &&
        _pointers.length == 2 &&
        _startedAt != null &&
        DateTime.now().difference(_startedAt!) <=
            const Duration(milliseconds: 350);
    _pointers.remove(event.pointer);
    _starts.remove(event.pointer);
    if (shouldToggle) {
      _candidate = false;
      unawaited(ReaderOcrState.toggle());
    }
    if (_pointers.isEmpty) _reset();
  }

  void _cancel(PointerCancelEvent event) {
    _lookupTap.track(event);
    _pointers.remove(event.pointer);
    _starts.remove(event.pointer);
    _candidate = false;
    if (_pointers.isEmpty) _reset();
  }

  void _reset() {
    _candidate = false;
    _startedAt = null;
  }

  @override
  Widget build(BuildContext context) => Listener(
    behavior: HitTestBehavior.translucent,
    onPointerDown: _down,
    onPointerMove: _move,
    onPointerUp: _up,
    onPointerCancel: _cancel,
    child: widget.child,
  );
}

/// Individual gesture detector for a zone.
class _ZoneGestureDetector extends StatefulWidget {
  final VoidCallback onTap;
  final void Function(Offset position)? onDoubleTapDown;
  final VoidCallback? onDoubleTap;
  final void Function(Offset position)? onSecondaryTapDown;
  final VoidCallback? onSecondaryTap;

  const _ZoneGestureDetector({
    required this.onTap,
    this.onDoubleTapDown,
    this.onDoubleTap,
    this.onSecondaryTapDown,
    this.onSecondaryTap,
  });

  @override
  State<_ZoneGestureDetector> createState() => _ZoneGestureDetectorState();
}

class _ZoneGestureDetectorState extends State<_ZoneGestureDetector> {
  bool _suppressTap = false;
  final _presses =
      <
        int,
        ({
          bool primary,
          bool dismissPopup,
          bool middleHover,
          bool? popupWasVisible,
        })
      >{};

  @override
  Widget build(BuildContext context) {
    final lookupTap = context
        .findAncestorStateOfType<_TwoFingerOcrToggleState>()!
        ._lookupTap;
    return GestureDetector(
      behavior: HitTestBehavior.translucent,
      onTapUp: (_) {
        final suppress = _suppressTap;
        _suppressTap = false;
        if (!suppress) widget.onTap();
      },
      onTapCancel: () => _suppressTap = false,
      onDoubleTapDown: widget.onDoubleTapDown != null
          ? (details) => widget.onDoubleTapDown!(details.globalPosition)
          : null,
      onDoubleTap: widget.onDoubleTap,
      onSecondaryTapDown: widget.onSecondaryTapDown != null
          ? (details) => widget.onSecondaryTapDown!(details.globalPosition)
          : null,
      onSecondaryTap: widget.onSecondaryTap,
      child: Listener(
        behavior: HitTestBehavior.translucent,
        onPointerDown: (event) {
          final primary = event.buttons == kPrimaryButton;
          final desktopMouse =
              isDesktop && event.kind == PointerDeviceKind.mouse;
          final middleHover = ReaderOcrState.handleMiddleLookupStart(
            event.position,
            event.buttons,
          );
          final lookup =
              ReaderOcrState.jitenEnabled || ReaderOcrState.lookupOnHover.value
              ? primary
              : readerLookupTriggerMatchesPointer(
                  ReaderLookupTriggerState.trigger.value,
                  event.buttons,
                  additionalLeftClick:
                      desktopMouse &&
                      ReaderLookupTriggerState.additionalLeftClick.value,
                );
          _presses[event.pointer] = (
            primary: primary,
            dismissPopup: desktopMouse && primary,
            middleHover: middleHover,
            popupWasVisible: lookup && !middleHover
                ? ReaderOcrState.handlePointerDown(event.position)
                : null,
          );
        },
        onPointerUp: (event) {
          final press = _presses.remove(event.pointer);
          if (press == null) return;
          if (press.middleHover) {
            ReaderOcrState.handleMiddleLookupEnd();
            return;
          }
          // This child receives the lift before the ancestor releases it
          // from the tracker. A drag or pinch must never act like a tap.
          if (!lookupTap.allowsLift(event)) {
            _suppressTap = press.primary;
            return;
          }
          final popupWasVisible = press.popupWasVisible;
          final handled = popupWasVisible != null
              ? ReaderOcrState.handlePointerUp(
                  event.position,
                  popupWasVisibleOnPointerDown: popupWasVisible,
                )
              : press.dismissPopup && ReaderOcrState.dismissActiveLookup();
          _suppressTap = press.primary && handled;
        },
        onPointerCancel: (event) {
          if (_presses.remove(event.pointer)?.middleHover ?? false) {
            ReaderOcrState.handleMiddleLookupEnd();
          }
        },
        child: const SizedBox.expand(),
      ),
    );
  }
}
