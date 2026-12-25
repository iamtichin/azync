import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/theme/component_tokens.dart';
import 'package:mobile/core/theme/primitive_tokens.dart';
import 'package:mobile/core/theme/semantic_tokens.dart';

class ActiveTaskOverlayState {
  const ActiveTaskOverlayState({
    this.visible = false,
    this.taskId,
    this.state = OrchestrationTaskState.queued,
    this.summary,
  });

  final bool visible;
  final String? taskId;
  final OrchestrationTaskState state;
  final String? summary;
}

class ActiveTaskOverlayNotifier extends Notifier<ActiveTaskOverlayState> {
  @override
  ActiveTaskOverlayState build() => const ActiveTaskOverlayState();

  void showTask({
    required String taskId,
    required OrchestrationTaskState taskState,
    String? summary,
  }) {
    state = ActiveTaskOverlayState(
      visible: true,
      taskId: taskId,
      state: taskState,
      summary: summary,
    );
  }

  void dismiss() {
    state = const ActiveTaskOverlayState(visible: false);
  }
}

final activeTaskOverlayProvider =
    NotifierProvider<ActiveTaskOverlayNotifier, ActiveTaskOverlayState>(
  ActiveTaskOverlayNotifier.new,
);

/// Root task overlay rendered above the 5-branch navigation shell (`F02`).
/// Triggering or dismissing it never mutates underlying branch stacks.
class RootTaskOverlay extends ConsumerWidget {
  const RootTaskOverlay({
    super.key,
    required this.child,
    this.onOpenTask,
  });

  final Widget child;
  final void Function(String taskId)? onOpenTask;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final overlay = ref.watch(activeTaskOverlayProvider);

    return Stack(
      children: <Widget>[
        child,
        if (overlay.visible && overlay.taskId != null)
          Positioned(
            left: AzyncPrimitiveTokens.space12,
            right: AzyncPrimitiveTokens.space12,
            bottom: AzyncPrimitiveTokens.space64 + AzyncPrimitiveTokens.space20,
            child: Material(
              key: const Key('root_task_overlay'),
              elevation: AzyncComponentTokens.elevation,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(AzyncComponentTokens.cardRadius),
                side: BorderSide(
                  color: AzyncSemanticColors.of(context).borderHairline,
                  width: AzyncComponentTokens.hairlineBorderWidth,
                ),
              ),
              color: AzyncSemanticColors.of(context).surfaceElevated,
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: AzyncPrimitiveTokens.space12,
                  vertical: AzyncPrimitiveTokens.space8,
                ),
                child: Row(
                  children: <Widget>[
                    Expanded(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: <Widget>[
                          Text(
                            '${AzyncStringsVi.activeTaskBannerTitle}: ${overlay.taskId}',
                            style: Theme.of(context).textTheme.labelLarge,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          if (overlay.summary != null)
                            Text(
                              overlay.summary!,
                              style: Theme.of(context).textTheme.bodySmall,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                        ],
                      ),
                    ),
                    TextButton(
                      key: const Key('root_overlay_open_btn'),
                      onPressed: () => onOpenTask?.call(overlay.taskId!),
                      child: const Text(AzyncStringsVi.openTaskDetail),
                    ),
                    Semantics(
                      label: AzyncStringsVi.dismissBanner,
                      button: true,
                      child: IconButton(
                        key: const Key('root_overlay_dismiss_btn'),
                        onPressed: () => ref
                            .read(activeTaskOverlayProvider.notifier)
                            .dismiss(),
                        icon: const Icon(Icons.close),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}
