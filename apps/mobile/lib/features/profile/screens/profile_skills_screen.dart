import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/profile/models/profile_ui_models.dart';
import 'package:mobile/features/profile/screens/profile_hub_screen.dart';

/// `LS-P03` Skills & Evidence screen.
class ProfileSkillsScreen extends StatelessWidget {
  const ProfileSkillsScreen({
    super.key,
    required this.skills,
    required this.evidenceOptions,
    required this.onSaveSkill,
    this.onDeleteSkill,
    this.isSaving = false,
    this.conflictMessage,
    this.errorMessage,
    this.onReload,
  });

  final List<ProfileSkillUi> skills;
  final List<ProfileEvidenceOption> evidenceOptions;
  final Future<void> Function(ProfileSkillUi skill) onSaveSkill;
  final Future<void> Function(String skillId)? onDeleteSkill;
  final bool isSaving;
  final String? conflictMessage;
  final String? errorMessage;
  final Future<void> Function()? onReload;

  Future<void> _openEditor(
    BuildContext context, {
    ProfileSkillUi? existing,
  }) async {
    final saved = await showAzyncAdaptiveBottomSheet<ProfileSkillUi>(
      context: context,
      builder: (_) => _SkillEditorSheet(
        existing: existing,
        evidenceOptions: evidenceOptions,
      ),
    );
    if (saved != null) {
      await onSaveSkill(saved);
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
      key: const Key('profile_skills_screen_root'),
      appBar: AzyncAdaptiveAppBar(
        title: const Text(AzyncLocalizationsVi.profileSkillsTitle),
        actions: <Widget>[
          ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: minTarget,
              minHeight: minTarget,
            ),
            child: IconButton(
              key: const Key('profile_skill_add_btn'),
              tooltip: AzyncLocalizationsVi.profileSkillAddCta,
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
              child: skills.isEmpty
            ? SingleChildScrollView(
                padding: EdgeInsets.all(horizontalMargin),
                child: Card(
                  key: const Key('profile_skills_empty'),
                  child: Padding(
                    padding: const EdgeInsets.all(AzyncPrimitiveTokens.space20),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        Text(
                          AzyncLocalizationsVi.profileSkillsEmptyTitle,
                          style: textTheme.titleMedium,
                        ),
                        const SizedBox(height: AzyncPrimitiveTokens.space8),
                        Text(
                          AzyncLocalizationsVi.profileSkillsEmptySubtitle,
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
                              AzyncLocalizationsVi.profileSkillAddCta,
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
                itemCount: skills.length,
                separatorBuilder: (_, _) =>
                    const SizedBox(height: AzyncPrimitiveTokens.space12),
                itemBuilder: (context, index) {
                  final skill = skills[index];
                  return Card(
                    key: Key('profile_skill_card_${skill.id}'),
                    child: ListTile(
                      minVerticalPadding: AzyncPrimitiveTokens.space12,
                      title: Text(skill.name),
                      subtitle: Text(
                        '${skill.proficiency.labelVi} • ${AzyncLocalizationsVi.profileItemsCount(skill.evidenceIds.length)}',
                      ),
                      trailing: onDeleteSkill != null
                          ? ConstrainedBox(
                              constraints: BoxConstraints(
                                minWidth: minTarget,
                                minHeight: minTarget,
                              ),
                              child: IconButton(
                                key: Key('profile_skill_delete_${skill.id}'),
                                tooltip: AzyncLocalizationsVi.profileDeleteCta,
                                onPressed: isSaving
                                    ? null
                                    : () => onDeleteSkill!(skill.id),
                                icon: Icon(
                                  Icons.delete_outline,
                                  color: semantic.statusError,
                                ),
                              ),
                            )
                          : null,
                      onTap: isSaving
                          ? null
                          : () => _openEditor(context, existing: skill),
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

class _SkillEditorSheet extends StatefulWidget {
  const _SkillEditorSheet({
    required this.existing,
    required this.evidenceOptions,
  });

  final ProfileSkillUi? existing;
  final List<ProfileEvidenceOption> evidenceOptions;

  @override
  State<_SkillEditorSheet> createState() => _SkillEditorSheetState();
}

class _SkillEditorSheetState extends State<_SkillEditorSheet> {
  late final TextEditingController _nameController;
  late ProfileProficiency _proficiency;
  late Set<String> _selectedEvidenceIds;
  String? _errorText;
  bool _isDirty = false;
  bool _allowPopOnce = false;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(text: widget.existing?.name ?? '');
    _proficiency = widget.existing?.proficiency ?? ProfileProficiency.unknown;
    _selectedEvidenceIds =
        Set<String>.from(widget.existing?.evidenceIds ?? const <String>[]);
  }

  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _pickProficiency() async {
    final picked = await showAzyncAdaptiveOptionPicker<ProfileProficiency>(
      context: context,
      title: AzyncLocalizationsVi.profileSkillProficiencyLabel,
      options: ProfileProficiency.values,
      labelBuilder: (p) => p.labelVi,
      initialValue: _proficiency,
    );
    if (picked != null && picked != _proficiency) {
      setState(() {
        _proficiency = picked;
        _isDirty = true;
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
    final name = _nameController.text.trim();
    if (name.isEmpty) {
      setState(() {
        _errorText = AzyncLocalizationsVi.formRequiredInputMessage(
          AzyncLocalizationsVi.profileSkillNameLabel,
        );
      });
      return;
    }
    setState(() {
      _allowPopOnce = true;
      _isDirty = false;
    });
    Navigator.of(context).pop(
      ProfileSkillUi(
        id: widget.existing?.id ??
            'skill_${DateTime.now().microsecondsSinceEpoch}',
        name: name,
        proficiency: _proficiency,
        evidenceIds: _selectedEvidenceIds.toList(),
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
                  ? AzyncLocalizationsVi.profileSkillAddCta
                  : AzyncLocalizationsVi.profileSkillSaveCta,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space16),
            AzyncLabeledField(
              label: AzyncLocalizationsVi.profileSkillNameLabel,
              requiredField: true,
              errorText: _errorText,
              child: TextFormField(
                key: const Key('profile_skill_name_field'),
                controller: _nameController,
                onChanged: (_) => setState(() => _isDirty = true),
                decoration: const InputDecoration(
                  hintText: AzyncLocalizationsVi.profileSkillNameHint,
                ),
              ),
            ),
          const SizedBox(height: AzyncPrimitiveTokens.space16),
          AzyncLabeledField(
            label: AzyncLocalizationsVi.profileSkillProficiencyLabel,
            child: InkWell(
              key: const Key('profile_skill_proficiency_picker'),
              borderRadius:
                  BorderRadius.circular(AzyncComponentTokens.inputRadius),
              onTap: _pickProficiency,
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
                    borderRadius: BorderRadius.circular(
                      AzyncComponentTokens.inputRadius,
                    ),
                    border: Border.all(
                      color: semantic.borderControl,
                      width: AzyncComponentTokens.hairlineBorderWidth,
                    ),
                  ),
                  child: Row(
                    children: <Widget>[
                      Expanded(child: Text(_proficiency.labelVi)),
                      Icon(Icons.expand_more, color: semantic.textSecondary),
                    ],
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space16),
          Text(
            AzyncLocalizationsVi.profileSkillEvidenceLabel,
            style: Theme.of(context).textTheme.labelLarge,
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space8),
          if (widget.evidenceOptions.isEmpty)
            Text(
              AzyncLocalizationsVi.profileSkillEvidenceEmpty,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: semantic.textMuted,
                  ),
            )
          else
            Wrap(
              spacing: AzyncPrimitiveTokens.space8,
              runSpacing: AzyncPrimitiveTokens.space8,
              children: widget.evidenceOptions.map((opt) {
                final selected = _selectedEvidenceIds.contains(opt.id);
                return ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: FilterChip(
                    key: Key('profile_skill_evidence_chip_${opt.id}'),
                    selected: selected,
                    label: Text('${opt.title} (${opt.kindLabel})'),
                    onSelected: (isSelected) {
                      setState(() {
                        _isDirty = true;
                        if (isSelected) {
                          _selectedEvidenceIds.add(opt.id);
                        } else {
                          _selectedEvidenceIds.remove(opt.id);
                        }
                      });
                    },
                  ),
                );
              }).toList(),
            ),
          const SizedBox(height: AzyncPrimitiveTokens.space20),
          ConstrainedBox(
            constraints: BoxConstraints(minHeight: minTarget),
            child: FilledButton(
              key: const Key('profile_skill_save_btn'),
              onPressed: _submit,
              child: const Text(AzyncLocalizationsVi.profileSkillSaveCta),
            ),
          ),
        ],
      ),
    ),
    );
  }
}
