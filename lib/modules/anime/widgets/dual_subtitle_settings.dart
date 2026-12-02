import 'package:mangayomi/modules/anime/widgets/anime_subtitle_layers.dart';
import 'package:material_ui/material_ui.dart';
import 'package:media_kit/media_kit.dart';

class DualSubtitleSettings extends StatelessWidget {
  const DualSubtitleSettings({
    super.key,
    required this.tracks,
    required this.activeTrack,
    required this.onTrack,
    required this.onLoadFile,
    required this.primary,
    required this.translation,
    required this.primaryDelay,
    required this.translationDelay,
    required this.onPrimaryStyle,
    required this.onTranslationStyle,
    required this.onPrimaryDelay,
    required this.onTranslationDelay,
    required this.hidden,
    required this.translationOnTop,
    required this.maskTranslation,
    required this.onHide,
    required this.onSwap,
    required this.onMaskTranslation,
    required this.loading,
  });

  final List<SubtitleTrack> tracks;
  final SubtitleTrack? activeTrack;
  final ValueChanged<SubtitleTrack?> onTrack;
  final VoidCallback onLoadFile;
  final SubtitleLayerStyle primary;
  final SubtitleLayerStyle translation;
  final int primaryDelay;
  final int translationDelay;
  final ValueChanged<SubtitleLayerStyle> onPrimaryStyle;
  final ValueChanged<SubtitleLayerStyle> onTranslationStyle;
  final ValueChanged<int> onPrimaryDelay;
  final ValueChanged<int> onTranslationDelay;
  final bool hidden;
  final bool translationOnTop;
  final bool maskTranslation;
  final ValueChanged<bool> onHide;
  final ValueChanged<bool> onSwap;
  final ValueChanged<bool> onMaskTranslation;
  final bool loading;

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Dual subtitles'),
      content: SizedBox(
        width: 450,
        height: MediaQuery.sizeOf(context).height * 0.55,
        child: ListView(
          shrinkWrap: true,
          children: [
            ListTile(
              autofocus: true,
              enabled: !loading,
              title: const Text('Translation track'),
              subtitle: Text(
                activeTrack?.title ??
                    activeTrack?.language ??
                    (activeTrack == null ? 'Off' : 'Track ${activeTrack!.id}'),
              ),
              trailing: const Icon(Icons.subtitles_outlined),
              onTap: () async {
                final choice = await showDialog<SubtitleTrack>(
                  context: context,
                  builder: (context) => SimpleDialog(
                    title: const Text('Translation track'),
                    children: [
                      ListTile(
                        autofocus: true,
                        title: const Text('Off'),
                        selected: activeTrack == null,
                        onTap: () => Navigator.pop(context, SubtitleTrack.no()),
                      ),
                      for (final track in tracks)
                        ListTile(
                          title: Text(
                            track.title ??
                                track.language ??
                                'Track ${track.id}',
                          ),
                          selected: track == activeTrack,
                          onTap: () => Navigator.pop(context, track),
                        ),
                    ],
                  ),
                );
                if (choice != null) onTrack(choice.id == 'no' ? null : choice);
              },
            ),
            ListTile(
              enabled: !loading,
              leading: const Icon(Icons.folder_open),
              title: const Text('Load translation file'),
              onTap: onLoadFile,
            ),
            if (loading) const LinearProgressIndicator(),
            SwitchListTile(
              title: const Text('Hide both subtitles'),
              value: hidden,
              onChanged: onHide,
            ),
            SwitchListTile(
              title: const Text('Translation above primary'),
              value: translationOnTop,
              onChanged: onSwap,
            ),
            SwitchListTile(
              title: Text(
                maskTranslation
                    ? 'Translation hidden · switch to reveal'
                    : 'Hide translation until revealed',
              ),
              value: maskTranslation,
              onChanged: onMaskTranslation,
            ),
            const Divider(),
            _SubtitleStyleOptions(
              title: 'Primary',
              style: primary,
              delay: primaryDelay,
              onStyle: onPrimaryStyle,
              onDelay: onPrimaryDelay,
            ),
            _SubtitleStyleOptions(
              title: 'Translation',
              style: translation,
              delay: translationDelay,
              onStyle: onTranslationStyle,
              onDelay: onTranslationDelay,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Done'),
        ),
      ],
    );
  }
}

class _SubtitleStyleOptions extends StatelessWidget {
  const _SubtitleStyleOptions({
    required this.title,
    required this.style,
    required this.delay,
    required this.onStyle,
    required this.onDelay,
  });

  final String title;
  final SubtitleLayerStyle style;
  final int delay;
  final ValueChanged<SubtitleLayerStyle> onStyle;
  final ValueChanged<int> onDelay;

  @override
  Widget build(BuildContext context) {
    return ExpansionTile(
      title: Text(title),
      children: [
        SwitchListTile(
          title: const Text('Show track'),
          value: style.visible,
          onChanged: (value) => onStyle(style.copyWith(visible: value)),
        ),
        _SteppedSetting(
          label: 'Delay',
          value: '$delay ms',
          onDecrease: () => onDelay(delay - 100),
          onIncrease: () => onDelay(delay + 100),
        ),
        _SteppedSetting(
          label: 'Vertical position',
          value: '${style.offset.round()} px',
          onDecrease: () => onStyle(
            style.copyWith(offset: (style.offset - 8).clamp(-400, 400)),
          ),
          onIncrease: () => onStyle(
            style.copyWith(offset: (style.offset + 8).clamp(-400, 400)),
          ),
        ),
        _SteppedSetting(
          label: 'Text size',
          value: '${(style.scale * 100).round()}%',
          onDecrease: () => onStyle(
            style.copyWith(scale: (style.scale - 0.1).clamp(0.5, 2.0)),
          ),
          onIncrease: () => onStyle(
            style.copyWith(scale: (style.scale + 0.1).clamp(0.5, 2.0)),
          ),
        ),
        ListTile(
          title: const Text('Text color'),
          trailing: DropdownButton<Color?>(
            value: style.color,
            onChanged: (color) => onStyle(
              style.copyWith(color: color, useDefaultColor: color == null),
            ),
            items: const [
              DropdownMenuItem(value: null, child: Text('Default')),
              DropdownMenuItem(value: Colors.white, child: Text('White')),
              DropdownMenuItem(value: Colors.yellow, child: Text('Yellow')),
              DropdownMenuItem(
                value: Colors.lightBlueAccent,
                child: Text('Blue'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _SteppedSetting extends StatelessWidget {
  const _SteppedSetting({
    required this.label,
    required this.value,
    required this.onDecrease,
    required this.onIncrease,
  });

  final String label;
  final String value;
  final VoidCallback onDecrease;
  final VoidCallback onIncrease;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      title: Text(label),
      trailing: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          IconButton(
            tooltip: 'Decrease ${label.toLowerCase()}',
            onPressed: onDecrease,
            icon: const Icon(Icons.remove),
          ),
          Text(value),
          IconButton(
            tooltip: 'Increase ${label.toLowerCase()}',
            onPressed: onIncrease,
            icon: const Icon(Icons.add),
          ),
        ],
      ),
    );
  }
}
