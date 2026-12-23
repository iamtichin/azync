import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

/// Compatibility alias for spacing/radius tokens used by existing PoC widgets.
abstract final class AzyncTokens {
  static const Color primarySeed = AzyncPrimitiveTokens.brandViolet;
  static const Color surfaceLight = AzyncPrimitiveTokens.pureWhite;
  static const Color surfaceDark = AzyncPrimitiveTokens.amoledBlack;
  static const double spacingSm = AzyncPrimitiveTokens.space8;
  static const double spacingMd = AzyncPrimitiveTokens.space16;
  static const double radiusMd = AzyncComponentTokens.inputRadius;
}

/// Compatibility facade delegating to [AzyncLocalizations.vi].
abstract final class AzyncStringsVi {
  static const String appTitle = AzyncLocalizationsVi.appTitle;
  static const String tabToday = AzyncLocalizationsVi.navHome;
  static const String tabJobs = AzyncLocalizationsVi.navJobs;
  static const String tabDocuments = AzyncLocalizationsVi.navWorkspace;
  static const String tabActivity = AzyncLocalizationsVi.navAgent;
  static const String tabProfile = AzyncLocalizationsVi.navProfile;

  static const String activeTaskBannerTitle =
      AzyncLocalizationsVi.activeTaskBannerTitle;
  static const String openTaskDetail = AzyncLocalizationsVi.openTaskDetail;
  static const String dismissBanner = AzyncLocalizationsVi.dismissBanner;

  static const String formSubmit = AzyncLocalizationsVi.formSubmit;
  static const String formSkip = AzyncLocalizationsVi.formSkip;
  static const String formUnsupportedFallback =
      AzyncLocalizationsVi.formUnsupportedFallback;
  static const String formStaleRevisionError =
      AzyncLocalizationsVi.formStaleRevisionError;

  static const String accountSignedOut = AzyncLocalizationsVi.accountSignedOut;
  static const String accountSignInDemo =
      AzyncLocalizationsVi.accountSignInDemo;
  static const String accountSwitchDemo =
      AzyncLocalizationsVi.accountSwitchDemo;
  static const String accountSignOut = AzyncLocalizationsVi.accountSignOut;
}

/// Modern Intelligence theme builder (`Light #FFFFFF` / `AMOLED Dark #000000`, `elevation: 0`).
abstract final class AzyncTheme {
  static ThemeData light({TargetPlatform? platform}) => _build(
        brightness: Brightness.light,
        semantic: AzyncSemanticColors.light,
        platform: platform,
      );

  static ThemeData dark({TargetPlatform? platform}) => _build(
        brightness: Brightness.dark,
        semantic: AzyncSemanticColors.darkAmoled,
        platform: platform,
      );

  static ThemeData _build({
    required Brightness brightness,
    required AzyncSemanticColors semantic,
    TargetPlatform? platform,
  }) {
    final isDark = brightness == Brightness.dark;
    final colorScheme = ColorScheme(
      brightness: brightness,
      primary: semantic.ctaPrimaryBackground,
      onPrimary: semantic.ctaPrimaryForeground,
      secondary: semantic.brandAccent,
      onSecondary: isDark
          ? AzyncPrimitiveTokens.visorGraphite
          : AzyncPrimitiveTokens.pureWhite,
      secondaryContainer: semantic.surfaceCard,
      onSecondaryContainer: semantic.textPrimary,
      error: semantic.statusError,
      onError: isDark
          ? AzyncPrimitiveTokens.amoledBlack
          : AzyncPrimitiveTokens.pureWhite,
      surface: semantic.backgroundBase,
      onSurface: semantic.textPrimary,
      surfaceContainerHighest: semantic.surfaceCard,
      onSurfaceVariant: semantic.textSecondary,
      outline: semantic.borderHairline,
    );

    final baseTextTheme = (isDark
            ? ThemeData.dark(useMaterial3: true).textTheme
            : ThemeData.light(useMaterial3: true).textTheme)
        .apply(
      fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
      bodyColor: semantic.textPrimary,
      displayColor: semantic.textPrimary,
    );

    final textTheme = baseTextTheme.copyWith(
      headlineMedium: baseTextTheme.headlineMedium?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
      ),
      headlineSmall: baseTextTheme.headlineSmall?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        fontWeight: FontWeight.w600,
        letterSpacing: -0.3,
      ),
      titleMedium: baseTextTheme.titleMedium?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        fontWeight: FontWeight.w600,
      ),
      bodyLarge: baseTextTheme.bodyLarge?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        fontWeight: FontWeight.w400,
      ),
      bodyMedium: baseTextTheme.bodyMedium?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        fontWeight: FontWeight.w400,
      ),
      bodySmall: baseTextTheme.bodySmall?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        color: semantic.textSecondary,
      ),
      labelLarge: baseTextTheme.labelLarge?.copyWith(
        fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
        fontWeight: FontWeight.w600,
      ),
    );

    final ctaShape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(AzyncComponentTokens.ctaRadius),
    );
    final resolvedPlatform = platform ?? TargetPlatform.android;
    final minCtaSize = Size(
      0,
      AzyncComponentTokens.minTouchTargetFor(resolvedPlatform),
    );

    return ThemeData(
      useMaterial3: true,
      platform: platform,
      brightness: brightness,
      fontFamily: AzyncPrimitiveTokens.fontFamilyPrimary,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: semantic.backgroundBase,
      textTheme: textTheme,
      cupertinoOverrideTheme: CupertinoThemeData(
        brightness: brightness,
        primaryColor: semantic.brandAccent,
        primaryContrastingColor: isDark
            ? AzyncPrimitiveTokens.visorGraphite
            : AzyncPrimitiveTokens.pureWhite,
        scaffoldBackgroundColor: semantic.backgroundBase,
        barBackgroundColor: semantic.backgroundBase,
        textTheme: CupertinoTextThemeData(
          primaryColor: semantic.brandAccent,
          textStyle: TextStyle(
            color: semantic.textPrimary,
            fontSize: 16,
          ),
        ),
      ),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: <TargetPlatform, PageTransitionsBuilder>{
          TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
        },
      ),
      extensions: <ThemeExtension<dynamic>>[semantic],
      appBarTheme: AppBarTheme(
        backgroundColor: semantic.backgroundBase,
        foregroundColor: semantic.textPrimary,
        elevation: AzyncComponentTokens.elevation,
        scrolledUnderElevation: AzyncComponentTokens.elevation,
        surfaceTintColor: Colors.transparent,
      ),
      cardTheme: CardThemeData(
        color: semantic.surfaceCard,
        elevation: AzyncComponentTokens.elevation,
        shadowColor: Colors.transparent,
        surfaceTintColor: Colors.transparent,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AzyncComponentTokens.cardRadius),
          side: BorderSide(
            color: semantic.borderHairline,
            width: AzyncComponentTokens.hairlineBorderWidth,
          ),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: semantic.ctaPrimaryBackground,
          foregroundColor: semantic.ctaPrimaryForeground,
          elevation: AzyncComponentTokens.elevation,
          shadowColor: Colors.transparent,
          minimumSize: minCtaSize,
          shape: ctaShape,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: semantic.ctaPrimaryBackground,
          foregroundColor: semantic.ctaPrimaryForeground,
          elevation: AzyncComponentTokens.elevation,
          shadowColor: Colors.transparent,
          minimumSize: minCtaSize,
          shape: ctaShape,
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: semantic.textPrimary,
          elevation: AzyncComponentTokens.elevation,
          minimumSize: minCtaSize,
          side: BorderSide(
            color: semantic.borderHairline,
            width: AzyncComponentTokens.hairlineBorderWidth,
          ),
          shape: ctaShape,
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: semantic.brandAccent,
          minimumSize: minCtaSize,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: semantic.surfaceCard,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: AzyncPrimitiveTokens.space16,
          vertical: AzyncPrimitiveTokens.space12,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AzyncComponentTokens.inputRadius),
          borderSide: BorderSide(color: semantic.borderHairline),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AzyncComponentTokens.inputRadius),
          borderSide: BorderSide(color: semantic.borderHairline),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AzyncComponentTokens.inputRadius),
          borderSide: BorderSide(color: semantic.brandAccent, width: 1.5),
        ),
      ),
      dividerTheme: DividerThemeData(
        color: semantic.borderHairline,
        thickness: AzyncComponentTokens.hairlineBorderWidth,
      ),
    );
  }
}
