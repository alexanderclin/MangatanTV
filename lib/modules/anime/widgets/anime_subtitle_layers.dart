import 'package:flutter/foundation.dart';
import 'package:mangayomi/modules/anime/widgets/subtitle_view.dart';
import 'package:mangayomi/services/mining/dictionary_profile.dart';
import 'package:mangayomi/services/mining/mining_models.dart';
import 'package:material_ui/material_ui.dart';
import 'package:media_kit_video/media_kit_video.dart';

typedef SubtitleHighlight = ({String text, int start, int end});

class SubtitleLayerStyle {
  const SubtitleLayerStyle({
    this.visible = true,
    this.offset = 0,
    this.scale = 1,
    this.color,
  });

  final bool visible;
  final double offset;
  final double scale;
  final Color? color;

  SubtitleLayerStyle copyWith({
    bool? visible,
    double? offset,
    double? scale,
    Color? color,
    bool useDefaultColor = false,
  }) => SubtitleLayerStyle(
    visible: visible ?? this.visible,
    offset: offset ?? this.offset,
    scale: scale ?? this.scale,
    color: useDefaultColor ? null : color ?? this.color,
  );
}

class SubtitleLayers {
  const SubtitleLayers({
    required this.secondaryLines,
    required this.primaryStyle,
    required this.secondaryStyle,
    required this.secondaryOnTop,
    required this.maskTranslation,
    required this.hidden,
    required this.primaryHighlight,
    required this.secondaryHighlight,
  });

  final ValueListenable<List<String>>? secondaryLines;
  final SubtitleLayerStyle primaryStyle;
  final SubtitleLayerStyle secondaryStyle;
  final bool secondaryOnTop;
  final bool maskTranslation;
  final bool hidden;
  final SubtitleHighlight? primaryHighlight;
  final SubtitleHighlight? secondaryHighlight;
}

/// Both lines use the same renderer and dictionary hit testing.
class AnimeSubtitleLayers extends StatelessWidget {
  const AnimeSubtitleLayers({
    super.key,
    required this.controller,
    required this.configuration,
    required this.verticalOffset,
    required this.miningContextBuilder,
    required this.lookupProfileBuilder,
    this.layers,
  });

  final VideoController controller;
  final SubtitleViewConfiguration configuration;
  final double verticalOffset;
  final Future<MiningContext> Function(String text)? miningContextBuilder;
  final Future<DictionaryProfile> Function()? lookupProfileBuilder;
  final SubtitleLayers? layers;

  Widget _line({
    required SubtitleLayerStyle layer,
    required double extraOffset,
    List<String>? lines,
    SubtitleHighlight? highlight,
  }) {
    final style = configuration.style;
    return CustomSubtitleView(
      controller: controller,
      configuration: SubtitleViewConfiguration(
        style: style.copyWith(
          color: layer.color,
          fontSize: (style.fontSize ?? 32) * layer.scale,
        ),
        padding: configuration.padding,
        textScaler: configuration.textScaler,
        textAlign: configuration.textAlign,
      ),
      verticalOffset: verticalOffset + layer.offset + extraOffset,
      miningContextBuilder: miningContextBuilder,
      lookupProfileBuilder: lookupProfileBuilder,
      remoteHighlight: highlight,
      subtitleOverride: lines,
    );
  }

  @override
  Widget build(BuildContext context) {
    final layers = this.layers;
    if (layers?.hidden ?? false) return const SizedBox.expand();
    final primary = layers?.primaryStyle ?? const SubtitleLayerStyle();
    final secondary = layers?.secondaryStyle ?? const SubtitleLayerStyle();
    final lines = layers?.secondaryLines;
    final showSecondary =
        lines != null &&
        secondary.visible &&
        !(layers?.maskTranslation ?? false);
    final secondaryOnTop = layers?.secondaryOnTop ?? true;
    final spacing =
        (configuration.style.fontSize ?? 32) *
        (secondaryOnTop ? primary.scale : secondary.scale) *
        1.45;
    return Stack(
      fit: StackFit.expand,
      children: [
        if (primary.visible)
          _line(
            layer: primary,
            extraOffset: showSecondary && !secondaryOnTop ? spacing : 0,
            highlight: layers?.primaryHighlight,
          ),
        if (showSecondary)
          ValueListenableBuilder<List<String>>(
            valueListenable: lines,
            builder: (context, text, _) => _line(
              layer: secondary,
              extraOffset: primary.visible && secondaryOnTop ? spacing : 0,
              lines: text,
              highlight: layers?.secondaryHighlight,
            ),
          ),
      ],
    );
  }
}
