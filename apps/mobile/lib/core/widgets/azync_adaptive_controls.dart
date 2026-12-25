import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

/// Platform-adaptive switch with >=48dp Android / >=44pt iOS touch target.
class AzyncAdaptiveSwitch extends StatelessWidget {
  const AzyncAdaptiveSwitch({
    super.key,
    required this.value,
    required this.onChanged,
    this.semanticsLabel,
  });

  final bool value;
  final ValueChanged<bool>? onChanged;
  final String? semanticsLabel;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final platform = Theme.of(context).platform;
    final minTarget = AzyncComponentTokens.minTouchTargetFor(platform);

    return Semantics(
      label: semanticsLabel,
      toggled: value,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minWidth: minTarget,
          minHeight: minTarget,
        ),
        child: Center(
          widthFactor: 1,
          heightFactor: 1,
          child: Switch.adaptive(
            value: value,
            onChanged: onChanged,
            activeTrackColor: semantic.brandAccent,
          ),
        ),
      ),
    );
  }
}

/// Platform-adaptive progress indicator (`CupertinoActivityIndicator` on iOS/macOS).
class AzyncAdaptiveSpinner extends StatelessWidget {
  const AzyncAdaptiveSpinner({
    super.key,
    this.size = 20,
    this.semanticsLabel,
  });

  final double size;
  final String? semanticsLabel;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final platform = Theme.of(context).platform;
    final isApple =
        platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;

    return Semantics(
      label: semanticsLabel,
      child: isApple
          ? CupertinoActivityIndicator(
              radius: size / 2,
              color: semantic.brandAccent,
            )
          : SizedBox(
              width: size,
              height: size,
              child: CircularProgressIndicator(
                strokeWidth: 2.2,
                color: semantic.brandAccent,
              ),
            ),
    );
  }
}

/// External persistent field label wrapper (`Page 15` §2.2: never rely on floating
/// `InputDecoration.labelText` or placeholder text as the sole persistent label).
class AzyncLabeledField extends StatelessWidget {
  const AzyncLabeledField({
    super.key,
    required this.label,
    required this.child,
    this.helperText,
    this.errorText,
    this.requiredField = false,
  });

  final String label;
  final Widget child;
  final String? helperText;
  final String? errorText;
  final bool requiredField;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final textTheme = Theme.of(context).textTheme;

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        Row(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Flexible(
              child: Text(
                label,
                style: textTheme.labelLarge?.copyWith(
                  color: semantic.textPrimary,
                ),
              ),
            ),
            if (requiredField)
              Text(
                ' *',
                style: textTheme.labelLarge?.copyWith(
                  color: semantic.statusError,
                ),
              ),
          ],
        ),
        const SizedBox(height: AzyncPrimitiveTokens.space8),
        child,
        if (errorText != null) ...<Widget>[
          const SizedBox(height: AzyncPrimitiveTokens.space4),
          Text(
            errorText!,
            style: textTheme.bodySmall?.copyWith(
              color: semantic.statusError,
            ),
          ),
        ] else if (helperText != null) ...<Widget>[
          const SizedBox(height: AzyncPrimitiveTokens.space4),
          Text(
            helperText!,
            style: textTheme.bodySmall?.copyWith(
              color: semantic.textMuted,
            ),
          ),
        ],
      ],
    );
  }
}

/// Platform-adaptive App Bar (`elevation: 0`, centered title on Apple platforms).
class AzyncAdaptiveAppBar extends StatelessWidget
    implements PreferredSizeWidget {
  const AzyncAdaptiveAppBar({
    super.key,
    required this.title,
    this.actions,
    this.leading,
  });

  final Widget title;
  final List<Widget>? actions;
  final Widget? leading;

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight);

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final platform = Theme.of(context).platform;
    final isApple =
        platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;

    return AppBar(
      title: title,
      leading: leading,
      actions: actions,
      centerTitle: isApple,
      backgroundColor: semantic.backgroundBase,
      foregroundColor: semantic.textPrimary,
      elevation: AzyncComponentTokens.elevation,
      scrolledUnderElevation: AzyncComponentTokens.elevation,
      surfaceTintColor: Colors.transparent,
    );
  }
}

/// Platform-adaptive modal bottom sheet (`surfaceElevated` solid fill, `elevation: 0`).
Future<T?> showAzyncAdaptiveBottomSheet<T>({
  required BuildContext context,
  required WidgetBuilder builder,
}) {
  final semantic = AzyncSemanticColors.of(context);
  final platform = Theme.of(context).platform;
  final isApple =
      platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;

  if (isApple) {
    return showCupertinoModalPopup<T>(
      context: context,
      builder: (sheetContext) => Material(
        color: semantic.surfaceElevated,
        elevation: AzyncComponentTokens.elevation,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AzyncComponentTokens.cardRadius),
          ),
        ),
        child: SafeArea(
          top: false,
          child: builder(sheetContext),
        ),
      ),
    );
  }

  return showModalBottomSheet<T>(
    context: context,
    backgroundColor: semantic.surfaceElevated,
    elevation: AzyncComponentTokens.elevation,
    useSafeArea: true,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(
        top: Radius.circular(AzyncComponentTokens.cardRadius),
      ),
    ),
    builder: builder,
  );
}

/// Platform-adaptive confirmation dialog (`showCupertinoDialog` on iOS/macOS,
/// `AlertDialog` on Android/Material).
Future<bool> showAzyncAdaptiveConfirmDialog({
  required BuildContext context,
  required String title,
  required String message,
  required String confirmLabel,
  required String cancelLabel,
  bool isDestructive = false,
}) async {
  final platform = Theme.of(context).platform;
  final isApple =
      platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;

  if (isApple) {
    final result = await showCupertinoDialog<bool>(
      context: context,
      builder: (dialogContext) => CupertinoAlertDialog(
        title: Text(title),
        content: Text(message),
        actions: <Widget>[
          CupertinoDialogAction(
            onPressed: () => Navigator.of(dialogContext).pop(false),
            child: Text(cancelLabel),
          ),
          CupertinoDialogAction(
            isDestructiveAction: isDestructive,
            onPressed: () => Navigator.of(dialogContext).pop(true),
            child: Text(confirmLabel),
          ),
        ],
      ),
    );
    return result ?? false;
  }

  final semantic = AzyncSemanticColors.of(context);
  final result = await showDialog<bool>(
    context: context,
    builder: (dialogContext) => AlertDialog(
      backgroundColor: semantic.surfaceElevated,
      elevation: AzyncComponentTokens.elevation,
      title: Text(title),
      content: Text(message),
      actions: <Widget>[
        TextButton(
          onPressed: () => Navigator.of(dialogContext).pop(false),
          child: Text(cancelLabel),
        ),
        FilledButton(
          style: isDestructive
              ? FilledButton.styleFrom(
                  backgroundColor: semantic.statusError,
                )
              : null,
          onPressed: () => Navigator.of(dialogContext).pop(true),
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
  return result ?? false;
}
