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

/// `LS-E02` Sign Up & Email Verification checkpoint screen.
class SignUpScreen extends ConsumerStatefulWidget {
  const SignUpScreen({super.key});

  @override
  ConsumerState<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends ConsumerState<SignUpScreen> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _tokenController = TextEditingController();

  String? _nameError;
  String? _emailError;
  String? _passwordError;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _tokenController.dispose();
    super.dispose();
  }

  Future<void> _submitSignUp() async {
    final name = _nameController.text.trim();
    final email = _emailController.text.trim();
    final password = _passwordController.text;

    String? nameErr;
    String? emailErr;
    String? passErr;

    if (name.isEmpty) {
      nameErr = AzyncLocalizationsVi.authNameRequiredError;
    }
    if (!email.contains('@') || !email.contains('.')) {
      emailErr = AzyncLocalizationsVi.authInvalidEmailError;
    }
    if (password.length < 8) {
      passErr = AzyncLocalizationsVi.authPasswordTooShortError;
    }

    setState(() {
      _nameError = nameErr;
      _emailError = emailErr;
      _passwordError = passErr;
    });
    if (nameErr != null || emailErr != null || passErr != null) return;

    await ref.read(authControllerProvider.notifier).signUp(
          email: email,
          password: password,
          name: name,
        );
  }

  Future<void> _submitVerifyToken() async {
    final token = _tokenController.text.trim();
    if (token.isEmpty) return;
    final ok = await ref.read(authControllerProvider.notifier).verifyEmail(
          token: token,
        );
    if (ok && mounted) {
      context.go('/auth/sign-in');
    }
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
    final awaiting = authState.status == AuthStatus.awaitingVerification;

    return Scaffold(
      key: const Key('sign_up_screen_root'),
      appBar: AzyncAdaptiveAppBar(
        title: Text(
          awaiting
              ? AzyncLocalizationsVi.authVerificationTitle
              : AzyncLocalizationsVi.authSignUpTitle,
        ),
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
                awaiting
                    ? AzyncLocalizationsVi.authVerificationHeadline
                    : AzyncLocalizationsVi.authSignUpHeadline,
                style: textTheme.headlineMedium,
              ),
              const SizedBox(height: AzyncPrimitiveTokens.space16),
              if (authState.errorMessage != null) ...<Widget>[
                Container(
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
                const SizedBox(height: AzyncPrimitiveTokens.space16),
              ],
              if (!awaiting) ...<Widget>[
                AzyncLabeledField(
                  label: AzyncLocalizationsVi.authNameLabel,
                  requiredField: true,
                  errorText: _nameError,
                  child: TextFormField(
                    key: const Key('sign_up_name_field'),
                    controller: _nameController,
                    textInputAction: TextInputAction.next,
                    decoration: const InputDecoration(
                      hintText: AzyncLocalizationsVi.authSignUpNameHint,
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
                AzyncLabeledField(
                  label: AzyncLocalizationsVi.authEmailLabel,
                  requiredField: true,
                  errorText: _emailError,
                  child: TextFormField(
                    key: const Key('sign_up_email_field'),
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
                    key: const Key('sign_up_password_field'),
                    controller: _passwordController,
                    obscureText: true,
                    textInputAction: TextInputAction.done,
                    onFieldSubmitted: (_) => _submitSignUp(),
                    decoration: const InputDecoration(
                      hintText: AzyncLocalizationsVi.authPasswordHint,
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space24),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: FilledButton(
                    key: const Key('sign_up_submit_btn'),
                    onPressed: authState.isSubmitting ? null : _submitSignUp,
                    child: authState.isSubmitting
                        ? const AzyncAdaptiveSpinner(size: 20)
                        : const Text(AzyncLocalizationsVi.authSignUpCta),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space12),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: TextButton(
                    key: const Key('sign_up_to_sign_in_btn'),
                    onPressed: () => context.go('/auth/sign-in'),
                    child: const Text(AzyncLocalizationsVi.authGoToSignInCta),
                  ),
                ),
              ] else ...<Widget>[
                Container(
                  key: const Key('sign_up_verification_checkpoint'),
                  padding: const EdgeInsets.all(AzyncPrimitiveTokens.space16),
                  decoration: BoxDecoration(
                    color: semantic.statusInfoContainer,
                    borderRadius:
                        BorderRadius.circular(AzyncComponentTokens.cardRadius),
                  ),
                  child: Text(
                    authState.infoNotice ??
                        AzyncLocalizationsVi.authVerificationMessage(
                          authState.pendingVerificationEmail ?? '',
                        ),
                    style: textTheme.bodyMedium?.copyWith(
                      color: semantic.statusInfo,
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
                AzyncLabeledField(
                  label: AzyncLocalizationsVi.authVerificationTokenLabel,
                  child: TextFormField(
                    key: const Key('sign_up_verify_token_field'),
                    controller: _tokenController,
                    autocorrect: false,
                    decoration: const InputDecoration(
                      hintText: AzyncLocalizationsVi.authVerificationTokenHint,
                    ),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space12),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: OutlinedButton(
                    key: const Key('sign_up_fetch_dev_token_btn'),
                    onPressed: authState.isSubmitting
                        ? null
                        : () async {
                            final token = await ref
                                .read(authControllerProvider.notifier)
                                .fetchDevVerificationToken();
                            if (token != null && mounted) {
                              _tokenController.text = token;
                            }
                          },
                    child: const Text(AzyncLocalizationsVi.authFetchDevTokenCta),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space16),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: FilledButton(
                    key: const Key('sign_up_verify_token_btn'),
                    onPressed:
                        authState.isSubmitting ? null : _submitVerifyToken,
                    child: authState.isSubmitting
                        ? const AzyncAdaptiveSpinner(size: 20)
                        : const Text(AzyncLocalizationsVi.authVerifyTokenCta),
                  ),
                ),
                const SizedBox(height: AzyncPrimitiveTokens.space12),
                ConstrainedBox(
                  constraints: BoxConstraints(minHeight: minTarget),
                  child: OutlinedButton(
                    key: const Key('sign_up_verify_back_btn'),
                    onPressed: () => context.go('/auth/sign-in'),
                    child: const Text(AzyncLocalizationsVi.authBackToSignInCta),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
