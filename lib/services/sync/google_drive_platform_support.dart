import 'package:flutter/foundation.dart';
import 'package:mangayomi/services/sync/google_drive_oauth.dart';

bool supportsDesktopChimahonSync(TargetPlatform platform) =>
    platform == TargetPlatform.macOS ||
    platform == TargetPlatform.windows ||
    platform == TargetPlatform.linux;

/// Android needs a limited-input client in the same OAuth project as Chimahon.
bool supportsGoogleDriveChimahonSync(
  TargetPlatform platform, {
  bool? androidDeviceClientConfigured,
}) =>
    supportsDesktopChimahonSync(platform) ||
    platform == TargetPlatform.iOS ||
    (platform == TargetPlatform.android &&
        (androidDeviceClientConfigured ??
            ChimahonGoogleDeviceOAuthConfig.current.configured));

bool get supportsGoogleDriveChimahonSyncOnCurrentPlatform =>
    !kIsWeb && supportsGoogleDriveChimahonSync(defaultTargetPlatform);

bool get supportsWebDavChimahonSyncOnCurrentPlatform =>
    !kIsWeb &&
    (supportsDesktopChimahonSync(defaultTargetPlatform) ||
        defaultTargetPlatform == TargetPlatform.android);
