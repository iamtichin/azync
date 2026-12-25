import 'package:flutter/material.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';

/// Layer 2: Semantic color tokens resolved per Brightness (`Modern Intelligence`).
@immutable
class AzyncSemanticColors extends ThemeExtension<AzyncSemanticColors> {
  const AzyncSemanticColors({
    required this.backgroundBase,
    required this.surfaceCard,
    required this.surfaceSubtle,
    required this.surfaceElevated,
    required this.borderHairline,
    required this.borderControl,
    required this.textPrimary,
    required this.textSecondary,
    required this.textMuted,
    required this.brandAccent,
    required this.brandOnPrimary,
    required this.brandContainer,
    required this.brandOnContainer,
    required this.ctaPrimaryBackground,
    required this.ctaPrimaryForeground,
    required this.navPillBackground,
    required this.navActiveBackground,
    required this.navInactiveForeground,
    required this.navGlassFill,
    required this.statusError,
    required this.statusErrorContainer,
    required this.statusSuccess,
    required this.statusSuccessContainer,
    required this.statusWarning,
    required this.statusWarningContainer,
    required this.statusInfo,
    required this.statusInfoContainer,
  });

  final Color backgroundBase;
  final Color surfaceCard;
  final Color surfaceSubtle;
  final Color surfaceElevated;
  final Color borderHairline;
  final Color borderControl;
  final Color textPrimary;
  final Color textSecondary;
  final Color textMuted;
  final Color brandAccent;
  final Color brandOnPrimary;
  final Color brandContainer;
  final Color brandOnContainer;
  final Color ctaPrimaryBackground;
  final Color ctaPrimaryForeground;
  final Color navPillBackground;
  final Color navActiveBackground;
  final Color navInactiveForeground;
  final Color navGlassFill;
  final Color statusError;
  final Color statusErrorContainer;
  final Color statusSuccess;
  final Color statusSuccessContainer;
  final Color statusWarning;
  final Color statusWarningContainer;
  final Color statusInfo;
  final Color statusInfoContainer;

  static const AzyncSemanticColors light = AzyncSemanticColors(
    backgroundBase: AzyncPrimitiveTokens.pureWhite,
    surfaceCard: AzyncPrimitiveTokens.surfaceLightTonal,
    surfaceSubtle: AzyncPrimitiveTokens.surfaceLightSubtle,
    surfaceElevated: AzyncPrimitiveTokens.pureWhite,
    borderHairline: AzyncPrimitiveTokens.borderLight,
    borderControl: AzyncPrimitiveTokens.borderControlLight,
    textPrimary: AzyncPrimitiveTokens.inkLightPrimary,
    textSecondary: AzyncPrimitiveTokens.inkLightSecondary,
    textMuted: AzyncPrimitiveTokens.textMutedLight,
    brandAccent: AzyncPrimitiveTokens.brandViolet,
    brandOnPrimary: AzyncPrimitiveTokens.pureWhite,
    brandContainer: AzyncPrimitiveTokens.brandContainerLight,
    brandOnContainer: AzyncPrimitiveTokens.brandOnContainerLight,
    ctaPrimaryBackground: AzyncPrimitiveTokens.ctaGraphite,
    ctaPrimaryForeground: AzyncPrimitiveTokens.pureWhite,
    navPillBackground: AzyncPrimitiveTokens.surfaceLightNavPill,
    navActiveBackground: AzyncPrimitiveTokens.surfaceLightNavActive,
    navInactiveForeground: AzyncPrimitiveTokens.inkLightSecondary,
    // 88% opacity (0xE0) over 95% pureWhite + 5% brandViolet
    navGlassFill: Color(0xE0F8F5FE),
    statusError: AzyncPrimitiveTokens.errorLight,
    statusErrorContainer: AzyncPrimitiveTokens.errorContainerLight,
    statusSuccess: AzyncPrimitiveTokens.successLight,
    statusSuccessContainer: AzyncPrimitiveTokens.successContainerLight,
    statusWarning: AzyncPrimitiveTokens.warningLight,
    statusWarningContainer: AzyncPrimitiveTokens.warningContainerLight,
    statusInfo: AzyncPrimitiveTokens.infoLight,
    statusInfoContainer: AzyncPrimitiveTokens.infoContainerLight,
  );

  static const AzyncSemanticColors darkAmoled = AzyncSemanticColors(
    backgroundBase: AzyncPrimitiveTokens.amoledBlack,
    surfaceCard: AzyncPrimitiveTokens.darkCard,
    surfaceSubtle: AzyncPrimitiveTokens.surfaceDarkSubtle,
    surfaceElevated: AzyncPrimitiveTokens.surfaceDarkElevated,
    borderHairline: AzyncPrimitiveTokens.borderDark,
    borderControl: AzyncPrimitiveTokens.borderControlDark,
    textPrimary: AzyncPrimitiveTokens.inkDarkPrimary,
    textSecondary: AzyncPrimitiveTokens.inkDarkSecondary,
    textMuted: AzyncPrimitiveTokens.textMutedDark,
    brandAccent: AzyncPrimitiveTokens.darkSoftViolet,
    brandOnPrimary: AzyncPrimitiveTokens.brandOnPrimaryDark,
    brandContainer: AzyncPrimitiveTokens.brandContainerDark,
    brandOnContainer: AzyncPrimitiveTokens.brandOnContainerDark,
    ctaPrimaryBackground: AzyncPrimitiveTokens.pureWhite,
    ctaPrimaryForeground: AzyncPrimitiveTokens.visorGraphite,
    navPillBackground: AzyncPrimitiveTokens.darkNavPill,
    navActiveBackground: AzyncPrimitiveTokens.darkNavActive,
    navInactiveForeground: AzyncPrimitiveTokens.inkDarkSecondary,
    // 88% opacity (0xE0) over 95% surfaceDarkElevated + 5% darkSoftViolet
    navGlassFill: Color(0xE0292835),
    statusError: AzyncPrimitiveTokens.errorDark,
    statusErrorContainer: AzyncPrimitiveTokens.errorContainerDark,
    statusSuccess: AzyncPrimitiveTokens.successDark,
    statusSuccessContainer: AzyncPrimitiveTokens.successContainerDark,
    statusWarning: AzyncPrimitiveTokens.warningDark,
    statusWarningContainer: AzyncPrimitiveTokens.warningContainerDark,
    statusInfo: AzyncPrimitiveTokens.infoDark,
    statusInfoContainer: AzyncPrimitiveTokens.infoContainerDark,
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
    Color? surfaceSubtle,
    Color? surfaceElevated,
    Color? borderHairline,
    Color? borderControl,
    Color? textPrimary,
    Color? textSecondary,
    Color? textMuted,
    Color? brandAccent,
    Color? brandOnPrimary,
    Color? brandContainer,
    Color? brandOnContainer,
    Color? ctaPrimaryBackground,
    Color? ctaPrimaryForeground,
    Color? navPillBackground,
    Color? navActiveBackground,
    Color? navInactiveForeground,
    Color? navGlassFill,
    Color? statusError,
    Color? statusErrorContainer,
    Color? statusSuccess,
    Color? statusSuccessContainer,
    Color? statusWarning,
    Color? statusWarningContainer,
    Color? statusInfo,
    Color? statusInfoContainer,
  }) {
    return AzyncSemanticColors(
      backgroundBase: backgroundBase ?? this.backgroundBase,
      surfaceCard: surfaceCard ?? this.surfaceCard,
      surfaceSubtle: surfaceSubtle ?? this.surfaceSubtle,
      surfaceElevated: surfaceElevated ?? this.surfaceElevated,
      borderHairline: borderHairline ?? this.borderHairline,
      borderControl: borderControl ?? this.borderControl,
      textPrimary: textPrimary ?? this.textPrimary,
      textSecondary: textSecondary ?? this.textSecondary,
      textMuted: textMuted ?? this.textMuted,
      brandAccent: brandAccent ?? this.brandAccent,
      brandOnPrimary: brandOnPrimary ?? this.brandOnPrimary,
      brandContainer: brandContainer ?? this.brandContainer,
      brandOnContainer: brandOnContainer ?? this.brandOnContainer,
      ctaPrimaryBackground: ctaPrimaryBackground ?? this.ctaPrimaryBackground,
      ctaPrimaryForeground: ctaPrimaryForeground ?? this.ctaPrimaryForeground,
      navPillBackground: navPillBackground ?? this.navPillBackground,
      navActiveBackground: navActiveBackground ?? this.navActiveBackground,
      navInactiveForeground:
          navInactiveForeground ?? this.navInactiveForeground,
      navGlassFill: navGlassFill ?? this.navGlassFill,
      statusError: statusError ?? this.statusError,
      statusErrorContainer: statusErrorContainer ?? this.statusErrorContainer,
      statusSuccess: statusSuccess ?? this.statusSuccess,
      statusSuccessContainer:
          statusSuccessContainer ?? this.statusSuccessContainer,
      statusWarning: statusWarning ?? this.statusWarning,
      statusWarningContainer:
          statusWarningContainer ?? this.statusWarningContainer,
      statusInfo: statusInfo ?? this.statusInfo,
      statusInfoContainer: statusInfoContainer ?? this.statusInfoContainer,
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
      surfaceSubtle: Color.lerp(surfaceSubtle, other.surfaceSubtle, t)!,
      surfaceElevated: Color.lerp(surfaceElevated, other.surfaceElevated, t)!,
      borderHairline: Color.lerp(borderHairline, other.borderHairline, t)!,
      borderControl: Color.lerp(borderControl, other.borderControl, t)!,
      textPrimary: Color.lerp(textPrimary, other.textPrimary, t)!,
      textSecondary: Color.lerp(textSecondary, other.textSecondary, t)!,
      textMuted: Color.lerp(textMuted, other.textMuted, t)!,
      brandAccent: Color.lerp(brandAccent, other.brandAccent, t)!,
      brandOnPrimary: Color.lerp(brandOnPrimary, other.brandOnPrimary, t)!,
      brandContainer: Color.lerp(brandContainer, other.brandContainer, t)!,
      brandOnContainer:
          Color.lerp(brandOnContainer, other.brandOnContainer, t)!,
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
      navGlassFill: Color.lerp(navGlassFill, other.navGlassFill, t)!,
      statusError: Color.lerp(statusError, other.statusError, t)!,
      statusErrorContainer:
          Color.lerp(statusErrorContainer, other.statusErrorContainer, t)!,
      statusSuccess: Color.lerp(statusSuccess, other.statusSuccess, t)!,
      statusSuccessContainer:
          Color.lerp(statusSuccessContainer, other.statusSuccessContainer, t)!,
      statusWarning: Color.lerp(statusWarning, other.statusWarning, t)!,
      statusWarningContainer:
          Color.lerp(statusWarningContainer, other.statusWarningContainer, t)!,
      statusInfo: Color.lerp(statusInfo, other.statusInfo, t)!,
      statusInfoContainer:
          Color.lerp(statusInfoContainer, other.statusInfoContainer, t)!,
    );
  }
}
