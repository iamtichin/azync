import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/screens/profile_hub_screen.dart';

/// `LS-P04` Projects list & add/edit screen.
class ProfileProjectsScreen extends StatelessWidget {
  const ProfileProjectsScreen({
    super.key,
    required this.projects,
    required this.onSaveProject,
    this.onDeleteProject,
    this.isSaving = false,
    this.conflictMessage,
    this.errorMessage,
    this.onReload,
  });

  final List<ProfileProjectUi> projects;
  final Future<void> Function(ProfileProjectUi project) onSaveProject;
  final Future<void> Function(String projectId)? onDeleteProject;
  final bool isSaving;
  final String? conflictMessage;
  final String? errorMessage;
  final Future<void> Function()? onReload;

  Future<void> _openEditor(
    BuildContext context, {
    ProfileProjectUi? existing,
  }) async {
    final saved = await showAzyncAdaptiveBottomSheet<ProfileProjectUi>(
      context: context,
      builder: (_) => _ProjectEditorSheet(existing: existing),
    );
    if (saved != null) {
      await onSaveProject(saved);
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
      key: const Key('profile_projects_screen_root'),
      appBar: AzyncAdaptiveAppBar(
        title: const Text(AzyncLocalizationsVi.profileProjectsTitle),
        actions: <Widget>[
          ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: minTarget,
              minHeight: minTarget,
            ),
            child: IconButton(
              key: const Key('profile_project_add_btn'),
              tooltip: AzyncLocalizationsVi.profileProjectAddCta,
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
              child: projects.isEmpty
            ? SingleChildScrollView(
                padding: EdgeInsets.all(horizontalMargin),
                child: Card(
                  key: const Key('profile_projects_empty'),
                  child: Padding(
                    padding: const EdgeInsets.all(AzyncPrimitiveTokens.space20),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        Text(
                          AzyncLocalizationsVi.profileProjectsEmptyTitle,
                          style: textTheme.titleMedium,
                        ),
                        const SizedBox(height: AzyncPrimitiveTokens.space8),
                        Text(
                          AzyncLocalizationsVi.profileProjectsEmptySubtitle,
                          style: textTheme.bodyMedium?.copyWith(
                            color: semantic.textSecondary,
                          ),
                        ),
                        const SizedBox(height: AzyncPrimitiveTokens.space16),
                        ConstrainedBox(
                          constraints: BoxConstraints(minHeight: minTarget),
                          child: FilledButton(
                            onPressed:
                                isSaving ? null : () => _openEditor(context),
                            child: const Text(
                              AzyncLocalizationsVi.profileProjectAddCta,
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
                itemCount: projects.length,
                separatorBuilder: (_, _) =>
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                itemBuilder: (context, index) {
                  final project = projects[index];
                  return Card(
                    key: Key('profile_project_card_${project.id}'),
                    child: ListTile(
                      minVerticalPadding: AzyncPrimitiveTokens.space12,
                      title: Text(project.name),
                      subtitle: Text(
                        project.contribution,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      trailing: onDeleteProject != null
                          ? ConstrainedBox(
                              constraints: BoxConstraints(
                                minWidth: minTarget,
                                minHeight: minTarget,
                              ),
                              child: IconButton(
                                key: Key(
                                  'profile_project_delete_${project.id}',
                                ),
                                tooltip: AzyncLocalizationsVi.profileDeleteCta,
                                onPressed: isSaving
                                    ? null
                                    : () => onDeleteProject!(project.id),
                                icon: Icon(
                                  Icons.delete_outline,
                                  color: semantic.statusError,
                                ),
                              ),
                            )
                          : null,
                      onTap: isSaving
                          ? null
                          : () => _openEditor(context, existing: project),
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

class _ProjectEditorSheet extends StatefulWidget {
  const _ProjectEditorSheet({required this.existing});

  final ProfileProjectUi? existing;

  @override
  State<_ProjectEditorSheet> createState() => _ProjectEditorSheetState();
}

class _ProjectEditorSheetState extends State<_ProjectEditorSheet> {
  late final TextEditingController _nameController;
  late final TextEditingController _roleController;
  late final TextEditingController _contributionController;
  late final TextEditingController _techTagsController;
  late final TextEditingController _repoUrlController;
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
    _nameController = TextEditingController(text: e?.name ?? '');
    _roleController = TextEditingController(text: e?.role ?? '');
    _contributionController =
        TextEditingController(text: e?.contribution ?? '');
    _techTagsController =
        TextEditingController(text: (e?.techTags ?? const <String>[]).join(', '));
    _repoUrlController = TextEditingController(text: e?.repoUrl ?? '');
    _startDate = e?.startDate;
    _endDate = e?.endDate;
  }

  @override
  void dispose() {
    _nameController.dispose();
    _roleController.dispose();
    _contributionController.dispose();
    _techTagsController.dispose();
    _repoUrlController.dispose();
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
      final formatted = _formatIsoDate(picked);
      setState(() {
        _isDirty = true;
        _dateErrorText = null;
        if (isStart) {
          _startDate = formatted;
        } else {
          _endDate = formatted;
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

  String _formatIsoDate(DateTime date) {
    final y = date.year.toString().padLeft(4, '0');
    final m = date.month.toString().padLeft(2, '0');
    final d = date.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  void _submit() {
    final name = _nameController.text.trim();
    final contribution = _contributionController.text.trim();
    if (name.isEmpty) {
      setState(() {
        _errorText = AzyncLocalizationsVi.formRequiredInputMessage(
          AzyncLocalizationsVi.profileProjectNameLabel,
        );
      });
      return;
    }
    if (contribution.isEmpty) {
      setState(() {
        _errorText = AzyncLocalizationsVi.formRequiredInputMessage(
          AzyncLocalizationsVi.profileProjectContributionLabel,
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
    final tags = _techTagsController.text
        .split(',')
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();
    final role = _roleController.text.trim();
    final repoUrl = _repoUrlController.text.trim();

    setState(() {
      _allowPopOnce = true;
      _isDirty = false;
    });
    Navigator.of(context).pop(
      ProfileProjectUi(
        id: widget.existing?.id ??
            'proj_${DateTime.now().microsecondsSinceEpoch}',
        name: name,
        role: role.isEmpty ? null : role,
        contribution: contribution,
        techTags: tags,
        repoUrl: repoUrl.isEmpty ? null : repoUrl,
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
                  ? AzyncLocalizationsVi.profileProjectAddCta
                  : AzyncLocalizationsVi.profileProjectSaveCta,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileProjectNameLabel,
              requiredField: true,
              errorText: _errorText,
              child: TextFormField(
                key: const Key('profile_project_name_field'),
                controller: _nameController,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileProjectNameHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileProjectRoleLabel,
              child: TextFormField(
                key: const Key('profile_project_role_field'),
                controller: _roleController,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileProjectRoleHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileProjectContributionLabel,
              requiredField: true,
              child: TextFormField(
                key: const Key('profile_project_contribution_field'),
                controller: _contributionController,
                maxLines: 3,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileProjectContributionHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileProjectTechTagsLabel,
              child: TextFormField(
                key: const Key('profile_project_tech_tags_field'),
                controller: _techTagsController,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileProjectTechTagsHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileProjectRepoUrlLabel,
              child: TextFormField(
                key: const Key('profile_project_repo_url_field'),
                controller: _repoUrlController,
                keyboardType: TextInputType.url,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileProjectRepoUrlHint,
                ),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileStartDateLabel,
              child: _DateButton(
                buttonKey: const Key('profile_project_start_date_btn'),
                clearKey: const Key('profile_project_start_date_clear_btn'),
                value: _startDate,
                minTarget: minTarget,
                semantic: semantic,
                onTap: () => _pickDate(isStart: true),
                onClear: () => setState(() {
                  _startDate = null;
                  _dateErrorText = null;
                  _isDirty = true;
                }),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileEndDateLabel,
              errorText: _dateErrorText,
              child: _DateButton(
                buttonKey: const Key('profile_project_end_date_btn'),
                clearKey: const Key('profile_project_end_date_clear_btn'),
                value: _endDate,
                minTarget: minTarget,
                semantic: semantic,
                onTap: () => _pickDate(isStart: false),
                onClear: () => setState(() {
                  _endDate = null;
                  _dateErrorText = null;
                  _isDirty = true;
                }),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('profile_project_save_btn'),
                onPressed: _submit,
                child: const Text(AzyncLocalizationsVi.profileProjectSaveCta),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DateButton extends StatelessWidget {
  const _DateButton({
    required this.buttonKey,
    required this.clearKey,
    required this.value,
    required this.minTarget,
    required this.semantic,
    required this.onTap,
    required this.onClear,
  });

  final Key buttonKey;
  final Key clearKey;
  final String? value;
  final double minTarget;
  final AzyncSemanticColors semantic;
  final VoidCallback onTap;
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: <Widget>[
        Expanded(
          child: ConstrainedBox(
            constraints: BoxConstraints(minHeight: minTarget),
            child: OutlinedButton(
              key: buttonKey,
              onPressed: onTap,
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: Text(
                      value ?? AzyncLocalizationsVi.profilePickDateHint,
                      style: TextStyle(
                        color: value != null
                            ? semantic.textPrimary
                            : semantic.textMuted,
                      ),
                    ),
                  ),
                  const Icon(Icons.calendar_today_outlined, size: 18),
                ],
              ),
            ),
          ),
        ),
        if (value != null) ...<Widget>[
          const SizedBox(width: AzyncPrimitiveTokens.space8),
          ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: minTarget,
              minHeight: minTarget,
            ),
            child: IconButton(
              key: clearKey,
              tooltip: AzyncLocalizationsVi.profileClearDateTooltip,
              onPressed: onClear,
              icon: const Icon(Icons.close),
            ),
          ),
        ],
      ],
    );
  }
}
