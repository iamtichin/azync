// shortcut: interim DESIGN_HANDOFF.md + Flutter .adaptive baseline; reconcile exact specs when Space Pages 12-17 arrive (S01-05)
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:mobile/core/theme/component_tokens.dart';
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
