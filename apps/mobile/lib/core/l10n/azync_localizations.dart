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

  // Extended Auth (`LS-E01`, `LS-E02`, `LS-E04`)
  static const String authNameLabel = 'Họ và tên';
  static const String authEmailHint = 'ten@example.com';
  static const String authPasswordHint = 'Tối thiểu 8 ký tự';
  static const String authForgotPasswordCta = 'Quên mật khẩu?';
  static const String authGoToSignUpCta = 'Chưa có tài khoản? Đăng ký';
  static const String authGoToSignInCta = 'Đã có tài khoản? Đăng nhập';
  static const String authBackToSignInCta = 'Quay lại đăng nhập';
  static const String authInvalidEmailError = 'Email chưa đúng định dạng.';
  static const String authPasswordTooShortError =
      'Mật khẩu cần tối thiểu 8 ký tự.';
  static const String authNameRequiredError = 'Vui lòng nhập họ và tên.';
  static const String authVerificationTitle = 'Xác minh email';
  static const String authVerificationHeadline = 'Kiểm tra hộp thư của bạn';
  static String authVerificationMessage(String email) =>
      'Chúng tôi đã gửi liên kết xác minh tới $email. Vui lòng xác minh trước khi đăng nhập.';
  static const String authVerificationTokenLabel =
      'Mã xác minh (dev/thủ công)';
  static const String authVerifyTokenCta = 'Xác minh ngay';
  static const String authVerificationSuccessNotice =
      'Email đã được xác minh. Bạn có thể đăng nhập ngay.';
  static const String authSignInFailedError =
      'Email hoặc mật khẩu chưa đúng, hoặc tài khoản chưa xác minh email.';

  // Extended Onboarding (`LS-E03`, `A04`)
  static String onboardingStepProgress(int current, int total) =>
      'Bước $current/$total';
  static const String onboardingGoalHeadline = 'Mục tiêu nghề nghiệp';
  static const String onboardingGoalSubtitle =
      'Cho Azync biết vị trí và cấp bậc bạn đang hướng tới.';
  static const String onboardingTargetRoleLabel = 'Vị trí mục tiêu';
  static const String onboardingTargetRoleHint =
      'Ví dụ: Flutter Developer Intern';
  static const String onboardingLevelLabel = 'Cấp bậc hiện tại';
  static const String onboardingLevelIntern = 'Thực tập sinh (Intern)';
  static const String onboardingLevelFresher = 'Mới tốt nghiệp (Fresher)';
  static const String onboardingLevelJunior = 'Junior';
  static const String onboardingLocationLabel = 'Khu vực mong muốn';
  static const String onboardingLocationHint = 'Ví dụ: TP. Hồ Chí Minh';
  static const String onboardingContextHeadline = 'Kinh nghiệm & kỹ năng';
  static const String onboardingContextSubtitle =
      'Thêm kỹ năng chính để hệ thống gợi ý cơ hội phù hợp hơn.';
  static const String onboardingSkillsLabel =
      'Kỹ năng (cách nhau bằng dấu phẩy)';
  static const String onboardingSkillsHint = 'Ví dụ: Flutter, Dart, REST API';
  static const String onboardingSummaryNoteLabel = 'Ghi chú thêm (tùy chọn)';
  static const String onboardingSummaryNoteHint =
      'Mục tiêu ngắn hạn hoặc dự án nổi bật';
  static const String onboardingAgentPromptHeadline = 'Làm quen với Trợ lý AI';
  static const String onboardingAgentPromptSubtitle =
      'Bạn có muốn thiết lập tiêu chí tìm việc nháp cho Agent ngay bây giờ? Không có tác vụ tự động nào được chạy lúc này.';
  static const String onboardingAgentSetupTitle = 'Thiết lập tiêu chí Agent';
  static const String onboardingAgentSetupSubtitle =
      'Lưu nháp tiêu chí tìm việc. Bạn có thể chỉnh sửa và bật lịch chạy sau.';
  static const String onboardingDailyTimeLabel =
      'Giờ gợi ý hằng ngày (HH:mm)';
  static const String onboardingDailyTimeHint = '08:30';
  static const String onboardingDailyTimeInvalidError =
      'Giờ phải theo định dạng HH:mm (ví dụ 08:30).';
  static const String onboardingScheduleDraftConsentLabel =
      'Lưu nháp bật lịch nhắc hằng ngày';
  static const String onboardingSaveDraftCta = 'Lưu tiêu chí nháp';
  static const String onboardingNotificationHeadline =
      'Nhận thông báo kịp thời';
  static const String onboardingNotificationSubtitle =
      'Bật thông báo để nhận cập nhật khi có kết quả phân tích hồ sơ hoặc nhắc việc làm mới.';
  static const String onboardingNotificationAllowCta = 'Cho phép thông báo';
  static const String onboardingReadyHeadline = 'Mọi thứ đã sẵn sàng';
  static const String onboardingReadySubtitle =
      'Hồ sơ của bạn đã được đồng bộ. Bắt đầu khám phá không gian nghề nghiệp Azync.';
  static const String onboardingDiscardTitle = 'Bỏ thay đổi chưa lưu?';
  static const String onboardingDiscardMessage =
      'Bạn có thông tin đang nhập dở. Rời khỏi màn hình sẽ không lưu thay đổi này.';
  static const String onboardingDiscardConfirm = 'Rời khỏi';
  static const String onboardingDiscardCancel = 'Tiếp tục nhập';

  // Extended Settings (`LS-P06`)
  static const String settingsPushLabel = 'Thông báo đẩy';
  static const String settingsPushOsGranted = 'Quyền hệ thống: Đã cấp';
  static const String settingsPushOsDenied = 'Quyền hệ thống: Chưa cấp';
  static const String settingsPushConsentLabel = 'Nhận thông báo từ Azync';
  static const String settingsPushRequestCta = 'Cấp quyền thông báo';
  static const String settingsAgentLinkLabel = 'Quản lý Trợ lý Agent';
  static const String settingsAccountSection = 'Tài khoản';
  static const String settingsAppearanceSection = 'Hiển thị & Ngôn ngữ';
  static const String settingsSignOutConfirmTitle =
      'Đăng xuất khỏi thiết bị này?';
  static const String settingsSignOutConfirmMessage =
      'Lịch trình trên máy chủ vẫn được giữ nguyên. Bạn sẽ cần đăng nhập lại để tiếp tục.';
  static const String settingsDeleteAccountConfirmTitle =
      'Xóa vĩnh viễn tài khoản?';
  static const String settingsDeleteAccountConfirmMessage =
      'Hành động này sẽ xóa toàn bộ dữ liệu hồ sơ, lịch trình và phiên đăng nhập. Không thể hoàn tác.';
  static const String settingsDeleteTypeWordLabel =
      'Nhập XOA TAI KHOAN để xác nhận';
  static const String settingsDeleteTypeWordHint = 'XOA TAI KHOAN';
  static const String settingsDeleteConfirmCta = 'Xóa vĩnh viễn';
  static const String settingsOpenAccountSettingsCta = 'Cài đặt tài khoản';
  static const String authFetchDevTokenCta = 'Lấy mã xác minh mẫu (dev)';
  static const String authDevTokenUnavailableError =
      'Hộp thư mẫu dev không khả dụng trên môi trường này.';
  static const String authSignUpNameHint = 'Nguyễn Văn A';
  static const String authVerificationTokenHint = 'verif_...';

  // Router shell labels
  static const String routerTaskDetailTitle = 'Chi tiết tác vụ';
  static const String routerJobDetailTitle = 'Chi tiết việc làm';
  static const String routerAgentRunTitle = 'Nhật ký chạy Agent';
  static const String routerWorkspacePreviewTitle = 'Xem trước CV';
  static String routerItemIdLabel(String id) => 'Mã mục: $id';
  static String routerSignedInEpochLabel(String accountId, int epoch) =>
      'Tài khoản: $accountId (epoch $epoch)';
  static String routerSignedInUserLabel(String displayName, String email) =>
      '$displayName ($email)';
  static const String routerJobSampleTitle = 'Kỹ sư Flutter (Mẫu tổng hợp)';
  static const String routerJobSampleSubtitle =
      'TP. Hồ Chí Minh • Toàn thời gian';
  static const String routerAgentRunBtn = 'Mở nhật ký run-01';
  static const String routerWorkspacePreviewBtn = 'Xem trước CV mẫu';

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
  static const String errorNetworkOffline =
      'Không có kết nối mạng hoặc quá thời gian chờ, vui lòng thử lại.';
  static const String errorValidationFailed =
      'Thông tin nhập chưa hợp lệ, vui lòng kiểm tra lại.';
  static const String errorForbidden =
      'Tài khoản không có quyền thực hiện thao tác này hoặc đã bị khóa.';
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
      case 'VALIDATION_FAILED':
        return errorValidationFailed;
      case 'FORBIDDEN':
        return errorForbidden;
      case 'NETWORK_OFFLINE':
        return errorNetworkOffline;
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
