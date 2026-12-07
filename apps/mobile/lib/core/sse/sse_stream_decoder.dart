import 'dart:async';
import 'dart:convert';

import 'package:mobile/core/contracts/mobile_contracts.dart';

/// Optional synthetic SSE client stream decoder (`F06`).
/// Handles split UTF-8 byte chunks (e.g. multi-byte Vietnamese diacritics),
/// deduplicates repeated event IDs, and signals fallback on stream disconnect.
class SseStreamDecoder {
  SseStreamDecoder({Set<String>? initialSeenIds})
      : _seenIds = initialSeenIds ?? <String>{};

  final Set<String> _seenIds;
  bool fallbackToPollingTriggered = false;

  Stream<SseEventEnvelope> decodeBytes(
    Stream<List<int>> byteStream, {
    void Function()? onDisconnectFallback,
  }) async* {
    final utf8Stream = byteStream.transform(utf8.decoder);
    final buffer = StringBuffer();
    String currentId = '';
    String currentEvent = 'message';
    final dataLines = <String>[];

    SseEventEnvelope? flushEvent() {
      if (dataLines.isEmpty && currentId.isEmpty) {
        return null;
      }
      final id = currentId;
      final event = currentEvent;
      final data = dataLines.join('\n');
      currentId = '';
      currentEvent = 'message';
      dataLines.clear();

      if (id.isNotEmpty && !_seenIds.add(id)) {
        return null;
      }
      return SseEventEnvelope(id: id, event: event, data: data);
    }

    try {
      await for (final chunk in utf8Stream) {
        buffer.write(chunk);
        final content = buffer.toString();
        final lines = content.split('\n');
        buffer.clear();
        if (!content.endsWith('\n')) {
          buffer.write(lines.removeLast());
        } else {
          lines.removeLast();
        }

        for (final rawLine in lines) {
          final line = rawLine.endsWith('\r')
              ? rawLine.substring(0, rawLine.length - 1)
              : rawLine;
          if (line.isEmpty) {
            final envelope = flushEvent();
            if (envelope != null) {
              yield envelope;
            }
            continue;
          }
          if (line.startsWith(':')) {
            continue;
          }
          if (line.startsWith('id:')) {
            currentId = line.substring(3).trim();
          } else if (line.startsWith('event:')) {
            currentEvent = line.substring(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.add(line.substring(5).trimLeft());
          }
        }
      }
      final trailing = flushEvent();
      if (trailing != null) {
        yield trailing;
      }
    } catch (_) {
      // Fall through to finally so both stream errors and clean EOF trigger fallback.
    } finally {
      fallbackToPollingTriggered = true;
      onDisconnectFallback?.call();
    }
  }
}
