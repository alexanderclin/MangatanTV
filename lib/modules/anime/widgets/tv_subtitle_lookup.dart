import 'package:flutter/services.dart';
import 'package:mangayomi/modules/anime/widgets/tv_player_focusable.dart';
import 'package:mangayomi/modules/mining/widgets/dictionary_lookup_popup.dart';
import 'package:mangayomi/services/mining/dictionary_profile.dart';
import 'package:mangayomi/services/mining/mining_models.dart';
import 'package:material_ui/material_ui.dart';

/// A Flutter-only popup so the remote can move between words and the actions
/// on the results without handing focus to an embedded WebView.
class TvSubtitleLookup extends StatefulWidget {
  const TvSubtitleLookup({
    super.key,
    required this.text,
    required this.profile,
    required this.miningContext,
    required this.onHighlight,
  });

  final String text;
  final Future<DictionaryProfile> profile;
  final Future<MiningContext> miningContext;
  final void Function(int start, int end) onHighlight;

  @override
  State<TvSubtitleLookup> createState() => _TvSubtitleLookupState();
}

class _TvSubtitleLookupState extends State<TvSubtitleLookup> {
  final _cursor = FocusNode(debugLabel: 'Subtitle word cursor');
  final _firstAction = FocusNode(debugLabel: 'Dictionary audio');
  final _scroll = ScrollController();
  late final _lookupContext = Future.wait([
    widget.profile,
    widget.miningContext,
  ]);
  final _previous = <int>[];
  late int _start = _nextWordStart(0);
  int _matchedLength = 1;

  int _nextWordStart(int position) {
    final boundary = RegExp(r'[\s\p{P}\p{S}]', unicode: true);
    while (position < widget.text.length &&
        boundary.hasMatch(widget.text[position])) {
      position++;
    }
    return position;
  }

  int get _characterLength =>
      widget.text.substring(_start).characters.first.length;

  void _highlight() {
    final end = (_start + _matchedLength).clamp(0, widget.text.length);
    widget.onHighlight(_start, end);
  }

  @override
  void initState() {
    super.initState();
    if (_start == widget.text.length) _start = 0;
    _matchedLength = _characterLength;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _highlight();
    });
  }

  @override
  void dispose() {
    _cursor.dispose();
    _firstAction.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _move({required bool forward}) {
    if (forward) {
      final next = _nextWordStart(_start + _matchedLength);
      if (next >= widget.text.length) return;
      _previous.add(_start);
      _start = next;
    } else {
      if (_previous.isEmpty) return;
      _start = _previous.removeLast();
    }
    setState(() => _matchedLength = _characterLength);
    _highlight();
    if (_scroll.hasClients) _scroll.jumpTo(0);
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final key = event.logicalKey;
    if (key == LogicalKeyboardKey.escape) {
      if (event is KeyDownEvent) Navigator.pop(context, false);
      return KeyEventResult.handled;
    }
    if (!_cursor.hasPrimaryFocus) {
      if (_firstAction.hasPrimaryFocus && key == LogicalKeyboardKey.arrowLeft) {
        if (event is KeyDownEvent) _cursor.requestFocus();
        return KeyEventResult.handled;
      }
      return KeyEventResult.ignored;
    }
    if (event is! KeyDownEvent && event is! KeyRepeatEvent) {
      return KeyEventResult.ignored;
    }
    if (isTvPlayerSelectKey(key)) {
      if (event is KeyDownEvent) Navigator.pop(context, true);
      return KeyEventResult.handled;
    }
    if (key == LogicalKeyboardKey.arrowLeft ||
        key == LogicalKeyboardKey.arrowRight) {
      _move(forward: key == LogicalKeyboardKey.arrowRight);
      return KeyEventResult.handled;
    }
    if (key == LogicalKeyboardKey.arrowUp ||
        key == LogicalKeyboardKey.arrowDown) {
      final down = key == LogicalKeyboardKey.arrowDown;
      if (_scroll.hasClients &&
          (down ? _scroll.position.extentAfter > 0 : _scroll.offset > 0)) {
        final target = (_scroll.offset + (down ? 110 : -110)).clamp(
          0.0,
          _scroll.position.maxScrollExtent,
        );
        _scroll.jumpTo(target);
      } else if (down && _scroll.hasClients) {
        _scroll.jumpTo(0);
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted && _firstAction.context != null) {
            _firstAction.requestFocus();
          }
        });
      }
      return KeyEventResult.handled;
    }
    return KeyEventResult.ignored;
  }

  @override
  Widget build(BuildContext context) {
    final lookupStart = _start;
    return Shortcuts(
      shortcuts: const {
        SingleActivator(LogicalKeyboardKey.select): ActivateIntent(),
        SingleActivator(LogicalKeyboardKey.gameButtonA): ActivateIntent(),
      },
      child: Focus(
        onKeyEvent: _handleKey,
        child: Focus(
          focusNode: _cursor,
          autofocus: true,
          child: SafeArea(
            child: Align(
              alignment: Alignment.topRight,
              child: FractionallySizedBox(
                widthFactor: 0.46,
                heightFactor: 0.72,
                child: Card(
                  margin: const EdgeInsets.all(24),
                  child: Column(
                    children: [
                      const Padding(
                        padding: EdgeInsets.fromLTRB(12, 12, 12, 8),
                        child: Text(
                          '← → Word   ↑ ↓ Scroll / actions   OK Resume',
                        ),
                      ),
                      Expanded(
                        child: FutureBuilder(
                          future: _lookupContext,
                          builder: (context, snapshot) {
                            if (snapshot.hasError) {
                              return const Center(
                                child: Text('Could not load the dictionary'),
                              );
                            }
                            final data = snapshot.data;
                            if (data == null) {
                              return const Center(
                                child: CircularProgressIndicator(),
                              );
                            }
                            return DictionaryLookupResultsView(
                              key: ValueKey(lookupStart),
                              text: widget.text.substring(lookupStart),
                              profile: data.first as DictionaryProfile,
                              miningContext: data.last as MiningContext,
                              scrollController: _scroll,
                              firstAudioFocus: _firstAction,
                              onMatchChanged: (length) {
                                if (!mounted || lookupStart != _start) return;
                                _matchedLength = length;
                                _highlight();
                              },
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
