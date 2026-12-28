import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:mobile/core/l10n/azync_localizations.dart';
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

/// Platform-adaptive option picker (`CupertinoPicker` in modal sheet on Apple,
/// Material bottom sheet list on Android/other).
Future<T?> showAzyncAdaptiveOptionPicker<T>({
  required BuildContext context,
  required String title,
  required List<T> options,
  required String Function(T option) labelBuilder,
  T? initialValue,
  String? confirmLabel,
  String? cancelLabel,
}) async {
  if (options.isEmpty) return null;
  final platform = Theme.of(context).platform;
  final isApple =
      platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;
  final semantic = AzyncSemanticColors.of(context);
  final resolvedConfirm =
      confirmLabel ?? AzyncLocalizationsVi.formPickerConfirm;
  final resolvedCancel = cancelLabel ?? AzyncLocalizationsVi.formPickerCancel;

  if (isApple) {
    final rawIndex = initialValue == null ? 0 : options.indexOf(initialValue);
    final initialIndex = rawIndex >= 0 ? rawIndex : 0;
    return showAzyncAdaptiveBottomSheet<T>(
      context: context,
      builder: (sheetContext) => _CupertinoOptionPickerSheet<T>(
        title: title,
        options: options,
        labelBuilder: labelBuilder,
        initialIndex: initialIndex,
        confirmLabel: resolvedConfirm,
        cancelLabel: resolvedCancel,
      ),
    );
  }

  final minTarget = AzyncComponentTokens.minTouchTargetFor(platform);
  return showAzyncAdaptiveBottomSheet<T>(
    context: context,
    builder: (sheetContext) => Padding(
      padding: const EdgeInsets.symmetric(
        vertical: AzyncPrimitiveTokens.space12,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AzyncPrimitiveTokens.space16,
              vertical: AzyncPrimitiveTokens.space8,
            ),
            child: Text(
              title,
              style: Theme.of(sheetContext).textTheme.titleMedium,
            ),
          ),
          ConstrainedBox(
            constraints: const BoxConstraints(maxHeight: 320),
            child: ListView.builder(
              shrinkWrap: true,
              itemCount: options.length,
              itemBuilder: (itemContext, index) {
                final option = options[index];
                final isSelected = option == initialValue;
                return InkWell(
                  onTap: () => Navigator.of(sheetContext).pop(option),
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: minTarget),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: AzyncPrimitiveTokens.space16,
                        vertical: AzyncPrimitiveTokens.space8,
                      ),
                      child: Row(
                        children: <Widget>[
                          Expanded(child: Text(labelBuilder(option))),
                          if (isSelected)
                            Icon(Icons.check, color: semantic.brandAccent),
                        ],
                      ),
                    ),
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

/// Platform-adaptive date picker (`CupertinoDatePicker` in modal sheet on Apple,
/// Material `showDatePicker` on Android/other).
Future<DateTime?> showAzyncAdaptiveDatePicker({
  required BuildContext context,
  DateTime? initialDate,
  DateTime? firstDate,
  DateTime? lastDate,
  String? title,
  String? confirmLabel,
  String? cancelLabel,
}) {
  final effectiveFirst = DateUtils.dateOnly(firstDate ?? DateTime(1950, 1, 1));
  final effectiveLast = DateUtils.dateOnly(lastDate ?? DateTime(2100, 12, 31));
  final rawInitial = DateUtils.dateOnly(initialDate ?? DateTime.now());
  final clampedInitial = rawInitial.isBefore(effectiveFirst)
      ? effectiveFirst
      : (rawInitial.isAfter(effectiveLast) ? effectiveLast : rawInitial);

  final platform = Theme.of(context).platform;
  final isApple =
      platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;

  if (isApple) {
    final semantic = AzyncSemanticColors.of(context);
    final resolvedConfirm =
        confirmLabel ?? AzyncLocalizationsVi.formPickerConfirm;
    final resolvedCancel =
        cancelLabel ?? AzyncLocalizationsVi.formPickerCancel;
    var selectedDate = clampedInitial;

    return showAzyncAdaptiveBottomSheet<DateTime>(
      context: context,
      builder: (sheetContext) => Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AzyncPrimitiveTokens.space12,
              vertical: AzyncPrimitiveTokens.space8,
            ),
            child: Row(
              children: <Widget>[
                TextButton(
                  onPressed: () => Navigator.of(sheetContext).pop(null),
                  child: Text(resolvedCancel),
                ),
                Expanded(
                  child: Text(
                    title ?? AzyncLocalizationsVi.formDatePickerTooltip,
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(sheetContext).textTheme.titleMedium,
                  ),
                ),
                TextButton(
                  onPressed: () => Navigator.of(sheetContext)
                      .pop(DateUtils.dateOnly(selectedDate)),
                  child: Text(resolvedConfirm),
                ),
              ],
            ),
          ),
          Divider(height: 1, color: semantic.borderHairline),
          SizedBox(
            height: 216,
            child: CupertinoDatePicker(
              mode: CupertinoDatePickerMode.date,
              initialDateTime: clampedInitial,
              minimumDate: effectiveFirst,
              maximumDate: effectiveLast,
              onDateTimeChanged: (date) =>
                  selectedDate = DateUtils.dateOnly(date),
            ),
          ),
        ],
      ),
    );
  }

  return showDatePicker(
    context: context,
    initialDate: clampedInitial,
    firstDate: effectiveFirst,
    lastDate: effectiveLast,
    helpText: title,
    confirmText: confirmLabel,
    cancelText: cancelLabel,
  );
}

/// Platform-adaptive pull-to-refresh scroll container (`CupertinoSliverRefreshControl`
/// on Apple vs Material `RefreshIndicator` on Android/other).
class AzyncAdaptiveRefresh extends StatelessWidget {
  const AzyncAdaptiveRefresh({
    super.key,
    required this.onRefresh,
    required this.slivers,
    this.controller,
    this.physics,
  });

  final Future<void> Function() onRefresh;
  final List<Widget> slivers;
  final ScrollController? controller;
  final ScrollPhysics? physics;

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final platform = Theme.of(context).platform;
    final isApple =
        platform == TargetPlatform.iOS || platform == TargetPlatform.macOS;

    if (isApple) {
      return CustomScrollView(
        controller: controller,
        physics: physics ??
            const BouncingScrollPhysics(
              parent: AlwaysScrollableScrollPhysics(),
            ),
        slivers: <Widget>[
          CupertinoSliverRefreshControl(onRefresh: onRefresh),
          ...slivers,
        ],
      );
    }

    return RefreshIndicator(
      color: semantic.brandAccent,
      onRefresh: onRefresh,
      child: CustomScrollView(
        controller: controller,
        physics: physics ?? const AlwaysScrollableScrollPhysics(),
        slivers: slivers,
      ),
    );
  }
}

/// Neutral skeleton placeholder pulsing `0.65 <-> 1.0` over `1200ms` and
/// collapsing to static opacity when Reduce Motion (`disableAnimations`) is enabled.
class AzyncSkeletonPulse extends StatefulWidget {
  const AzyncSkeletonPulse({
    super.key,
    this.width,
    this.height,
    this.borderRadius = AzyncComponentTokens.cardRadius,
    this.child,
  });

  final double? width;
  final double? height;
  final double borderRadius;
  final Widget? child;

  @override
  State<AzyncSkeletonPulse> createState() => _AzyncSkeletonPulseState();
}

class _AzyncSkeletonPulseState extends State<AzyncSkeletonPulse>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _opacity;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    );
    _opacity = Tween<double>(begin: 0.65, end: 1.0)
        .chain(CurveTween(curve: Curves.easeInOut))
        .animate(_controller);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final disableAnimations =
        MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (disableAnimations) {
      if (_controller.isAnimating) {
        _controller.stop();
      }
    } else if (!_controller.isAnimating) {
      _controller.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    final disableAnimations =
        MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final box = Container(
      width: widget.width,
      height: widget.height,
      decoration: BoxDecoration(
        color: semantic.surfaceSubtle,
        borderRadius: BorderRadius.circular(widget.borderRadius),
      ),
      child: widget.child,
    );
    if (disableAnimations) {
      return Opacity(
        opacity: 0.82,
        child: box,
      );
    }
    return FadeTransition(
      opacity: _opacity,
      child: box,
    );
  }
}

class _CupertinoOptionPickerSheet<T> extends StatefulWidget {
  const _CupertinoOptionPickerSheet({
    required this.title,
    required this.options,
    required this.labelBuilder,
    required this.initialIndex,
    required this.confirmLabel,
    required this.cancelLabel,
  });

  final String title;
  final List<T> options;
  final String Function(T option) labelBuilder;
  final int initialIndex;
  final String confirmLabel;
  final String cancelLabel;

  @override
  State<_CupertinoOptionPickerSheet<T>> createState() =>
      _CupertinoOptionPickerSheetState<T>();
}

class _CupertinoOptionPickerSheetState<T>
    extends State<_CupertinoOptionPickerSheet<T>> {
  late final FixedExtentScrollController _scrollController;
  late int _selectedIndex;

  @override
  void initState() {
    super.initState();
    _selectedIndex = widget.initialIndex;
    _scrollController =
        FixedExtentScrollController(initialItem: widget.initialIndex);
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final semantic = AzyncSemanticColors.of(context);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AzyncPrimitiveTokens.space12,
            vertical: AzyncPrimitiveTokens.space8,
          ),
          child: Row(
            children: <Widget>[
              TextButton(
                onPressed: () => Navigator.of(context).pop(null),
                child: Text(widget.cancelLabel),
              ),
              Expanded(
                child: Text(
                  widget.title,
                  textAlign: TextAlign.center,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              TextButton(
                onPressed: () => Navigator.of(context)
                    .pop(widget.options[_selectedIndex]),
                child: Text(widget.confirmLabel),
              ),
            ],
          ),
        ),
        Divider(
          height: 1,
          color: semantic.borderHairline,
        ),
        SizedBox(
          height: 216,
          child: CupertinoPicker(
            scrollController: _scrollController,
            itemExtent: 40,
            onSelectedItemChanged: (index) => _selectedIndex = index,
            children: widget.options
                .map(
                  (opt) => Center(
                    child: Text(
                      widget.labelBuilder(opt),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                )
                .toList(),
          ),
        ),
      ],
    );
  }
}
