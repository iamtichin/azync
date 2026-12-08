import 'dart:async';
import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/contracts/mobile_contracts.dart';
import 'package:mobile/core/lifecycle/foreground_poller.dart';
import 'package:mobile/core/lifecycle/task_state_store.dart';
import 'package:mobile/core/sse/sse_stream_decoder.dart';

void main() {
  group('F05 Task state kill / resume persistence', () {
    test('restores saved task UI state for matching account and isolates others',
        () async {
      final store = InMemoryTaskStateStore();
      await store.save(
        const PersistedTaskUiState(
          taskId: 'task_resume_01',
          accountId: 'acc_alpha',
          state: OrchestrationTaskState.waitingInput,
          revision: 4,
          activeRoute: '/today/task/task_resume_01',
          draftAnswers: <String, dynamic>{'target_role': 'Kỹ sư Flutter'},
        ),
      );

      final restoredAlpha =
          await store.restore(expectedAccountId: 'acc_alpha');
      expect(restoredAlpha, isNotNull);
      expect(restoredAlpha?.taskId, 'task_resume_01');
      expect(restoredAlpha?.state, OrchestrationTaskState.waitingInput);
      expect(restoredAlpha?.draftAnswers['target_role'], 'Kỹ sư Flutter');

      // Cross-account isolation after simulated account switch.
      final restoredBeta = await store.restore(expectedAccountId: 'acc_beta');
      expect(restoredBeta, isNull);
    });
  });

  group('F06 Optional SSE client stream decoder', () {
    test('reassembles split UTF-8 Vietnamese chunks and deduplicates event IDs',
        () async {
      final rawPayload =
          'id: evt-1\nevent: status\ndata: Đang tổng hợp hồ sơ\n\n'
          'id: evt-1\nevent: status\ndata: Đang tổng hợp hồ sơ\n\n'
          'id: evt-2\nevent: done\ndata: Hoàn tất\n\n';
      final bytes = utf8.encode(rawPayload);

      // Split into tiny 3-byte chunks to force multi-byte UTF-8 boundary splits.
      final controller = StreamController<List<int>>();
      final decoder = SseStreamDecoder();
      final eventsFuture = decoder.decodeBytes(controller.stream).toList();

      for (var i = 0; i < bytes.length; i += 3) {
        final end = (i + 3 < bytes.length) ? i + 3 : bytes.length;
        controller.add(bytes.sublist(i, end));
      }
      await controller.close();

      final events = await eventsFuture;
      expect(events.length, 2);
      expect(events[0].id, 'evt-1');
      expect(events[0].data, 'Đang tổng hợp hồ sơ');
      expect(events[1].id, 'evt-2');
      expect(events[1].data, 'Hoàn tất');
    });

    test('triggers polling fallback when SSE stream disconnects with error',
        () async {
      final controller = StreamController<List<int>>();
      final decoder = SseStreamDecoder();
      var fallbackCalled = false;

      final eventsFuture = decoder
          .decodeBytes(
            controller.stream,
            onDisconnectFallback: () => fallbackCalled = true,
          )
          .toList();

      controller.addError(StateError('socket disconnected'));
      await controller.close();

      final events = await eventsFuture;
      expect(events, isEmpty);
      expect(decoder.fallbackToPollingTriggered, isTrue);
      expect(fallbackCalled, isTrue);
    });

    test('triggers polling fallback when SSE stream closes cleanly (EOF)',
        () async {
      final controller = StreamController<List<int>>();
      final decoder = SseStreamDecoder();
      var fallbackCalled = false;

      final eventsFuture = decoder
          .decodeBytes(
            controller.stream,
            onDisconnectFallback: () => fallbackCalled = true,
          )
          .toList();

      controller.add(
        utf8.encode('id: evt-eof\nevent: status\ndata: Đang xử lý\n\n'),
      );
      await controller.close();

      final events = await eventsFuture;
      expect(events.length, 1);
      expect(events[0].id, 'evt-eof');
      expect(decoder.fallbackToPollingTriggered, isTrue);
      expect(fallbackCalled, isTrue);
    });
  });

  group('F07 Foreground-only REST polling lifecycle', () {
    test('cancels polling timer on paused/inactive/hidden and resumes on resumed',
        () async {
      var polls = 0;
      final poller = ForegroundPollingCoordinator(
        interval: const Duration(milliseconds: 25),
        onPoll: () async {
          polls += 1;
        },
        initialState: AppLifecycleState.resumed,
      );

      poller.start();
      expect(poller.isPollingActive, isTrue);
      await Future<void>.delayed(const Duration(milliseconds: 70));
      expect(polls, greaterThanOrEqualTo(1));

      // Leave foreground -> timer cancelled immediately, zero background polls.
      poller.didChangeAppLifecycleState(AppLifecycleState.paused);
      expect(poller.isPollingActive, isFalse);
      final pollsAtPause = polls;
      await Future<void>.delayed(const Duration(milliseconds: 70));
      expect(polls, pollsAtPause);

      poller.didChangeAppLifecycleState(AppLifecycleState.hidden);
      expect(poller.isPollingActive, isFalse);

      // Return to foreground -> polling resumes.
      poller.didChangeAppLifecycleState(AppLifecycleState.resumed);
      expect(poller.isPollingActive, isTrue);

      poller.dispose();
      expect(poller.isPollingActive, isFalse);
    });
  });
}
