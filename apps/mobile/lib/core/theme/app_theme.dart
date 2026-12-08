import 'package:flutter/material.dart';

/// Centralized design tokens & Vietnamese (vi) copy (`F09`, `P10.7`).
/// All Vietnamese strings use UTF-8 NFC normalized diacritics.
class AzyncTokens {
  static const Color primarySeed = Color(0xFF0B57D0);
  static const Color surfaceLight = Color(0xFFF8FAFD);
  static const Color surfaceDark = Color(0xFF111418);
  static const double spacingSm = 8;
  static const double spacingMd = 16;
  static const double radiusMd = 12;
}

class AzyncStringsVi {
  static const String appTitle = 'Azync';
  static const String tabToday = 'Hôm nay';
  static const String tabJobs = 'Việc làm';
  static const String tabDocuments = 'Hồ sơ CV';
  static const String tabActivity = 'Hoạt động';
  static const String tabProfile = 'Cá nhân';

  static const String activeTaskBannerTitle = 'Tác vụ đang xử lý';
  static const String openTaskDetail = 'Xem chi tiết';
  static const String dismissBanner = 'Thu gọn';

  static const String formSubmit = 'Gửi câu trả lời';
  static const String formSkip = 'Bỏ qua';
  static const String formUnsupportedFallback =
      'Trường câu hỏi chưa hỗ trợ trên phiên bản này, đã bỏ qua an toàn.';
  static const String formStaleRevisionError =
      'Biểu mẫu đã thay đổi phiên bản, vui lòng tải lại.';

  static const String accountSignedOut = 'Chưa đăng nhập';
  static const String accountSignInDemo = 'Đăng nhập tài khoản mẫu';
  static const String accountSwitchDemo = 'Chuyển tài khoản mẫu';
  static const String accountSignOut = 'Đăng xuất & xóa phiên';
}

class AzyncTheme {
  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(
      seedColor: AzyncTokens.primarySeed,
      brightness: Brightness.light,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AzyncTokens.surfaceLight,
      cardTheme: CardThemeData(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AzyncTokens.radiusMd),
        ),
      ),
    );
  }

  static ThemeData dark() {
    final scheme = ColorScheme.fromSeed(
      seedColor: AzyncTokens.primarySeed,
      brightness: Brightness.dark,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AzyncTokens.surfaceDark,
      cardTheme: CardThemeData(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AzyncTokens.radiusMd),
        ),
      ),
    );
  }
}
