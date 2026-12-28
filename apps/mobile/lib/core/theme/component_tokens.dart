import 'package:flutter/foundation.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';

/// Layer 3: Component geometry & interaction constants (`Modern Intelligence`).
abstract final class AzyncComponentTokens {
  static const double cardRadius = 16;
  static const double ctaRadius = 16;
  static const double inputRadius = 16;
  static const double inputMinHeight = 56;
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

  static double horizontalMarginForWidth(double width) {
    if (width < 360) return AzyncPrimitiveTokens.space16;
    if (width < 400) return AzyncPrimitiveTokens.space20;
    if (width < 600) return AzyncPrimitiveTokens.space24;
    return AzyncPrimitiveTokens.space32;
  }

  static const double agentCenterFabSize = 64;
  static const double agentCenterFabOffset = -24;
  static const double navGlassBlur = 16;

  static const Duration motionFast = Duration(milliseconds: 150);
  static const Duration motionNormal = Duration(milliseconds: 200);
  static const Duration motionStandard = motionNormal;
  static const Duration motionSlow = Duration(milliseconds: 350);
}
