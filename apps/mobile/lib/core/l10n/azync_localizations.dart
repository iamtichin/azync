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

  // Career Profile (`LS-P01`–`LS-P05`)
  static const String profileHubTitle = 'Hồ sơ nghề nghiệp';
  static const String profileCompletenessTitle = 'Độ hoàn thiện hồ sơ';
  static String profileCompletenessPercent(int percent) => '$percent%';
  static const String profileMissingChecklistLabel =
      'Cần bổ sung để sẵn sàng:';
  static const String profileMissingFullName = 'Họ và tên';
  static const String profileMissingGoal = 'Mục tiêu nghề nghiệp';
  static const String profileMissingSkills = 'Ít nhất 3 kỹ năng';
  static const String profileMissingEvidence =
      'Ít nhất 1 dự án hoặc kinh nghiệm';
  static const String profileCompletenessReady =
      'Hồ sơ đã đủ thông tin cốt lõi cho gợi ý việc làm và CV.';
  static const String profileGoalSectionTitle = 'Mục tiêu nghề nghiệp';
  static const String profileGoalEmpty = 'Chưa thiết lập mục tiêu nghề nghiệp';
  static const String profileBasicsSectionTitle = 'Thông tin cơ bản & Học vấn';
  static const String profileSkillsSectionTitle = 'Kỹ năng & Minh chứng';
  static const String profileProjectsSectionTitle = 'Dự án cá nhân';
  static const String profileExperiencesSectionTitle = 'Kinh nghiệm làm việc';
  static const String profileSettingsActionTooltip = 'Cài đặt tài khoản';
  static const String profileEditAction = 'Chỉnh sửa';
  static const String profileAddAction = 'Thêm mới';
  static const String profileViewAllAction = 'Xem chi tiết';
  static String profileItemsCount(int count) => '$count mục';
  static const String profileUnknownValue = 'Chưa rõ';
  static const String profileErrorRetry = 'Thử lại';
  static const String profileConflictBanner =
      'Hồ sơ đã được cập nhật ở nơi khác, vui lòng tải lại trước khi lưu.';
  static const String profileSaveSuccessNotice = 'Đã lưu hồ sơ thành công.';

  static const String profileBasicsTitle = 'Thông tin cơ bản & Mục tiêu';
  static const String profileFullNameLabel = 'Họ và tên';
  static const String profileFullNameHint = 'Ví dụ: Nguyễn Văn A';
  static const String profileHeadlineLabel = 'Giới thiệu ngắn';
  static const String profileHeadlineHint =
      'Ví dụ: Sinh viên năm 4 chuyên ngành Kỹ thuật phần mềm';
  static const String profileLocationLabel = 'Khu vực sinh sống';
  static const String profileLocationHint = 'Ví dụ: TP. Hồ Chí Minh';
  static const String profileTargetRoleLabel = 'Vị trí mục tiêu';
  static const String profileTargetRoleHint =
      'Ví dụ: Flutter Developer Intern';
  static const String profileTargetLevelLabel = 'Cấp bậc mục tiêu';
  static const String profileWorkModeLabel = 'Hình thức làm việc ưu tiên';
  static const String profileEducationSection = 'Học vấn & Liên kết';
  static const String profileSchoolLabel = 'Trường / Tổ chức đào tạo';
  static const String profileSchoolHint = 'Ví dụ: ĐH Bách Khoa TP.HCM';
  static const String profileMajorLabel = 'Chuyên ngành';
  static const String profileMajorHint = 'Ví dụ: Khoa học máy tính';
  static const String profileGraduationYearLabel = 'Năm tốt nghiệp dự kiến';
  static const String profileGraduationYearHint = 'Ví dụ: 2027';
  static const String profilePortfolioUrlLabel = 'Liên kết Portfolio / GitHub';
  static const String profilePortfolioUrlHint = 'https://github.com/username';
  static const String profileSaveCta = 'Lưu thay đổi';
  static const String profileDiscardTitle = 'Bỏ thay đổi chưa lưu?';
  static const String profileDiscardMessage =
      'Bạn có chỉnh sửa chưa lưu. Rời khỏi màn hình sẽ làm mất các thay đổi này.';
  static const String profileDiscardConfirm = 'Rời khỏi';
  static const String profileDiscardCancel = 'Tiếp tục chỉnh sửa';
  static const String profileLevelIntern = 'Thực tập sinh (Intern)';
  static const String profileLevelFresher = 'Mới tốt nghiệp (Fresher)';
  static const String profileLevelJunior = 'Junior';
  static const String profileLevelMid = 'Middle';
  static const String profileLevelUnknown = 'Chưa rõ';
  static const String profileWorkModeOnsite = 'Tại văn phòng (Onsite)';
  static const String profileWorkModeHybrid = 'Kết hợp (Hybrid)';
  static const String profileWorkModeRemote = 'Từ xa (Remote)';
  static const String profileWorkModeUnknown = 'Chưa rõ';

  static const String profileSkillsTitle = 'Kỹ năng & Minh chứng';
  static const String profileSkillsEmptyTitle = 'Chưa có kỹ năng nào';
  static const String profileSkillsEmptySubtitle =
      'Thêm ít nhất 3 kỹ năng chính và liên kết với dự án hoặc kinh nghiệm để tăng độ tin cậy.';
  static const String profileSkillNameLabel = 'Tên kỹ năng';
  static const String profileSkillNameHint = 'Ví dụ: Flutter, Dart, PostgreSQL';
  static const String profileSkillProficiencyLabel = 'Mức độ thành thạo';
  static const String profileProficiencyBeginner = 'Cơ bản';
  static const String profileProficiencyIntermediate = 'Trung bình';
  static const String profileProficiencyAdvanced = 'Thành thạo';
  static const String profileProficiencyUnknown = 'Chưa rõ';
  static const String profileSkillEvidenceLabel =
      'Liên kết minh chứng (Dự án / Kinh nghiệm)';
  static const String profileSkillEvidenceEmpty =
      'Chưa có dự án hoặc kinh nghiệm để liên kết.';
  static const String profileSkillAddCta = 'Thêm kỹ năng';
  static const String profileSkillSaveCta = 'Lưu kỹ năng';
  static const String profileDeleteCta = 'Xóa';

  static const String profileProjectsTitle = 'Dự án cá nhân';
  static const String profileProjectsEmptyTitle = 'Chưa có dự án nào';
  static const String profileProjectsEmptySubtitle =
      'Dự án học tập hoặc cá nhân giúp chứng minh kỹ năng ngay cả khi bạn chưa đi làm.';
  static const String profileProjectNameLabel = 'Tên dự án';
  static const String profileProjectNameHint =
      'Ví dụ: Ứng dụng quản lý chi tiêu Flutter';
  static const String profileProjectRoleLabel = 'Vai trò của bạn';
  static const String profileProjectRoleHint = 'Ví dụ: Mobile Developer';
  static const String profileProjectContributionLabel = 'Đóng góp cá nhân';
  static const String profileProjectContributionHint =
      'Mô tả ngắn gọn phần việc bạn trực tiếp thực hiện';
  static const String profileProjectTechTagsLabel =
      'Công nghệ sử dụng (cách nhau bằng dấu phẩy)';
  static const String profileProjectTechTagsHint =
      'Ví dụ: Flutter, Riverpod, REST API';
  static const String profileProjectRepoUrlLabel =
      'Liên kết mã nguồn / Demo (tùy chọn)';
  static const String profileProjectRepoUrlHint = 'https://github.com/...';
  static const String profileStartDateLabel = 'Ngày bắt đầu';
  static const String profileEndDateLabel = 'Ngày kết thúc (tùy chọn)';
  static const String profilePickDateHint = 'Chọn ngày (YYYY-MM-DD)';
  static const String profileClearDateTooltip = 'Xóa ngày';
  static const String profileProjectAddCta = 'Thêm dự án';
  static const String profileProjectSaveCta = 'Lưu dự án';

  static const String profileExperiencesTitle = 'Kinh nghiệm làm việc';
  static const String profileExperiencesEmptyTitle =
      'Chưa có kinh nghiệm — hoàn toàn bình thường!';
  static const String profileExperiencesEmptySubtitle =
      'Mục này không bắt buộc đối với Thực tập sinh hoặc Fresher. Bạn có thể dùng Dự án cá nhân để chứng minh năng lực.';
  static const String profileExperienceOrgLabel = 'Công ty / Tổ chức';
  static const String profileExperienceOrgHint =
      'Ví dụ: CLB Công nghệ / Công ty ABC';
  static const String profileExperienceTitleLabel = 'Vị trí đảm nhiệm';
  static const String profileExperienceTitleHint =
      'Ví dụ: Thực tập sinh Mobile';
  static const String profileExperienceSummaryLabel = 'Mô tả công việc';
  static const String profileExperienceSummaryHint =
      'Những đầu việc và kết quả bạn đã tham gia';
  static const String profileExperienceAddCta = 'Thêm kinh nghiệm';
  static const String profileExperienceSaveCta = 'Lưu kinh nghiệm';

  // Jobs (`LS-J01`–`LS-J02`)
  static const String jobsFeedTitle = 'Việc làm';
  static const String jobsSearchHint = 'Tìm vị trí, công ty, kỹ năng...';
  static const String jobsSearchClearTooltip = 'Xóa từ khóa tìm kiếm';
  static const String jobsFilterAll = 'Tất cả';
  static const String jobsFilterSaved = 'Đã lưu';
  static const String jobsFilterRemote = 'Remote';
  static const String jobsFilterHybrid = 'Hybrid';
  static const String jobsFilterOnsite = 'Onsite';
  static const String jobsDbOnlyNote =
      'Chỉ tìm trong dữ liệu đã lưu trên máy chủ, không tự động quét web.';
  static const String jobsEmptyTitle = 'Chưa có việc làm phù hợp';
  static const String jobsEmptySubtitle =
      'Thử xóa bộ lọc hoặc quay lại sau khi dữ liệu việc làm được cập nhật.';
  static const String jobsFilteredEmptyTitle = 'Không tìm thấy kết quả';
  static const String jobsFilteredEmptySubtitle =
      'Thử từ khóa khác hoặc bỏ bớt bộ lọc hiện tại.';
  static const String jobsClearFiltersCta = 'Xóa bộ lọc';
  static const String jobsStatusActive = 'Đang tuyển';
  static const String jobsStatusExpired = 'Đã hết hạn';
  static const String jobsSaveTooltip = 'Lưu việc làm';
  static const String jobsUnsaveTooltip = 'Bỏ lưu việc làm';
  static const String jobsMatchStaleNote = 'Cần đánh giá lại';

  static const String jobDetailTitle = 'Chi tiết việc làm';
  static const String jobDetailSalaryLabel = 'Mức lương';
  static const String jobDetailLocationLabel = 'Địa điểm';
  static const String jobDetailWorkModeLabel = 'Hình thức';
  static const String jobDetailDeadlineLabel = 'Hạn nộp';
  static const String jobDetailUnknownValue = 'Chưa rõ';
  static const String jobDetailDescriptionSection = 'Mô tả công việc';
  static const String jobDetailRequirementsSection = 'Yêu cầu';
  static const String jobDetailBenefitsSection = 'Quyền lợi';
  static const String jobDetailProvenanceSection = 'Nguồn dữ liệu';
  static String jobDetailSourceLabel(String sourceKey) => 'Nguồn: $sourceKey';
  static String jobDetailFetchedAtLabel(String fetchedAt) =>
      'Cập nhật: $fetchedAt';
  static const String jobDetailSaveCta = 'Lưu việc làm';
  static const String jobDetailSavedCta = 'Đã lưu';
  static const String jobDetailOpenSourceCta = 'Mở tin gốc';
  static const String jobDetailExternalNotice =
      'Mở liên kết ngoài chỉ để tham khảo, hệ thống không tự đánh dấu đã ứng tuyển.';
  static const String profileContactEmailLabel = 'Email liên hệ (tùy chọn)';
  static const String profileContactEmailHint = 'ten@example.com';
  static const String profileContactEmailInvalidError =
      'Email liên hệ chưa đúng định dạng.';
  static const String profilePhoneLabel = 'Số điện thoại (tùy chọn)';
  static const String profilePhoneHint = '09xx xxx xxx';
  static const String profileGraduationYearInvalidError =
      'Năm tốt nghiệp phải từ 1970 đến 2040.';
  static const String profileDateRangeInvalidError =
      'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.';
  static const String jobsFilterLocation = 'Địa điểm';
  static const String jobsFilterLocationAll = 'Tất cả địa điểm';
  static const String jobsSearchSemanticsLabel = 'Tìm kiếm việc làm';
  static const String jobsMatchTierHigh = 'Phù hợp cao';
  static const String jobsMatchTierMedium = 'Phù hợp vừa';
  static const String jobsMatchTierLow = 'Phù hợp thấp';
  static const String jobsMatchTierStretch = 'Thử sức';
  static const String jobsMatchTierUnknown = 'Chưa rõ mức độ phù hợp';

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
