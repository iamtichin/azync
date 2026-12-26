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

/// `LS-E01` Sign In screen.
class SignInScreen extends ConsumerStatefulWidget {
  const SignInScreen({super.key});

  @override
  ConsumerState<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends ConsumerState<SignInScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  String? _emailError;
  String? _passwordError;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final email = _emailController.text.trim();
    final password = _passwordController.text;
    String? emailErr;
    String? passErr;

    if (!email.contains('@') || !email.contains('.')) {
      emailErr = AzyncLocalizationsVi.authInvalidEmailError;
    }
    if (password.length < 8) {
      passErr = AzyncLocalizationsVi.authPasswordTooShortError;
    }

    setState(() {
      _emailError = emailErr;
      _passwordError = passErr;
    });
    if (emailErr != null || passErr != null) return;

    await ref.read(authControllerProvider.notifier).signIn(
          email: email,
          password: password,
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
      key: const Key('sign_in_screen_root'),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.symmetric(
            horizontal: horizontalMargin,
            vertical: AzyncPrimitiveTokens.space24,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              const Center(child: AzyncStackedHeroLockup(badgeSize: 64)),
              const SizedBox(height: AzyncPrimitiveTokens.space24),
              Text(
                AzyncLocalizationsVi.authSignInHeadline,
                style: textTheme.headlineMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space24),
              if (authState.infoNotice != null) ...<Widget>[
                _StatusBanner(
                  message: authState.infoNotice!,
                  background: semantic.statusInfoContainer,
                  foreground: semantic.statusInfo,
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
              ],
              if (authState.errorMessage != null) ...<Widget>[
                _StatusBanner(
                  message: authState.errorMessage!,
                  background: semantic.statusErrorContainer,
                  foreground: semantic.statusError,
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
              ],
              AzyncLabeledField(
                label: AzyncLocalizationsVi.authEmailLabel,
                requiredField: true,
                errorText: _emailError,
                child: TextFormField(
                  key: const Key('sign_in_email_field'),
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  textInputAction: TextInputAction.next,
                  autocorrect: false,
                  decoration: const InputDecoration(
                    hintText: AzyncLocalizationsVi.authEmailHint,
                  ),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              AzyncLabeledField(
                label: AzyncLocalizationsVi.authPasswordLabel,
                requiredField: true,
                errorText: _passwordError,
                child: TextFormField(
                  key: const Key('sign_in_password_field'),
                  controller: _passwordController,
                  obscureText: true,
                  textInputAction: TextInputAction.done,
                  onFieldSubmitted: (_) => _submit(),
                  decoration: const InputDecoration(
                    hintText: AzyncLocalizationsVi.authPasswordHint,
                  ),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space8),
              Align(
                alignment: Alignment.centerRight,
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: TextButton(
                    key: const Key('sign_in_forgot_btn'),
                    onPressed: authState.isSubmitting
                        ? null
                        : () => context.go('/auth/recovery'),
                    child: const Text(AzyncLocalizationsVi.authForgotPasswordCta),
                  ),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: minTarget),
                child: FilledButton(
                  key: const Key('sign_in_submit_btn'),
                  onPressed: authState.isSubmitting ? null : _submit,
                  child: authState.isSubmitting
                      ? const AzyncAdaptiveSpinner(size: 20)
                      : const Text(AzyncLocalizationsVi.authSignInCta),
                ),
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space12),
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: minTarget),
                child: OutlinedButton(
                  key: const Key('sign_in_to_sign_up_btn'),
                  onPressed: authState.isSubmitting
                      ? null
                      : () => context.go('/auth/sign-up'),
                  child: const Text(AzyncLocalizationsVi.authGoToSignUpCta),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatusBanner extends StatelessWidget {
  const _StatusBanner({
    required this.message,
    required this.background,
    required this.foreground,
  });

  final String message;
  final Color background;
  final Color foreground;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AzyncPrimitiveTokens.space12),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(AzyncComponentTokens.cardRadius),
      ),
      child: Text(
        message,
        style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: foreground,
            ),
      ),
    );
  }
}
