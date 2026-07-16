/**
 * @license
 * Copyright 2025 Qwen
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Custom error to signal invalid model stream content that should be retried.
 */
export class InvalidStreamError extends Error {
  readonly type:
    | 'NO_FINISH_REASON'
    | 'NO_RESPONSE_TEXT'
    | 'PROTOCOL_TAG_LEAK'
    | 'MALFORMED_TOOL_CALL'
    | 'CHAT_FORMAT_PARSE';

  constructor(message: string, type: InvalidStreamError['type']) {
    super(message);
    this.name = 'InvalidStreamError';
    this.type = type;
  }
}

/**
 * Detects a provider-side chat-format parse failure: the server's chat
 * parser rejected the model's sampled output. llama.cpp reports it as
 * "The model produced output that does not match the expected <format>
 * format" (e.g. peg-native, peg-simple, peg-gemma4). The output is
 * sampling noise, not a client or transport fault, so a regeneration
 * usually succeeds — callers map it onto the invalid-stream retry path.
 */
export function isProviderChatFormatParseError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return message
    .toLowerCase()
    .includes('produced output that does not match the expected');
}
