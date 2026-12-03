import { SafeAppError } from '@azync/security';
import type { GatewayMessage } from './types.js';

export interface CompactionOptions {
  systemPrompt?: string;
  messages: GatewayMessage[];
  maxContextTokens: number;
  reservedOutputTokens?: number;
}

export interface CompactionResult {
  systemPrompt?: string;
  messages: GatewayMessage[];
  droppedTurns: number;
  estimatedTokens: number;
}

export function estimateTextTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return Math.ceil(trimmed.length / 4) + 4;
}

export function estimateMessageTokens(msg: GatewayMessage): number {
  if (typeof msg.content === 'string') {
    return estimateTextTokens(msg.content) + 4;
  }
  let total = 4;
  for (const block of msg.content) {
    if (block.type === 'text') {
      total += estimateTextTokens(block.text);
    } else if (block.type === 'tool_use') {
      total += estimateTextTokens(block.name) + estimateTextTokens(JSON.stringify(block.input));
    } else {
      total += estimateTextTokens(block.content);
    }
  }
  return total;
}

function hasToolUseBlocks(msg: GatewayMessage): string[] {
  if (typeof msg.content === 'string') {
    return [];
  }
  return msg.content.filter((b) => b.type === 'tool_use').map((b) => b.id);
}

function hasToolResultIds(msg: GatewayMessage): string[] {
  const ids: string[] = [];
  if (msg.role === 'tool' && msg.toolCallId) {
    ids.push(msg.toolCallId);
  }
  if (Array.isArray(msg.content)) {
    for (const block of msg.content) {
      if (block.type === 'tool_result') {
        ids.push(block.toolUseId);
      }
    }
  }
  return ids;
}

/**
 * Groups messages into atomic units so tool_use + matching tool_result turns are never split,
 * preventing orphan tool_result messages after context compaction (GW12).
 */
function groupAtomicUnits(messages: GatewayMessage[]): GatewayMessage[][] {
  const units: GatewayMessage[][] = [];
  let i = 0;
  while (i < messages.length) {
    const current = messages[i]!;
    const toolUseIds = hasToolUseBlocks(current);
    if (toolUseIds.length === 0) {
      units.push([current]);
      i += 1;
      continue;
    }

    const group: GatewayMessage[] = [current];
    const pendingIds = new Set(toolUseIds);
    let j = i + 1;
    while (j < messages.length && pendingIds.size > 0) {
      const candidate = messages[j]!;
      const resultIds = hasToolResultIds(candidate);
      if (resultIds.length === 0) {
        break;
      }
      group.push(candidate);
      for (const id of resultIds) {
        pendingIds.delete(id);
      }
      j += 1;
    }
    units.push(group);
    i = j;
  }
  return units;
}

/**
 * Deterministically compacts conversation turns within maxContextTokens while preserving
 * systemPrompt and tool_use/tool_result pair integrity (GW12).
 */
export function compactGatewayContext(options: CompactionOptions): CompactionResult {
  const reservedOutput = options.reservedOutputTokens ?? 0;
  const availableBudget = options.maxContextTokens - reservedOutput;
  const systemTokens = options.systemPrompt ? estimateTextTokens(options.systemPrompt) : 0;

  if (availableBudget <= 0 || systemTokens > availableBudget) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'System prompt and reserved output exceed maxContextTokens budget',
    );
  }

  const units = groupAtomicUnits(options.messages);
  if (units.length === 0) {
    return {
      systemPrompt: options.systemPrompt,
      messages: [],
      droppedTurns: 0,
      estimatedTokens: systemTokens,
    };
  }

  const unitCosts = units.map((u) => u.reduce((acc, m) => acc + estimateMessageTokens(m), 0));
  const lastUnitCost = unitCosts[unitCosts.length - 1] ?? 0;
  if (systemTokens + lastUnitCost > availableBudget) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'Minimum required latest turn exceeds maxContextTokens budget',
    );
  }

  const keptUnits: GatewayMessage[][] = [];
  let runningTokens = systemTokens;
  for (let idx = units.length - 1; idx >= 0; idx -= 1) {
    const cost = unitCosts[idx]!;
    if (runningTokens + cost > availableBudget) {
      break;
    }
    runningTokens += cost;
    keptUnits.unshift(units[idx]!);
  }

  const keptMessages = keptUnits.flat();
  const droppedTurns = options.messages.length - keptMessages.length;

  return {
    systemPrompt: options.systemPrompt,
    messages: keptMessages,
    droppedTurns,
    estimatedTokens: runningTokens,
  };
}
