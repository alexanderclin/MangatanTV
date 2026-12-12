import 'dart:async';
import 'dart:ui' as ui;

import 'package:mangayomi/services/mining/jiten_reader_service.dart';
import 'package:mangayomi/services/mining/renshuu_coloring.dart';
import 'package:material_ui/material_ui.dart';

const jitenNewColor = Color(0xffa566ef);
const jitenDueColor = Color(0xffff4500);
const jitenYoungColor = Color(0xffd08700);
const jitenIPlusOneColor = Color(0xff359eff);

/// Keeps parsed word ranges coupled to the text currently on screen.
class JitenWordColoring extends StatefulWidget {
  const JitenWordColoring({
    super.key,
    required this.surface,
    required this.text,
    required this.builder,
  });

  final JitenSurface surface;
  final String text;
  final Widget Function(List<JitenWord> words, bool iPlusOne) builder;

  @override
  State<JitenWordColoring> createState() => _JitenWordColoringState();
}

class _JitenWordColoringState extends State<JitenWordColoring> {
  final _settings = JitenReaderSettings.instance;
  final _renshuu = RenshuuColoring.instance;
  Future<List<List<JitenWord>>>? _words;

  @override
  void initState() {
    super.initState();
    _settings.addListener(_refresh);
    _settings.vocabularyRevision.addListener(_refresh);
    _renshuu.addListener(_refresh);
    unawaited(_settings.initialize());
    unawaited(_renshuu.initialize());
    _parse();
  }

  @override
  void didUpdateWidget(covariant JitenWordColoring oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.text != widget.text || oldWidget.surface != widget.surface) {
      _parse();
    }
  }

  void _parse() {
    if (_renshuu.enabledFor(widget.surface) && hasJitenText(widget.text)) {
      _words = _renshuu.ranges(widget.text).then((words) => [words]);
      return;
    }
    _words = _settings.enabledFor(widget.surface) && hasJitenText(widget.text)
        ? _settings.parse(widget.surface, [widget.text])
        : null;
  }

  void _refresh() {
    if (mounted) setState(_parse);
  }

  @override
  void dispose() {
    _settings.removeListener(_refresh);
    _settings.vocabularyRevision.removeListener(_refresh);
    _renshuu.removeListener(_refresh);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final words = _words;
    if (words == null) return widget.builder(const [], false);
    return FutureBuilder(
      key: ObjectKey(words),
      future: words,
      builder: (_, snapshot) => widget.builder(
        snapshot.data?.firstOrNull ?? const [],
        _settings.enabledFor(widget.surface) && _settings.highlightIPlusOne,
      ),
    );
  }
}

TextSpan jitenTextSpan(
  String text,
  TextStyle style,
  List<JitenWord> words,
  bool iPlusOne,
) {
  if (words.isEmpty) return TextSpan(text: text, style: style);
  final children = <TextSpan>[];
  final oneUnknown = iPlusOne && words.where((word) => word.isNew).length == 1;
  var offset = 0;
  for (final word in words) {
    if (word.start < offset ||
        word.end <= word.start ||
        word.end > text.length) {
      continue;
    }
    if (word.start > offset) {
      children.add(TextSpan(text: text.substring(offset, word.start)));
    }
    children.add(
      TextSpan(
        text: text.substring(word.start, word.end),
        style: TextStyle(
          color: word.isDue
              ? jitenDueColor
              : word.isNew
              ? jitenNewColor
              : null,
          decoration: word.isYoung ? TextDecoration.underline : null,
          decorationColor: word.isYoung ? jitenYoungColor : null,
          backgroundColor: word.isNew && oneUnknown
              ? jitenIPlusOneColor.withValues(alpha: 0.3)
              : null,
        ),
      ),
    );
    offset = word.end;
  }
  if (offset < text.length) {
    children.add(TextSpan(text: text.substring(offset)));
  }
  return TextSpan(style: style, children: children);
}

void paintJitenOcrMarks(
  Canvas canvas, {
  required Rect rect,
  required List<double> edges,
  required int textStart,
  required bool vertical,
  required List<JitenWord> words,
  required bool iPlusOne,
}) {
  if (words.isEmpty) return;
  final oneUnknown = iPlusOne && words.where((word) => word.isNew).length == 1;
  final textLength = edges.length - 1;
  for (final word in words) {
    final color = word.isDue
        ? jitenDueColor
        : word.isNew
        ? jitenNewColor
        : word.isYoung
        ? jitenYoungColor
        : null;
    if (color == null) continue;
    final start = (word.start - textStart).clamp(0, textLength);
    final end = (word.end - textStart).clamp(start, textLength);
    if (end <= start) continue;
    final from = edges[start];
    final to = edges[end];
    final mark = vertical
        ? Rect.fromLTWH(
            rect.left,
            rect.top + from * rect.height,
            2,
            (to - from) * rect.height,
          )
        : Rect.fromLTWH(
            rect.left + from * rect.width,
            rect.bottom - 2,
            (to - from) * rect.width,
            2,
          );
    if (oneUnknown && word.isNew) {
      canvas.drawRect(
        mark,
        Paint()
          ..color = jitenIPlusOneColor.withValues(alpha: 0.85)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.2
          ..maskFilter = const ui.MaskFilter.blur(ui.BlurStyle.normal, 0.65),
      );
    }
    canvas.drawRect(mark, Paint()..color = color);
  }
}
