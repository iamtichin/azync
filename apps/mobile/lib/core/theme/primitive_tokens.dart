import 'package:flutter/material.dart';

/// Layer 1: Raw primitive color, spacing, and typography tokens (`Modern Intelligence`).
abstract final class AzyncPrimitiveTokens {
  // Brand & accent palette
  static const Color brandViolet = Color(0xFF6F2FE2);
  static const Color darkSoftViolet = Color(0xFFB065FB);
  static const Color visorGraphite = Color(0xFF222330);
  static const Color ctaGraphite = Color(0xFF292A2E);
  static const Color robotShellWhite = Color(0xFFFCFCFC);

  // Light surfaces & ink
  static const Color pureWhite = Color(0xFFFFFFFF);
  static const Color surfaceLightTonal = Color(0xFFFAFAFA);
  static const Color surfaceLightNavPill = Color(0xFFE9EAED);
  static const Color surfaceLightNavActive = Color(0xFFD2D3D7);
  static const Color borderLight = Color(0xFFDEDFE2);
  static const Color inkLightPrimary = Color(0xFF222330);
  static const Color inkLightSecondary = Color(0xFF595A63);

  // True AMOLED Dark surfaces & ink
  static const Color amoledBlack = Color(0xFF000000);
  static const Color darkCard = Color(0xFF14151C);
  static const Color darkNavPill = Color(0xFF14151C);
  static const Color darkNavActive = Color(0xFF232533);
  static const Color borderDark = Color(0xFF2D2D3B);
  static const Color inkDarkPrimary = Color(0xFFF4F5F8);
  static const Color inkDarkSecondary = Color(0xFFAEB1BE);

  // Status
  static const Color errorLight = Color(0xFFB3261E);
  static const Color errorDark = Color(0xFFF2B8B5);
  static const Color successLight = Color(0xFF146C2E);
  static const Color successDark = Color(0xFF7AD896);

  // 4pt base / 8pt rhythm spacing scale
  static const double space4 = 4;
  static const double space8 = 8;
  static const double space12 = 12;
  static const double space16 = 16;
  static const double space20 = 20;
  static const double space24 = 24;
  static const double space32 = 32;

  static const String fontFamilyPrimary = 'BeVietnamPro';
}
