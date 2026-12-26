import 'package:flutter/widgets.dart';

/// Typed Vietnamese (`vi`) localization strings backed by `app_vi.arb`.
/// All Vietnamese copy uses UTF-8 NFC normalized diacritics.
class AzyncLocalizationsVi {
  const AzyncLocalizationsVi();

  static const String appTitle = 'Azync';
  static const String brandTagline = 'Your career, in sync.';
  static const String brandMarkSemantics = 'Biểu tượng Azync';
  static const String agentMascotSemantics = 'Trợ lý AI Azync';

  // 5-tab root navigation labels (`wireframe-v2.1.html`)
  static const String navHome = 'Home';
  static const String navJobs = 'Jobs';
  static const String navAgent = 'Agent';
  static const String navWorkspace = 'Workspace';
  static const String navProfile = 'Profile';

  String get navHomeLabel => navHome;
  String get navJobsLabel => navJobs;
  String get navAgentLabel => navAgent;
  String get navWorkspaceLabel => navWorkspace;
  String get navProfileLabel => navProfile;

  // Auth (`LS-E01`, `LS-E02`, `LS-E04`)
  static const String authSignInTitle = 'Đăng nhập';
  static const String authSignInHeadline = 'Chào mừng trở lại';
  static const String authSignUpTitle = 'Đăng ký';
  static const String authSignUpHeadline = 'Bắt đầu hành trình';
  static const String authRecoveryTitle = 'Quên mật khẩu';
  static const String authRecoveryHeadline = 'Nhận hướng dẫn qua email';
  static const String authEmailLabel = 'Email';
  static const String authPasswordLabel = 'Mật khẩu';
  static const String authSignInCta = 'Đăng nhập';
  static const String authSignUpCta = 'Tạo tài khoản';
  static const String authRecoveryCta = 'Gửi hướng dẫn';
  static const String authRecoveryNotice =
      'Nếu tài khoản tồn tại, hướng dẫn sẽ được gửi.';

  // Onboarding (`LS-E03`)
  static const String onboardingWelcomeHeadline = 'Your career, in sync.';
  static const String onboardingWelcomeSubtitle =
      'Khám phá cơ hội phù hợp và chuẩn bị hồ sơ ứng tuyển.';
  static const String onboardingStartCta = 'Bắt đầu';
  static const String onboardingContinueCta = 'Tiếp tục';
  static const String onboardingSkipCta = 'Để sau';
  static const String onboardingAgentSetupCta = 'Thiết lập Agent';
  static const String onboardingFinishCta = 'Khám phá Azync';

  // Settings (`LS-P06`)
  static const String settingsTitle = 'Cài đặt';
  static const String settingsThemeLabel = 'Giao diện';
  static const String settingsThemeSystem = 'Theo hệ thống';
  static const String settingsThemeLight = 'Sáng';
  static const String settingsThemeDark = 'Tối';
  static const String settingsLanguageLabel = 'Ngôn ngữ';
  static const String settingsLanguageVi = 'Tiếng Việt';
  static const String settingsSignOutCta = 'Đăng xuất';
  static const String settingsDeleteAccountCta = 'Xóa tài khoản';

  // Overlay & adaptive forms
  static const String activeTaskBannerTitle = 'Tác vụ đang xử lý';
  static const String openTaskDetail = 'Xem chi tiết';
  static const String dismissBanner = 'Thu gọn';
  static const String formSubmit = 'Gửi câu trả lời';
  static const String formSkip = 'Bỏ qua';
  static const String formUnsupportedFallback =
      'Trường câu hỏi chưa hỗ trợ trên phiên bản này, đã bỏ qua an toàn.';
  static const String formStaleRevisionError =
      'Biểu mẫu đã thay đổi phiên bản, vui lòng tải lại.';

  static String formRequiredSkipMessage(String label) =>
      'Trường bắt buộc "$label" không thể bỏ qua.';

  static String formRequiredInputMessage(String label) =>
      'Vui lòng nhập "$label".';

  static String formPreparedStatusMessage(int revision) =>
      'Đã chuẩn bị dữ liệu hợp lệ (phiên bản $revision).';

  static const String formDatePlaceholder = 'YYYY-MM-DD';
  static const String formDateRangeStartLabel = 'Từ ngày';
  static const String formDateRangeEndLabel = 'Đến ngày (tùy chọn)';

  static String formInvalidDateMessage(String label) =>
      'Ngày "$label" phải đúng định dạng YYYY-MM-DD hợp lệ.';

  static String formInvalidDateRangeMessage(String label) =>
      'Khoảng thời gian "$label" không hợp lệ.';

  static const String formSelectPlaceholder = 'Chọn một tùy chọn';
  static const String formPickerConfirm = 'Xong';
  static const String formPickerCancel = 'Hủy';
  static const String formDatePickerTooltip = 'Chọn ngày';

  // Account epoch demo labels
  static const String accountSignedOut = 'Chưa đăng nhập';
  static const String accountSignInDemo = 'Đăng nhập tài khoản mẫu';
  static const String accountSwitchDemo = 'Chuyển tài khoản mẫu';
  static const String accountSignOut = 'Đăng xuất & xóa phiên';

  // SafeAppError localization
  static const String errorUnauthenticated =
      'Phiên đăng nhập đã hết hạn hoặc chưa xác minh email.';
  static const String errorVersionConflict =
      'Dữ liệu đã thay đổi ở nơi khác, vui lòng tải lại.';
  static const String errorRateLimited =
      'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.';
  static const String errorUnknown =
      'Đã xảy ra lỗi ngoài dự kiến, vui lòng thử lại.';

  String errorForCode(String code) {
    switch (code) {
      case 'UNAUTHENTICATED':
        return errorUnauthenticated;
      case 'VERSION_CONFLICT':
        return errorVersionConflict;
      case 'RATE_LIMITED':
        return errorRateLimited;
      default:
        return errorUnknown;
    }
  }
}

abstract final class AzyncLocalizations {
  static const AzyncLocalizationsVi vi = AzyncLocalizationsVi();
  static const LocalizationsDelegate<AzyncLocalizationsVi> delegate =
      _AzyncLocalizationsDelegate();

  static AzyncLocalizationsVi of(BuildContext context) {
    return Localizations.of<AzyncLocalizationsVi>(
          context,
          AzyncLocalizationsVi,
        ) ??
        vi;
  }
}

class _AzyncLocalizationsDelegate
    extends LocalizationsDelegate<AzyncLocalizationsVi> {
  const _AzyncLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) =>
      locale.languageCode == 'vi' || locale.languageCode == 'en';

  @override
  Future<AzyncLocalizationsVi> load(Locale locale) async =>
      AzyncLocalizations.vi;

  @override
  bool shouldReload(
    covariant LocalizationsDelegate<AzyncLocalizationsVi> old,
  ) =>
      false;
}
