import 'dart:ui';

/// Keeps the content under the gesture-start focal point under the current
/// focal point while scale and two-finger translation change together.
Offset pinchAnchoredTranslation({
  required Offset startFocalPoint,
  required Offset currentFocalPoint,
  required Offset startTranslation,
  required double scaleRatio,
}) => currentFocalPoint - (startFocalPoint - startTranslation) * scaleRatio;
