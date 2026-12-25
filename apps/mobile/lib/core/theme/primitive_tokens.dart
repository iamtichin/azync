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
  static const Color surfaceLightSubtle = Color(0xFFF3F4F6);
  static const Color surfaceLightNavPill = Color(0xFFE9EAED);
  static const Color surfaceLightNavActive = Color(0xFFD2D3D7);
  static const Color borderLight = Color(0xFFDEDFE2);
  static const Color borderControlLight = Color(0xFF858994);
  static const Color inkLightPrimary = Color(0xFF222330);
  static const Color inkLightSecondary = Color(0xFF595A63);
  static const Color textMutedLight = Color(0xFF666B75);

  // True AMOLED Dark surfaces & ink
  static const Color amoledBlack = Color(0xFF000000);
  static const Color darkCard = Color(0xFF14151C);
  static const Color surfaceDarkSubtle = Color(0xFF1C1E24);
  static const Color surfaceDarkElevated = Color(0xFF22252B);
  static const Color darkNavPill = Color(0xFF14151C);
  static const Color darkNavActive = Color(0xFF232533);
  static const Color borderDark = Color(0xFF2D2D3B);
  static const Color borderControlDark = Color(0xFF777C87);
  static const Color inkDarkPrimary = Color(0xFFF4F5F8);
  static const Color inkDarkSecondary = Color(0xFFAEB1BE);
  static const Color textMutedDark = Color(0xFF9CA1AD);

  // Brand container & on-brand tokens
  static const Color brandOnPrimaryDark = Color(0xFF161126);
  static const Color brandContainerLight = Color(0xFFF5F3FF);
  static const Color brandContainerDark = Color(0xFF302642);
  static const Color brandOnContainerLight = Color(0xFF55349C);
  static const Color brandOnContainerDark = Color(0xFFDDD6FE);

  // Status & status containers
  static const Color errorLight = Color(0xFFB3261E);
  static const Color errorDark = Color(0xFFF2B8B5);
  static const Color errorContainerLight = Color(0xFFFEE2E2);
  static const Color errorContainerDark = Color(0xFF472326);
  static const Color successLight = Color(0xFF146C2E);
  static const Color successDark = Color(0xFF7AD896);
  static const Color successContainerLight = Color(0xFFDCFCE7);
  static const Color successContainerDark = Color(0xFF183B28);
  static const Color warningLight = Color(0xFF92400E);
  static const Color warningDark = Color(0xFFFCD34D);
  static const Color warningContainerLight = Color(0xFFFEF3C7);
  static const Color warningContainerDark = Color(0xFF3E3018);
  static const Color infoLight = Color(0xFF1D4ED8);
  static const Color infoDark = Color(0xFF93C5FD);
  static const Color infoContainerLight = Color(0xFFDBEAFE);
  static const Color infoContainerDark = Color(0xFF203651);

  // 4pt base / 8pt rhythm spacing scale
  static const double space0 = 0;
  static const double space4 = 4;
  static const double space8 = 8;
  static const double space12 = 12;
  static const double space16 = 16;
  static const double space20 = 20;
  static const double space24 = 24;
  static const double space32 = 32;
  static const double space40 = 40;
  static const double space48 = 48;
  static const double space64 = 64;

  static const String fontFamilyPrimary = 'BeVietnamPro';
}
