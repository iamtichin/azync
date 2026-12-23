import 'package:flutter/material.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';

/// Layer 2: Semantic color tokens resolved per Brightness (`Modern Intelligence`).
@immutable
class AzyncSemanticColors extends ThemeExtension<AzyncSemanticColors> {
  const AzyncSemanticColors({
    required this.backgroundBase,
    required this.surfaceCard,
    required this.borderHairline,
    required this.textPrimary,
    required this.textSecondary,
    required this.brandAccent,
    required this.ctaPrimaryBackground,
    required this.ctaPrimaryForeground,
    required this.navPillBackground,
    required this.navActiveBackground,
    required this.navInactiveForeground,
    required this.statusError,
    required this.statusSuccess,
  });

  final Color backgroundBase;
  final Color surfaceCard;
  final Color borderHairline;
  final Color textPrimary;
  final Color textSecondary;
  final Color brandAccent;
  final Color ctaPrimaryBackground;
  final Color ctaPrimaryForeground;
  final Color navPillBackground;
  final Color navActiveBackground;
  final Color navInactiveForeground;
  final Color statusError;
  final Color statusSuccess;

  static const AzyncSemanticColors light = AzyncSemanticColors(
    backgroundBase: AzyncPrimitiveTokens.pureWhite,
    surfaceCard: AzyncPrimitiveTokens.surfaceLightTonal,
    borderHairline: AzyncPrimitiveTokens.borderLight,
    textPrimary: AzyncPrimitiveTokens.inkLightPrimary,
    textSecondary: AzyncPrimitiveTokens.inkLightSecondary,
    brandAccent: AzyncPrimitiveTokens.brandViolet,
    ctaPrimaryBackground: AzyncPrimitiveTokens.ctaGraphite,
    ctaPrimaryForeground: AzyncPrimitiveTokens.pureWhite,
    navPillBackground: AzyncPrimitiveTokens.surfaceLightNavPill,
    navActiveBackground: AzyncPrimitiveTokens.surfaceLightNavActive,
    navInactiveForeground: AzyncPrimitiveTokens.inkLightSecondary,
    statusError: AzyncPrimitiveTokens.errorLight,
    statusSuccess: AzyncPrimitiveTokens.successLight,
  );

  static const AzyncSemanticColors darkAmoled = AzyncSemanticColors(
    backgroundBase: AzyncPrimitiveTokens.amoledBlack,
    surfaceCard: AzyncPrimitiveTokens.darkCard,
    borderHairline: AzyncPrimitiveTokens.borderDark,
    textPrimary: AzyncPrimitiveTokens.inkDarkPrimary,
    textSecondary: AzyncPrimitiveTokens.inkDarkSecondary,
    brandAccent: AzyncPrimitiveTokens.darkSoftViolet,
    ctaPrimaryBackground: AzyncPrimitiveTokens.pureWhite,
    ctaPrimaryForeground: AzyncPrimitiveTokens.visorGraphite,
    navPillBackground: AzyncPrimitiveTokens.darkNavPill,
    navActiveBackground: AzyncPrimitiveTokens.darkNavActive,
    navInactiveForeground: AzyncPrimitiveTokens.inkDarkSecondary,
    statusError: AzyncPrimitiveTokens.errorDark,
    statusSuccess: AzyncPrimitiveTokens.successDark,
  );

  static AzyncSemanticColors of(BuildContext context) {
    final ext = Theme.of(context).extension<AzyncSemanticColors>();
    if (ext != null) return ext;
    return Theme.of(context).brightness == Brightness.dark ? darkAmoled : light;
  }

  @override
  AzyncSemanticColors copyWith({
    Color? backgroundBase,
    Color? surfaceCard,
    Color? borderHairline,
    Color? textPrimary,
    Color? textSecondary,
    Color? brandAccent,
    Color? ctaPrimaryBackground,
    Color? ctaPrimaryForeground,
    Color? navPillBackground,
    Color? navActiveBackground,
    Color? navInactiveForeground,
    Color? statusError,
    Color? statusSuccess,
  }) {
    return AzyncSemanticColors(
      backgroundBase: backgroundBase ?? this.backgroundBase,
      surfaceCard: surfaceCard ?? this.surfaceCard,
      borderHairline: borderHairline ?? this.borderHairline,
      textPrimary: textPrimary ?? this.textPrimary,
      textSecondary: textSecondary ?? this.textSecondary,
      brandAccent: brandAccent ?? this.brandAccent,
      ctaPrimaryBackground: ctaPrimaryBackground ?? this.ctaPrimaryBackground,
      ctaPrimaryForeground: ctaPrimaryForeground ?? this.ctaPrimaryForeground,
      navPillBackground: navPillBackground ?? this.navPillBackground,
      navActiveBackground: navActiveBackground ?? this.navActiveBackground,
      navInactiveForeground: navInactiveForeground ?? this.navInactiveForeground,
      statusError: statusError ?? this.statusError,
      statusSuccess: statusSuccess ?? this.statusSuccess,
    );
  }

  @override
  AzyncSemanticColors lerp(
    covariant ThemeExtension<AzyncSemanticColors>? other,
    double t,
  ) {
    if (other is! AzyncSemanticColors) return this;
    return AzyncSemanticColors(
      backgroundBase: Color.lerp(backgroundBase, other.backgroundBase, t)!,
      surfaceCard: Color.lerp(surfaceCard, other.surfaceCard, t)!,
      borderHairline: Color.lerp(borderHairline, other.borderHairline, t)!,
      textPrimary: Color.lerp(textPrimary, other.textPrimary, t)!,
      textSecondary: Color.lerp(textSecondary, other.textSecondary, t)!,
      brandAccent: Color.lerp(brandAccent, other.brandAccent, t)!,
      ctaPrimaryBackground:
          Color.lerp(ctaPrimaryBackground, other.ctaPrimaryBackground, t)!,
      ctaPrimaryForeground:
          Color.lerp(ctaPrimaryForeground, other.ctaPrimaryForeground, t)!,
      navPillBackground:
          Color.lerp(navPillBackground, other.navPillBackground, t)!,
      navActiveBackground:
          Color.lerp(navActiveBackground, other.navActiveBackground, t)!,
      navInactiveForeground:
          Color.lerp(navInactiveForeground, other.navInactiveForeground, t)!,
      statusError: Color.lerp(statusError, other.statusError, t)!,
      statusSuccess: Color.lerp(statusSuccess, other.statusSuccess, t)!,
    );
  }
}
