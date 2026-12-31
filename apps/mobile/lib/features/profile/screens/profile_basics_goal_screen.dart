import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/screens/profile_hub_screen.dart';

/// `LS-P02` Basics, Active Career Goal, Education & Links editor.
class ProfileBasicsGoalScreen extends StatefulWidget {
  const ProfileBasicsGoalScreen({
    super.key,
    required this.initialState,
    required this.onSave,
    this.conflictMessage,
    this.errorMessage,
    this.onReload,
  });

  final CareerProfileUiState initialState;
  final Future<bool> Function(ProfileBasicsFormData data) onSave;
  final String? conflictMessage;
  final String? errorMessage;
  final Future<void> Function()? onReload;

  @override
  State<ProfileBasicsGoalScreen> createState() =>
      _ProfileBasicsGoalScreenState();
}

class _ProfileBasicsGoalScreenState extends State<ProfileBasicsGoalScreen> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _fullNameController;
  late final TextEditingController _headlineController;
  late final TextEditingController _locationController;
  late final TextEditingController _contactEmailController;
  late final TextEditingController _phoneController;
  late final TextEditingController _targetRoleController;
  late final TextEditingController _schoolController;
  late final TextEditingController _majorController;
  late final TextEditingController _gradYearController;
  late final TextEditingController _portfolioController;

  late ProfileTargetLevel _targetLevel;
  late ProfileWorkMode _workMode;
  bool _isDirty = false;
  bool _isSaving = false;
  bool _allowPopOnce = false;
  bool _pendingReloadSync = false;

  @override
  void initState() {
    super.initState();
    final s = widget.initialState;
    _fullNameController = TextEditingController(text: s.fullName ?? '');
    _headlineController = TextEditingController(text: s.headline ?? '');
    _locationController = TextEditingController(text: s.location ?? '');
    _contactEmailController =
        TextEditingController(text: s.contactEmail ?? '');
    _phoneController = TextEditingController(text: s.phone ?? '');
    _targetRoleController =
        TextEditingController(text: s.goal?.targetRole ?? '');
    _schoolController = TextEditingController(text: s.school ?? '');
    _majorController = TextEditingController(text: s.major ?? '');
    _gradYearController = TextEditingController(
      text: s.graduationYear?.toString() ?? '',
    );
    _portfolioController = TextEditingController(text: s.portfolioUrl ?? '');
    _targetLevel = s.goal?.targetLevel ?? ProfileTargetLevel.intern;
    _workMode = s.goal?.preferredWorkMode ?? ProfileWorkMode.unknown;
  }

  @override
  void didUpdateWidget(covariant ProfileBasicsGoalScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    final reloadCompleted = _pendingReloadSync &&
        !widget.initialState.isLoading &&
        widget.conflictMessage == null &&
        widget.errorMessage == null;
    final versionChangedClean =
        widget.initialState.version != oldWidget.initialState.version &&
            !_isDirty;
    if (reloadCompleted || versionChangedClean) {
      final s = widget.initialState;
      _fullNameController.text = s.fullName ?? '';
      _headlineController.text = s.headline ?? '';
      _locationController.text = s.location ?? '';
      _contactEmailController.text = s.contactEmail ?? '';
      _phoneController.text = s.phone ?? '';
      _targetRoleController.text = s.goal?.targetRole ?? '';
      _schoolController.text = s.school ?? '';
      _majorController.text = s.major ?? '';
      _gradYearController.text = s.graduationYear?.toString() ?? '';
      _portfolioController.text = s.portfolioUrl ?? '';
      _targetLevel = s.goal?.targetLevel ?? ProfileTargetLevel.intern;
      _workMode = s.goal?.preferredWorkMode ?? ProfileWorkMode.unknown;
      _isDirty = false;
      _pendingReloadSync = false;
    }
  }

  Future<void> _handleReload() async {
    if (widget.onReload == null) return;
    setState(() => _pendingReloadSync = true);
    await widget.onReload!();
  }

  @override
  void dispose() {
    _fullNameController.dispose();
    _headlineController.dispose();
    _locationController.dispose();
    _contactEmailController.dispose();
    _phoneController.dispose();
    _targetRoleController.dispose();
    _schoolController.dispose();
    _majorController.dispose();
    _gradYearController.dispose();
    _portfolioController.dispose();
    super.dispose();
  }

  void _markDirty() {
    if (!_isDirty) {
      setState(() => _isDirty = true);
    }
  }

  Future<void> _pickLevel() async {
    final picked = await showAzyncAdaptiveOptionPicker<ProfileTargetLevel>(
      context: context,
      title: AzyncLocalizationsVi.profileTargetLevelLabel,
      options: ProfileTargetLevel.values,
      labelBuilder: (v) => v.labelVi,
      initialValue: _targetLevel,
    );
    if (picked != null && picked != _targetLevel) {
      setState(() {
        _targetLevel = picked;
        _isDirty = true;
      });
    }
  }

  Future<void> _pickWorkMode() async {
    final picked = await showAzyncAdaptiveOptionPicker<ProfileWorkMode>(
      context: context,
      title: AzyncLocalizationsVi.profileWorkModeLabel,
      options: ProfileWorkMode.values,
      labelBuilder: (v) => v.labelVi,
      initialValue: _workMode,
    );
    if (picked != null && picked != _workMode) {
      setState(() {
        _workMode = picked;
        _isDirty = true;
      });
    }
  }

  Future<void> _handleSave() async {
    if (_isSaving) return;
    if (!(_formKey.currentState?.validate() ?? true)) return;

    setState(() => _isSaving = true);
    final gradYear = int.tryParse(_gradYearController.text.trim());
    final data = ProfileBasicsFormData(
      fullName: _fullNameController.text.trim(),
      headline: _nullableText(_headlineController.text),
      location: _nullableText(_locationController.text),
      contactEmail: _nullableText(_contactEmailController.text),
      phone: _nullableText(_phoneController.text),
      school: _nullableText(_schoolController.text),
      major: _nullableText(_majorController.text),
      graduationYear: gradYear,
      portfolioUrl: _nullableText(_portfolioController.text),
      targetRole: _targetRoleController.text.trim(),
      targetLevel: _targetLevel,
      preferredWorkMode: _workMode,
    );
    final ok = await widget.onSave(data);
    if (!mounted) return;
    setState(() {
      _isSaving = false;
      if (ok) {
        _isDirty = false;
      }
    });
  }

  String? _nullableText(String raw) {
    final trimmed = raw.trim();
    return trimmed.isEmpty ? null : trimmed;
  }

  Future<void> _handlePopInvoked(bool didPop, Object? result) async {
    if (didPop || !_isDirty || _isSaving) return;
    final discard = await showAzyncAdaptiveConfirmDialog(
      context: context,
      title: AzyncLocalizationsVi.profileDiscardTitle,
      message: AzyncLocalizationsVi.profileDiscardMessage,
      confirmLabel: AzyncLocalizationsVi.profileDiscardConfirm,
      cancelLabel: AzyncLocalizationsVi.profileDiscardCancel,
      isDestructive: true,
    );
    if (discard && mounted) {
      setState(() {
        _allowPopOnce = true;
        _isDirty = false;
      });
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final horizontalMargin = AzyncComponentTokens.horizontalMarginForWidth(
      MediaQuery.sizeOf(context).width,
    );
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );
    final keyboardBottom = MediaQuery.viewInsetsOf(context).bottom;

    return PopScope(
      canPop: _allowPopOnce || (!_isDirty && !_isSaving),
      onPopInvokedWithResult: _handlePopInvoked,
      child: Scaffold(
        key: const Key('profile_basics_screen_root'),
        appBar: const AzyncAdaptiveAppBar(
          title: Text(AzyncLocalizationsVi.profileBasicsTitle),
        ),
        body: SafeArea(
          child: Form(
            key: _formKey,
            child: SingleChildScrollView(
              padding: EdgeInsets.fromLTRB(
                horizontalMargin,
                AzyncPrimitiveTokens.space16,
                horizontalMargin,
                AzyncPrimitiveTokens.space24 + keyboardBottom,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: <Widget>[
                  if (widget.conflictMessage != null) ...<Widget>[
                    ProfileStatusBanner(
                      key: const Key('profile_conflict_banner'),
                      message: widget.conflictMessage!,
                      background: semantic.statusWarningContainer,
                      foreground: semantic.statusWarning,
                      actionLabel: AzyncLocalizationsVi.profileErrorRetry,
                      onAction: widget.onReload == null ? null : _handleReload,
                      minTarget: minTarget,
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                  ],
                  if (widget.errorMessage != null) ...<Widget>[
                    ProfileStatusBanner(
                      key: const Key('profile_error_banner'),
                      message: widget.errorMessage!,
                      background: semantic.statusErrorContainer,
                      foreground: semantic.statusError,
                      actionLabel: AzyncLocalizationsVi.profileErrorRetry,
                      onAction: widget.onReload == null ? null : _handleReload,
                      minTarget: minTarget,
                    ),
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                  ],
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileFullNameLabel,
                    requiredField: true,
                    child: TextFormField(
                      key: const Key('profile_full_name_field'),
                      controller: _fullNameController,
                      onChanged: (_) => _markDirty(),
                      validator: (v) {
                        if ((v ?? '').trim().isEmpty) {
                          return AzyncLocalizationsVi.formRequiredInputMessage(
                            AzyncLocalizationsVi.profileFullNameLabel,
                          );
                        }
                        return null;
                      },
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileFullNameHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileHeadlineLabel,
                    child: TextFormField(
                      key: const Key('profile_headline_field'),
                      controller: _headlineController,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileHeadlineHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileLocationLabel,
                    child: TextFormField(
                      key: const Key('profile_location_field'),
                      controller: _locationController,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileLocationHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileContactEmailLabel,
                    child: TextFormField(
                      key: const Key('profile_contact_email_field'),
                      controller: _contactEmailController,
                      keyboardType: TextInputType.emailAddress,
                      onChanged: (_) => _markDirty(),
                      validator: (v) {
                        final trimmed = (v ?? '').trim();
                        if (trimmed.isEmpty) return null;
                        final emailRegex = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');
                        if (!emailRegex.hasMatch(trimmed)) {
                          return AzyncLocalizationsVi
                              .profileContactEmailInvalidError;
                        }
                        return null;
                      },
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileContactEmailHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profilePhoneLabel,
                    child: TextFormField(
                      key: const Key('profile_phone_field'),
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profilePhoneHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space24),
                  Text(
                    AzyncLocalizationsVi.profileGoalSectionTitle,
                    style: textTheme.titleMedium,
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space12),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileTargetRoleLabel,
                    requiredField: true,
                    child: TextFormField(
                      key: const Key('profile_target_role_field'),
                      controller: _targetRoleController,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileTargetRoleHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileTargetLevelLabel,
                    child: _PickerTile(
                      tileKey: const Key('profile_target_level_picker'),
                      valueText: _targetLevel.labelVi,
                      minTarget: minTarget,
                      onTap: _pickLevel,
                      semantic: semantic,
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileWorkModeLabel,
                    child: _PickerTile(
                      tileKey: const Key('profile_work_mode_picker'),
                      valueText: _workMode.labelVi,
                      minTarget: minTarget,
                      onTap: _pickWorkMode,
                      semantic: semantic,
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space24),
                  Text(
                    AzyncLocalizationsVi.profileEducationSection,
                    style: textTheme.titleMedium,
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space12),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileSchoolLabel,
                    child: TextFormField(
                      key: const Key('profile_school_field'),
                      controller: _schoolController,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileSchoolHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileMajorLabel,
                    child: TextFormField(
                      key: const Key('profile_major_field'),
                      controller: _majorController,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profileMajorHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profileGraduationYearLabel,
                    child: TextFormField(
                      key: const Key('profile_graduation_year_field'),
                      controller: _gradYearController,
                      keyboardType: TextInputType.number,
                      onChanged: (_) => _markDirty(),
                      validator: (v) {
                        final trimmed = (v ?? '').trim();
                        if (trimmed.isEmpty) return null;
                        final parsed = int.tryParse(trimmed);
                        if (parsed == null || parsed < 1970 || parsed > 2040) {
                          return AzyncLocalizationsVi
                              .profileGraduationYearInvalidError;
                        }
                        return null;
                      },
                      decoration: const InputDecoration(
                        hintText:
                            AzyncLocalizationsVi.profileGraduationYearHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space16),
                  AzyncLabeledField(
                    label: AzyncLocalizationsVi.profilePortfolioUrlLabel,
                    child: TextFormField(
                      key: const Key('profile_portfolio_url_field'),
                      controller: _portfolioController,
                      keyboardType: TextInputType.url,
                      onChanged: (_) => _markDirty(),
                      decoration: const InputDecoration(
                        hintText: AzyncLocalizationsVi.profilePortfolioUrlHint,
                      ),
                    ),
                  ),
                  const SizedBox(height: AzyncPrimitiveTokens.space24),
                  ConstrainedBox(
                    constraints: BoxConstraints(minHeight: minTarget),
                    child: FilledButton(
                      key: const Key('profile_basics_save_btn'),
                      onPressed: _isSaving ? null : _handleSave,
                      child: _isSaving
                          ? const AzyncAdaptiveSpinner(size: 20)
                          : const Text(AzyncLocalizationsVi.profileSaveCta),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _PickerTile extends StatelessWidget {
  const _PickerTile({
    required this.tileKey,
    required this.valueText,
    required this.minTarget,
    required this.onTap,
    required this.semantic,
  });

  final Key tileKey;
  final String valueText;
  final double minTarget;
  final VoidCallback onTap;
  final AzyncSemanticColors semantic;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      key: tileKey,
      borderRadius: BorderRadius.circular(AzyncComponentTokens.inputRadius),
      onTap: onTap,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minHeight: minTarget > AzyncComponentTokens.inputMinHeight
              ? minTarget
              : AzyncComponentTokens.inputMinHeight,
        ),
        child: Container(
          padding: const EdgeInsets.symmetric(
            horizontal: AzyncPrimitiveTokens.space16,
            vertical: AzyncPrimitiveTokens.space12,
          ),
          decoration: BoxDecoration(
            color: semantic.surfaceCard,
            borderRadius:
                BorderRadius.circular(AzyncComponentTokens.inputRadius),
            border: Border.all(
              color: semantic.borderControl,
              width: AzyncComponentTokens.hairlineBorderWidth,
            ),
          ),
          child: Row(
            children: <Widget>[
              Expanded(child: Text(valueText)),
              Icon(Icons.expand_more, color: semantic.textSecondary),
            ],
          ),
        ),
      ),
    );
  }
}
