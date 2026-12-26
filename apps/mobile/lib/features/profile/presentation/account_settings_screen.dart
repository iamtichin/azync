import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/lifecycle/android_permission_bridge.dart';
import 'package:mobile/core/notifications/notification_recovery_service.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/theme/theme_mode_controller.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/state/auth_controller.dart';

/// `LS-P06` Account Settings (`/profile/settings`).
class AccountSettingsScreen extends ConsumerStatefulWidget {
  const AccountSettingsScreen({super.key});

  @override
  ConsumerState<AccountSettingsScreen> createState() =>
      _AccountSettingsScreenState();
}

class _AccountSettingsScreenState extends ConsumerState<AccountSettingsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      ref.read(notificationPreferenceProvider.notifier).syncOsPermission();
    });
  }

  String _themeLabel(ThemeMode mode) {
    switch (mode) {
      case ThemeMode.system:
        return AzyncLocalizationsVi.settingsThemeSystem;
      case ThemeMode.light:
        return AzyncLocalizationsVi.settingsThemeLight;
      case ThemeMode.dark:
        return AzyncLocalizationsVi.settingsThemeDark;
    }
  }

  Future<void> _pickThemeMode(ThemeMode current) async {
    final selected = await showAzyncAdaptiveOptionPicker<ThemeMode>(
      context: context,
      title: AzyncLocalizationsVi.settingsThemeLabel,
      options: const <ThemeMode>[
        ThemeMode.system,
        ThemeMode.light,
        ThemeMode.dark,
      ],
      labelBuilder: _themeLabel,
      initialValue: current,
    );
    if (selected != null) {
      await ref
          .read(themeModeControllerProvider.notifier)
          .setThemeMode(selected);
    }
  }

  Future<void> _handleSignOut() async {
    final confirmed = await showAzyncAdaptiveConfirmDialog(
      context: context,
      title: AzyncLocalizationsVi.settingsSignOutConfirmTitle,
      message: AzyncLocalizationsVi.settingsSignOutConfirmMessage,
      confirmLabel: AzyncLocalizationsVi.settingsSignOutCta,
      cancelLabel: AzyncLocalizationsVi.formPickerCancel,
    );
    if (!confirmed || !mounted) return;
    await ref.read(authControllerProvider.notifier).signOut();
    if (mounted) {
      context.go('/auth/sign-in');
    }
  }

  Future<void> _handleDeleteAccount() async {
    final firstConfirm = await showAzyncAdaptiveConfirmDialog(
      context: context,
      title: AzyncLocalizationsVi.settingsDeleteAccountConfirmTitle,
      message: AzyncLocalizationsVi.settingsDeleteAccountConfirmMessage,
      confirmLabel: AzyncLocalizationsVi.settingsDeleteConfirmCta,
      cancelLabel: AzyncLocalizationsVi.formPickerCancel,
      isDestructive: true,
    );
    if (!firstConfirm || !mounted) return;

    final typedConfirmed = await _showTypedDeleteConfirmation();
    if (!typedConfirmed || !mounted) return;

    final deleted =
        await ref.read(authControllerProvider.notifier).deleteAccount();
    if (deleted && mounted) {
      context.go('/auth/sign-in');
    }
  }

  Future<bool> _showTypedDeleteConfirmation() async {
    final result = await showAzyncAdaptiveBottomSheet<bool>(
      context: context,
      builder: (sheetContext) => const _DeleteAccountConfirmSheet(),
    );
    return result ?? false;
  }

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeModeControllerProvider);
    final notifPref = ref.watch(notificationPreferenceProvider);
    final authState = ref.watch(authControllerProvider);
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final horizontalMargin = AzyncComponentTokens.horizontalMarginForWidth(
      MediaQuery.sizeOf(context).width,
    );
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );
    final osGranted =
        notifPref.osPermission == NotificationPermissionStatus.granted;

    return Scaffold(
      key: const Key('account_settings_screen_root'),
      appBar: const AzyncAdaptiveAppBar(
        title: Text(AzyncLocalizationsVi.settingsTitle),
      ),
      body: SafeArea(
        child: ListView(
          padding: EdgeInsets.symmetric(
            horizontal: horizontalMargin,
            vertical: AzyncPrimitiveTokens.space16,
          ),
          children: <Widget>[
            Text(
              AzyncLocalizationsVi.settingsAppearanceSection,
              style: textTheme.labelLarge?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Card(
              child: Column(
                children: <Widget>[
                  ListTile(
                    key: const Key('settings_theme_tile'),
                    minVerticalPadding: AzyncPrimitiveTokens.space12,
                    title: const Text(AzyncLocalizationsVi.settingsThemeLabel),
                    subtitle: Text(_themeLabel(themeMode)),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => _pickThemeMode(themeMode),
                  ),
                  const Divider(height: 1),
                  const ListTile(
                    key: Key('settings_language_tile'),
                    title: Text(AzyncLocalizationsVi.settingsLanguageLabel),
                    subtitle: Text(AzyncLocalizationsVi.settingsLanguageVi),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            Text(
              AzyncLocalizationsVi.settingsPushLabel,
              style: textTheme.labelLarge?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            Card(
              child: Column(
                children: <Widget>[
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AzyncPrimitiveTokens.space16,
                      vertical: AzyncPrimitiveTokens.space12,
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        Row(
                          children: <Widget>[
                            Expanded(
                              child: Text(
                                osGranted
                                    ? AzyncLocalizationsVi.settingsPushOsGranted
                                    : AzyncLocalizationsVi
                                        .settingsPushOsDenied,
                                style: textTheme.bodyMedium,
                              ),
                            ),
                            if (osGranted)
                              Icon(
                                Icons.check_circle,
                                color: semantic.statusSuccess,
                              ),
                          ],
                        ),
                        if (!osGranted) ...<Widget>[
                          const SizedBox(height: AzyncPrimitiveTokens.space8),
                          Align(
                            alignment: Alignment.centerLeft,
                            child: ConstrainedBox(
                              constraints: BoxConstraints(minHeight: minTarget),
                              child: TextButton(
                                key: const Key('settings_push_request_btn'),
                                onPressed: () => ref
                                    .read(
                                      notificationPreferenceProvider.notifier,
                                    )
                                    .requestOsPermission(),
                                child: const Text(
                                  AzyncLocalizationsVi.settingsPushRequestCta,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  const Divider(height: 1),
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AzyncPrimitiveTokens.space16,
                      vertical: AzyncPrimitiveTokens.space8,
                    ),
                    child: Row(
                      children: <Widget>[
                        const Expanded(
                          child: Text(
                            AzyncLocalizationsVi.settingsPushConsentLabel,
                          ),
                        ),
                        AzyncAdaptiveSwitch(
                          key: const Key('settings_push_consent_switch'),
                          value: notifPref.pushConsentEnabled,
                          semanticsLabel:
                              AzyncLocalizationsVi.settingsPushConsentLabel,
                          onChanged: (enabled) {
                            ref
                                .read(notificationPreferenceProvider.notifier)
                                .setPushConsentEnabled(enabled);
                            ref
                                .read(authRepositoryProvider)
                                .updateNotificationPreferencesBestEffort(
                                  pushConsentEnabled: enabled,
                                );
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space20),
            Text(
              AzyncLocalizationsVi.settingsAccountSection,
              style: textTheme.labelLarge?.copyWith(
                color: semantic.textSecondary,
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space8),
            if (authState.errorMessage != null) ...<Widget>[
              Container(
                key: const Key('settings_error_banner'),
                padding: const EdgeInsets.all(AzyncPrimitiveTokens.space12),
                decoration: BoxDecoration(
                  color: semantic.statusErrorContainer,
                  borderRadius:
                      BorderRadius.circular(AzyncComponentTokens.cardRadius),
                ),
                child: Text(
                  authState.errorMessage!,
                  style: textTheme.bodySmall?.copyWith(
                    color: semantic.statusError,
                  ),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space12),
            ],
            Card(
              child: Column(
                children: <Widget>[
                  if (authState.profile != null) ...<Widget>[
                    ListTile(
                      key: const Key('settings_account_summary_tile'),
                      title: Text(authState.profile!.displayName),
                      subtitle: Text(authState.profile!.email),
                    ),
                    const Divider(height: 1),
                  ],
                  ListTile(
                    key: const Key('settings_agent_link_tile'),
                    title: const Text(
                      AzyncLocalizationsVi.settingsAgentLinkLabel,
                    ),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => context.go('/agent'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space24),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: OutlinedButton(
                key: const Key('settings_sign_out_btn'),
                onPressed: authState.isSubmitting ? null : _handleSignOut,
                child: authState.isSubmitting
                    ? const AzyncAdaptiveSpinner(size: 20)
                    : const Text(AzyncLocalizationsVi.settingsSignOutCta),
              ),
            ),
            const SizedBox(height: AzyncPrimitiveTokens.space12),
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: minTarget),
              child: FilledButton(
                key: const Key('settings_delete_account_btn'),
                style: FilledButton.styleFrom(
                  backgroundColor: semantic.statusError,
                ),
                onPressed:
                    authState.isSubmitting ? null : _handleDeleteAccount,
                child: const Text(
                  AzyncLocalizationsVi.settingsDeleteAccountCta,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DeleteAccountConfirmSheet extends StatefulWidget {
  const _DeleteAccountConfirmSheet();

  @override
  State<_DeleteAccountConfirmSheet> createState() =>
      _DeleteAccountConfirmSheetState();
}

class _DeleteAccountConfirmSheetState
    extends State<_DeleteAccountConfirmSheet> {
  static const String _keyword = 'XOA TAI KHOAN';
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final matches = _controller.text.trim() == _keyword;
    final semantic = AzyncSemanticColors.of(context);
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );

    return SingleChildScrollView(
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
            AzyncLocalizationsVi.settingsDeleteAccountConfirmTitle,
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space12),
          AzyncLabeledField(
            label: AzyncLocalizationsVi.settingsDeleteTypeWordLabel,
            child: TextFormField(
              key: const Key('settings_delete_confirm_field'),
              controller: _controller,
              onChanged: (_) => setState(() {}),
              decoration: const InputDecoration(
                hintText: AzyncLocalizationsVi.settingsDeleteTypeWordHint,
              ),
            ),
          ),
          const SizedBox(height: AzyncPrimitiveTokens.space16),
          Row(
            children: <Widget>[
              Expanded(
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: OutlinedButton(
                    onPressed: () => Navigator.of(context).pop(false),
                    child: const Text(AzyncLocalizationsVi.formPickerCancel),
                  ),
                ),
              ),
              const SizedBox(width: AzyncPrimitiveTokens.space12),
              Expanded(
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: FilledButton(
                    key: const Key('settings_delete_final_btn'),
                    style: FilledButton.styleFrom(
                      backgroundColor: semantic.statusError,
                    ),
                    onPressed:
                        matches ? () => Navigator.of(context).pop(true) : null,
                    child: const Text(
                      AzyncLocalizationsVi.settingsDeleteConfirmCta,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
