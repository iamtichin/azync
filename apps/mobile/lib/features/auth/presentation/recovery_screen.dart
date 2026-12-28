import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/core/brand/azync_lockup.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';
import 'package:mobile/core/widgets/azync_adaptive_controls.dart';
import 'package:mobile/features/auth/state/auth_controller.dart';

/// `LS-E04` Account Recovery screen with anti-enumeration notice.
class RecoveryScreen extends ConsumerStatefulWidget {
  const RecoveryScreen({super.key});

  @override
  ConsumerState<RecoveryScreen> createState() => _RecoveryScreenState();
}

class _RecoveryScreenState extends ConsumerState<RecoveryScreen> {
  final _emailController = TextEditingController();
  String? _emailError;

  @override
  void dispose() {
    _emailController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final email = _emailController.text.trim();
    if (!email.contains('@') || !email.contains('.')) {
      setState(() {
        _emailError = AzyncLocalizationsVi.authInvalidEmailError;
      });
      return;
    }
    setState(() {
      _emailError = null;
    });
    await ref.read(authControllerProvider.notifier).requestPasswordReset(
          email: email,
        );
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;
    final horizontalMargin = AzyncComponentTokens.horizontalMarginForWidth(
      MediaQuery.sizeOf(context).width,
    );
    final minTarget = AzyncComponentTokens.minTouchTargetFor(
      Theme.of(context).platform,
    );

    return Scaffold(
      key: const Key('recovery_screen_root'),
      appBar: AzyncAdaptiveAppBar(
        title: const Text(AzyncLocalizationsVi.authRecoveryTitle),
        leading: IconButton(
          onPressed: () => context.go('/auth/sign-in'),
          icon: const Icon(Icons.arrow_back),
          tooltip: AzyncLocalizationsVi.authBackToSignInCta,
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.symmetric(
            horizontal: horizontalMargin,
            vertical: AzyncPrimitiveTokens.space20,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              const AzyncHorizontalLockup(compact: true),
              const SizedBox(height: AzyncPrimitiveTokens.space20),
              Text(
                AzyncLocalizationsVi.authRecoveryHeadline,
                style: textTheme.headlineMedium,
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              if (authState.infoNotice != null) ...<Widget>[
                Container(
                  key: const Key('recovery_notice_banner'),
                  padding: const EdgeInsets.all(AzyncPrimitiveTokens.space12),
                  decoration: BoxDecoration(
                    color: semantic.statusInfoContainer,
                    borderRadius:
                        BorderRadius.circular(AzyncComponentTokens.cardRadius),
                  ),
                  child: Text(
                    authState.infoNotice!,
                    style: textTheme.bodyMedium?.copyWith(
                      color: semantic.statusInfo,
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
              ],
              AzyncLabeledField(
                label: AzyncLocalizationsVi.authEmailLabel,
                requiredField: true,
                errorText: _emailError,
                child: TextFormField(
                  key: const Key('recovery_email_field'),
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  textInputAction: TextInputAction.done,
                  autocorrect: false,
                  onFieldSubmitted: (_) => _submit(),
                  decoration: const InputDecoration(
                    hintText: AzyncLocalizationsVi.authEmailHint,
                  ),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space24),
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: minTarget),
                child: FilledButton(
                  key: const Key('recovery_submit_btn'),
                  onPressed: authState.isSubmitting ? null : _submit,
                  child: authState.isSubmitting
                      ? const AzyncAdaptiveSpinner(size: 20)
                      : const Text(AzyncLocalizationsVi.authRecoveryCta),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space12),
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: minTarget),
                child: TextButton(
                  key: const Key('recovery_back_btn'),
                  onPressed: () => context.go('/auth/sign-in'),
                  child: const Text(AzyncLocalizationsVi.authBackToSignInCta),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
