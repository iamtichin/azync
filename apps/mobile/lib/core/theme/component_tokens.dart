import 'package:flutter/foundation.dart';

/// Layer 3: Component geometry & interaction constants (`Modern Intelligence`).
abstract final class AzyncComponentTokens {
  static const double cardRadius = 16;
  static const double ctaRadius = 16;
  static const double inputRadius = 12;
  static const double navPillRadius = 22;
  static const double navItemActiveRadius = 12;
  static const double hairlineBorderWidth = 1;
  static const double elevation = 0;

  static const double minTouchTarget = 48;
  static const double minTouchTargetAndroid = 48;
  static const double minTouchTargetIos = 44;

  static double minTouchTargetFor(TargetPlatform platform) {
    switch (platform) {
      case TargetPlatform.iOS:
      case TargetPlatform.macOS:
        return minTouchTargetIos;
      case TargetPlatform.android:
      case TargetPlatform.fuchsia:
      case TargetPlatform.linux:
      case TargetPlatform.windows:
        return minTouchTargetAndroid;
    }
  }

  static const double agentCenterFabSize = 54;
  static const double agentCenterFabOffset = -24;

  static const Duration motionStandard = Duration(milliseconds: 180);
}
