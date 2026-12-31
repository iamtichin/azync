import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/screens/profile_hub_screen.dart';

/// `LS-P05` Experiences list & add/edit screen (explicitly optional for Interns/Freshers).
class ProfileExperiencesScreen extends StatelessWidget {
  const ProfileExperiencesScreen({
    super.key,
    required this.experiences,
    required this.onSaveExperience,
    this.onDeleteExperience,
    this.isSaving = false,
    this.conflictMessage,
    this.errorMessage,
    this.onReload,
  });

  final List<ProfileExperienceUi> experiences;
  final Future<void> Function(ProfileExperienceUi experience) onSaveExperience;
  final Future<void> Function(String experienceId)? onDeleteExperience;
  final bool isSaving;
  final String? conflictMessage;
  final String? errorMessage;
  final Future<void> Function()? onReload;

  Future<void> _openEditor(
    BuildContext context, {
    ProfileExperienceUi? existing,
  }) async {
    final saved = await showAzyncAdaptiveBottomSheet<ProfileExperienceUi>(
      context: context,
      builder: (_) => _ExperienceEditorSheet(existing: existing),
    );
    if (saved != null) {
      await onSaveExperience(saved);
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

    return Scaffold(
      key: const Key('profile_experiences_screen_root'),
      appBar: AzyncAdaptiveAppBar(
        title: const Text(AzyncLocalizationsVi.profileExperiencesTitle),
        actions: <Widget>[
          ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: minTarget,
              minHeight: minTarget,
            ),
            child: IconButton(
              key: const Key('profile_experience_add_btn'),
              tooltip: AzyncLocalizationsVi.profileExperienceAddCta,
              onPressed: isSaving ? null : () => _openEditor(context),
              icon: const Icon(Icons.add),
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: <Widget>[
            if (conflictMessage != null)
              Padding(
                padding: EdgeInsets.fromLTRB(
                  horizontalMargin,
                  AzyncPrimitiveTokens.space12,
                  horizontalMargin,
                  0,
                ),
                child: ProfileStatusBanner(
                  key: const Key('profile_conflict_banner'),
                  message: conflictMessage!,
                  background: semantic.statusWarningContainer,
                  foreground: semantic.statusWarning,
                  actionLabel: AzyncLocalizationsVi.profileErrorRetry,
                  onAction: onReload,
                  minTarget: minTarget,
                ),
              ),
            if (errorMessage != null)
              Padding(
                padding: EdgeInsets.fromLTRB(
                  horizontalMargin,
                  AzyncPrimitiveTokens.space12,
                  horizontalMargin,
                  0,
                ),
                child: ProfileStatusBanner(
                  key: const Key('profile_error_banner'),
                  message: errorMessage!,
                  background: semantic.statusErrorContainer,
                  foreground: semantic.statusError,
                  actionLabel: AzyncLocalizationsVi.profileErrorRetry,
                  onAction: onReload,
                  minTarget: minTarget,
                ),
              ),
            Expanded(
              child: experiences.isEmpty
            ? SingleChildScrollView(
                padding: EdgeInsets.all(horizontalMargin),
                child: Card(
                  key: const Key('profile_experiences_empty'),
                  child: Padding(
                    padding: const EdgeInsets.all(AzyncPrimitiveTokens.space20),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        Text(
                          AzyncLocalizationsVi.profileExperiencesEmptyTitle,
                          style: textTheme.titleMedium,
                        ),
                        const SizedBox(height: AzyncPrimitiveTokens.space8),
                        Text(
                          AzyncLocalizationsVi.profileExperiencesEmptySubtitle,
                          style: textTheme.bodyMedium?.copyWith(
                            color: semantic.textSecondary,
                          ),
                        ),
                        const SizedBox(height: AzyncPrimitiveTokens.space16),
                        ConstrainedBox(
                          constraints: BoxConstraints(minHeight: minTarget),
                          child: OutlinedButton(
                            onPressed:
                                isSaving ? null : () => _openEditor(context),
                            child: const Text(
                              AzyncLocalizationsVi.profileExperienceAddCta,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              )
            : ListView.separated(
                padding: EdgeInsets.symmetric(
                  horizontal: horizontalMargin,
                  vertical: AzyncPrimitiveTokens.space16,
                ),
                itemCount: experiences.length,
                separatorBuilder: (_, _) =>
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                itemBuilder: (context, index) {
                  final exp = experiences[index];
                  return Card(
                    key: Key('profile_experience_card_${exp.id}'),
                    child: ListTile(
                      minVerticalPadding: AzyncPrimitiveTokens.space12,
                      title: Text(exp.title),
                      subtitle: Text(exp.organization),
                      trailing: onDeleteExperience != null
                          ? ConstrainedBox(
                              constraints: BoxConstraints(
                                minWidth: minTarget,
                                minHeight: minTarget,
                              ),
                              child: IconButton(
                                key: Key('profile_experience_delete_${exp.id}'),
                                tooltip: AzyncLocalizationsVi.profileDeleteCta,
                                onPressed: isSaving
                                    ? null
                                    : () => onDeleteExperience!(exp.id),
                                icon: Icon(
                                  Icons.delete_outline,
                                  color: semantic.statusError,
                                ),
                              ),
                            )
                          : null,
                      onTap: isSaving
                          ? null
                          : () => _openEditor(context, existing: exp),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ExperienceEditorSheet extends StatefulWidget {
  const _ExperienceEditorSheet({required this.existing});

  final ProfileExperienceUi? existing;

  @override
  State<_ExperienceEditorSheet> createState() => _ExperienceEditorSheetState();
}

class _ExperienceEditorSheetState extends State<_ExperienceEditorSheet> {
  late final TextEditingController _orgController;
  late final TextEditingController _titleController;
  late final TextEditingController _summaryController;
  String? _startDate;
  String? _endDate;
  String? _errorText;
  String? _dateErrorText;
  bool _isDirty = false;
  bool _allowPopOnce = false;

  @override
  void initState() {
    super.initState();
    final e = widget.existing;
    _orgController = TextEditingController(text: e?.organization ?? '');
    _titleController = TextEditingController(text: e?.title ?? '');
    _summaryController = TextEditingController(text: e?.summary ?? '');
    _startDate = e?.startDate;
    _endDate = e?.endDate;
  }

  @override
  void dispose() {
    _orgController.dispose();
    _titleController.dispose();
    _summaryController.dispose();
    super.dispose();
  }

  Future<void> _pickDate({required bool isStart}) async {
    final current = isStart ? _startDate : _endDate;
    final initial =
        current != null ? DateTime.tryParse(current) : DateTime.now();
    final picked = await showAzyncAdaptiveDatePicker(
      context: context,
      initialDate: initial,
      title: isStart
          ? AzyncLocalizationsVi.profileStartDateLabel
          : AzyncLocalizationsVi.profileEndDateLabel,
    );
    if (picked != null) {
      final y = picked.year.toString().padLeft(4, '0');
      final m = picked.month.toString().padLeft(2, '0');
      final d = picked.day.toString().padLeft(2, '0');
      setState(() {
        _isDirty = true;
        _dateErrorText = null;
        if (isStart) {
          _startDate = '$y-$m-$d';
        } else {
          _endDate = '$y-$m-$d';
        }
      });
    }
  }

  Future<void> _handlePopInvoked(bool didPop, Object? result) async {
    if (didPop || !_isDirty) return;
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

  void _submit() {
    final org = _orgController.text.trim();
    final title = _titleController.text.trim();
    if (org.isEmpty || title.isEmpty) {
      setState(() {
        _errorText = AzyncLocalizationsVi.formRequiredInputMessage(
          org.isEmpty
              ? AzyncLocalizationsVi.profileExperienceOrgLabel
              : AzyncLocalizationsVi.profileExperienceTitleLabel,
        );
      });
      return;
    }
    if (_startDate != null &&
        _endDate != null &&
        _endDate!.compareTo(_startDate!) < 0) {
      setState(() {
        _dateErrorText = AzyncLocalizationsVi.profileDateRangeInvalidError;
      });
      return;
    }
    final summary = _summaryController.text.trim();
    setState(() {
      _allowPopOnce = true;
      _isDirty = false;
    });
    Navigator.of(context).pop(
      ProfileExperienceUi(
        id: widget.existing?.id ??
            'exp_${DateTime.now().microsecondsSinceEpoch}',
        organization: org,
        title: title,
        summary: summary.isEmpty ? null : summary,
        startDate: _startDate,
        endDate: _endDate,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );

    return PopScope(
      canPop: _allowPopOnce || !_isDirty,
      onPopInvokedWithResult: _handlePopInvoked,
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          AzyncPrimitiveTokens.space20,
          AzyncPrimitiveTokens.space20,
          AzyncPrimitiveTokens.space20,
          AzyncPrimitiveTokens.space20 + MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Text(
              widget.existing == null
                  ? AzyncLocalizationsVi.profileExperienceAddCta
                  : AzyncLocalizationsVi.profileExperienceSaveCta,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileExperienceOrgLabel,
              requiredField: true,
              errorText: _errorText,
              child: TextFormField(
                key: const Key('profile_experience_org_field'),
                controller: _orgController,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileExperienceOrgHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileExperienceTitleLabel,
              requiredField: true,
              child: TextFormField(
                key: const Key('profile_experience_title_field'),
                controller: _titleController,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileExperienceTitleHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileExperienceSummaryLabel,
              child: TextFormField(
                key: const Key('profile_experience_summary_field'),
                controller: _summaryController,
                maxLines: 3,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileExperienceSummaryHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileStartDateLabel,
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: ConstrainedBox(
                      constraints: BoxConstraints(minHeight: minTarget),
                      child: OutlinedButton(
                        key: const Key('profile_experience_start_date_btn'),
                        onPressed: () => _pickDate(isStart: true),
                        child: Text(
                          _startDate ?? AzyncLocalizationsVi.profilePickDateHint,
                          style: TextStyle(
                            color: _startDate != null
                                ? semantic.textPrimary
                                : semantic.textMuted,
                          ),
                        ),
                      ),
                    ),
                  ),
                  if (_startDate != null) ...<Widget>[
                    const SizedBox(width: AzyncPrimitiveTokens.space8),
                    ConstrainedBox(
                      constraints: BoxConstraints(
                        minWidth: minTarget,
                        minHeight: minTarget,
                      ),
                      child: IconButton(
                        key: const Key(
                          'profile_experience_start_date_clear_btn',
                        ),
                        tooltip: AzyncLocalizationsVi.profileClearDateTooltip,
                        onPressed: () => setState(() {
                          _startDate = null;
                          _dateErrorText = null;
                          _isDirty = true;
                        }),
                        icon: const Icon(Icons.close),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileEndDateLabel,
              errorText: _dateErrorText,
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: ConstrainedBox(
                      constraints: BoxConstraints(minHeight: minTarget),
                      child: OutlinedButton(
                        key: const Key('profile_experience_end_date_btn'),
                        onPressed: () => _pickDate(isStart: false),
                        child: Text(
                          _endDate ?? AzyncLocalizationsVi.profilePickDateHint,
                          style: TextStyle(
                            color: _endDate != null
                                ? semantic.textPrimary
                                : semantic.textMuted,
                          ),
                        ),
                      ),
                    ),
                  ),
                  if (_endDate != null) ...<Widget>[
                    const SizedBox(width: AzyncPrimitiveTokens.space8),
                    ConstrainedBox(
                      constraints: BoxConstraints(
                        minWidth: minTarget,
                        minHeight: minTarget,
                      ),
                      child: IconButton(
                        key: const Key(
                          'profile_experience_end_date_clear_btn',
                        ),
                        tooltip: AzyncLocalizationsVi.profileClearDateTooltip,
                        onPressed: () => setState(() {
                          _endDate = null;
                          _dateErrorText = null;
                          _isDirty = true;
                        }),
                        icon: const Icon(Icons.close),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('profile_experience_save_btn'),
                onPressed: _submit,
                child: const Text(AzyncLocalizationsVi.profileExperienceSaveCta),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
