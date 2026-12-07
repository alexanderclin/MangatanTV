import 'package:flutter/rendering.dart' show RenderParagraph;
import 'package:flutter/services.dart';
import 'package:mangayomi/services/mining/jiten_reader_service.dart';
import 'package:material_ui/material_ui.dart';

typedef JitenSelection = ({int start, int end});
typedef JitenAdjustedLookup = ({
  JitenSelection selection,
  JitenDictionaryEntry entry,
});

class JitenAdjustLookup extends StatefulWidget {
  const JitenAdjustLookup({
    super.key,
    required this.text,
    required this.initialSelection,
    required this.surface,
  });

  final String text;
  final JitenSelection initialSelection;
  final JitenSurface surface;

  @override
  State<JitenAdjustLookup> createState() => _JitenAdjustLookupState();
}

class _JitenAdjustLookupState extends State<JitenAdjustLookup> {
  final _preview = GlobalKey();
  final _firstResult = FocusNode();
  late final _boundaries = _characterBoundaries(widget.text);
  late int _start = _characterAt(widget.initialSelection.start);
  late int _end = _boundaries
      .indexWhere((offset) => offset >= widget.initialSelection.end)
      .clamp(_start + 1, _boundaries.length - 1);
  int? _dragAnchor;
  int _revision = 0;
  bool _loading = false;
  String? _message;
  List<JitenDictionaryEntry> _entries = const [];

  JitenSelection get _selection =>
      (start: _boundaries[_start], end: _boundaries[_end]);

  static List<int> _characterBoundaries(String text) {
    var offset = 0;
    return [
      0,
      for (final character in text.characters) offset += character.length,
    ];
  }

  int _characterAt(int offset) => _boundaries
      .lastIndexWhere((boundary) => boundary <= offset)
      .clamp(0, _boundaries.length - 2);

  int _position(Offset globalPosition) {
    final paragraph =
        _preview.currentContext!.findRenderObject()! as RenderParagraph;
    return paragraph
        .getPositionForOffset(paragraph.globalToLocal(globalPosition))
        .offset;
  }

  @override
  void dispose() {
    _firstResult.dispose();
    super.dispose();
  }

  void _select(int start, int end) {
    if (start == _start && end == _end) return;
    setState(() {
      _start = start;
      _end = end;
      _entries = const [];
      _message = null;
      _loading = false;
      _revision++;
    });
  }

  Future<void> _search() async {
    final selection = _selection;
    final selected = widget.text
        .substring(selection.start, selection.end)
        .trim();
    if (selected.isEmpty || selected.length > 200) {
      setState(() => _message = 'Select 1 to 200 characters to search.');
      return;
    }
    final revision = ++_revision;
    setState(() {
      _loading = true;
      _entries = const [];
      _message = null;
    });
    try {
      final entries = await JitenReaderSettings.instance.search(
        widget.surface,
        selected,
      );
      if (!mounted || revision != _revision) return;
      setState(() {
        _entries = entries;
        if (entries.isEmpty) {
          _message = 'No matches. Try adjusting the selection.';
        }
      });
      if (entries.isNotEmpty) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted && revision == _revision) _firstResult.requestFocus();
        });
      }
    } catch (error) {
      if (!mounted || revision != _revision) return;
      setState(() {
        _message = error is JitenReaderException
            ? error.message
            : 'Could not search Jiten.';
      });
    } finally {
      if (mounted && revision == _revision) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final selection = _selection;
    final colors = Theme.of(context).colorScheme;
    return Shortcuts(
      shortcuts: const {
        SingleActivator(LogicalKeyboardKey.select): ActivateIntent(),
        SingleActivator(LogicalKeyboardKey.gameButtonA): ActivateIntent(),
      },
      child: Dialog(
        child: SizedBox(
          width: 500,
          height: 480,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Adjust lookup',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 8),
                ConstrainedBox(
                  constraints: const BoxConstraints(maxHeight: 100),
                  child: SingleChildScrollView(
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTapUp: (event) {
                        final index = _characterAt(
                          _position(event.globalPosition),
                        );
                        if (index < _start ||
                            index - _start < _end - index - 1) {
                          _select(index, _end);
                        } else {
                          _select(_start, index + 1);
                        }
                      },
                      onHorizontalDragStart: (event) {
                        _dragAnchor = _characterAt(
                          _position(event.globalPosition),
                        );
                      },
                      onHorizontalDragUpdate: (event) {
                        final anchor = _dragAnchor!;
                        final index = _characterAt(
                          _position(event.globalPosition),
                        );
                        _select(
                          anchor < index ? anchor : index,
                          (anchor > index ? anchor : index) + 1,
                        );
                      },
                      child: RichText(
                        key: _preview,
                        textScaler: MediaQuery.textScalerOf(context),
                        text: TextSpan(
                          style: Theme.of(context).textTheme.titleMedium,
                          children: [
                            TextSpan(
                              text: widget.text.substring(0, selection.start),
                            ),
                            TextSpan(
                              text: widget.text.substring(
                                selection.start,
                                selection.end,
                              ),
                              style: TextStyle(
                                color: colors.onPrimaryContainer,
                                backgroundColor: colors.primaryContainer,
                              ),
                            ),
                            TextSpan(
                              text: widget.text.substring(selection.end),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
                Wrap(
                  spacing: 12,
                  children: [
                    _edgeControls(
                      'Start',
                      _start > 0 ? () => _select(_start - 1, _end) : null,
                      _start + 1 < _end
                          ? () => _select(_start + 1, _end)
                          : null,
                    ),
                    _edgeControls(
                      'End',
                      _end > _start + 1
                          ? () => _select(_start, _end - 1)
                          : null,
                      _end < _boundaries.length - 1
                          ? () => _select(_start, _end + 1)
                          : null,
                    ),
                  ],
                ),
                Wrap(
                  spacing: 8,
                  alignment: WrapAlignment.end,
                  children: [
                    TextButton(
                      onPressed: () => Navigator.pop(context),
                      child: const Text('Cancel'),
                    ),
                    FilledButton(
                      autofocus: true,
                      onPressed: _loading ? null : _search,
                      child: const Text('Search Jiten'),
                    ),
                  ],
                ),
                if (_loading) const LinearProgressIndicator(),
                if (_message case final message?)
                  Padding(
                    padding: const EdgeInsets.all(8),
                    child: Text(message),
                  ),
                Expanded(
                  child: ListView.builder(
                    itemCount: _entries.length,
                    itemBuilder: (context, index) {
                      final entry = _entries[index];
                      final reading = entry.reading;
                      final senses = entry.meanings
                          .take(2)
                          .map((sense) => sense.glosses.join(', '))
                          .join(' · ');
                      return ListTile(
                        focusNode: index == 0 ? _firstResult : null,
                        title: Text(
                          reading == entry.spelling
                              ? entry.spelling
                              : '${entry.spelling} ($reading)',
                        ),
                        subtitle: senses.isEmpty
                            ? null
                            : Text(
                                senses,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                        onTap: () => Navigator.pop(context, (
                          selection: selection,
                          entry: entry,
                        )),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _edgeControls(String edge, VoidCallback? left, VoidCallback? right) =>
      Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(edge),
          IconButton(
            tooltip: 'Move $edge left',
            onPressed: left,
            icon: const Icon(Icons.chevron_left),
          ),
          IconButton(
            tooltip: 'Move $edge right',
            onPressed: right,
            icon: const Icon(Icons.chevron_right),
          ),
        ],
      );
}
