'use client';

import { useRef, useEffect, useCallback } from 'react';
import type { editor as MonacoEditor, IDisposable } from 'monaco-editor';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ValidationIssue {
  path: string;
  message: string;
  allowedValues?: string[];
}

interface ValidationSuggestion extends ValidationIssue {
  action: 'set' | 'remove';
  defaultValue: unknown;
  defaultNote: string | null;
}

interface ValidateResponse {
  ok: boolean;
  suggestions: ValidationSuggestion[];
}

export interface ConfigValidationState {
  issues: ValidationSuggestion[];
  isValidating: boolean;
}

// ── Redaction ─────────────────────────────────────────────────────────────────
// Replaces all string leaf values with "REDACTED" so secrets never leave the
// browser. Booleans, numbers, nulls, and object keys are preserved.

const REDACTED = 'REDACTED';

function redactConfig(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'boolean' || typeof obj === 'number') return obj;
  if (typeof obj === 'string') return REDACTED;
  if (Array.isArray(obj)) return obj.map(redactConfig);
  if (typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      out[k] = redactConfig(v);
    }
    return out;
  }
  return obj;
}

// ── JSON path → line/col mapping ──────────────────────────────────────────────
// Given a dotted path like "gateway.auth.mode" and JSON source text, finds the
// line and column of the value. Handles array indices via bracket notation
// (e.g., "models.providers.foo.models[0].id").

interface SourcePosition {
  startLine: number;
  startCol: number;
  endLine: number;
  endCol: number;
}

function findPathPosition(text: string, dottedPath: string): SourcePosition | null {
  const segments = dottedPath
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean);

  // Walk the text character by character, tracking our depth in the JSON tree
  // and matching against the path segments. This avoids needing a full AST parser.
  let pos = 0;
  const lines = text.split('\n');

  function offsetToPosition(offset: number): { line: number; col: number } {
    let remaining = offset;
    for (let i = 0; i < lines.length; i++) {
      if (remaining <= lines[i].length) {
        return { line: i + 1, col: remaining + 1 }; // 1-indexed
      }
      remaining -= lines[i].length + 1; // +1 for the \n
    }
    return { line: lines.length, col: 1 };
  }

  // Strategy: for each segment, find the key in the text and advance past it.
  // This is a simplified approach that works for well-formatted JSON.
  for (let si = 0; si < segments.length; si++) {
    const seg = segments[si];
    const isIndex = /^\d+$/.test(seg);

    if (isIndex) {
      // Find the Nth element in the current array
      const idx = parseInt(seg, 10);
      // Skip to opening [
      const bracketPos = text.indexOf('[', pos);
      if (bracketPos === -1) return null;
      pos = bracketPos + 1;

      // Skip through idx elements (counting commas at the same nesting depth)
      let count = 0;
      let depth = 0;
      while (pos < text.length && count < idx) {
        const ch = text[pos];
        if (ch === '{' || ch === '[') depth++;
        else if (ch === '}' || ch === ']') depth--;
        else if (ch === ',' && depth === 0) count++;
        else if (ch === '"') {
          // Skip string content
          pos++;
          while (pos < text.length && text[pos] !== '"') {
            if (text[pos] === '\\') pos++;
            pos++;
          }
        }
        pos++;
      }
      // pos now points to the start area of the target element
    } else {
      // Find "key": in the text, at the current nesting level
      const needle = `"${seg}"`;
      let searchFrom = pos;
      let found = false;

      while (searchFrom < text.length) {
        const keyPos = text.indexOf(needle, searchFrom);
        if (keyPos === -1) break;

        // Check that this key is followed by a colon (allowing whitespace)
        let afterKey = keyPos + needle.length;
        while (afterKey < text.length && /\s/.test(text[afterKey])) afterKey++;
        if (text[afterKey] === ':') {
          pos = afterKey + 1; // past the colon
          found = true;
          break;
        }
        searchFrom = keyPos + 1;
      }

      if (!found) return null;
    }
  }

  // Skip whitespace after the final colon/position to find the value start
  while (pos < text.length && /\s/.test(text[pos])) pos++;

  const start = offsetToPosition(pos);

  // Find the end of the value (scan to the next comma, closing brace, or end of value)
  let depth = 0;
  let endPos = pos;
  while (endPos < text.length) {
    const ch = text[endPos];
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') {
      if (depth === 0) break;
      depth--;
    } else if (ch === ',' && depth === 0) break;
    else if (ch === '"' && depth === 0) {
      // String value — skip to end of string
      endPos++;
      while (endPos < text.length && text[endPos] !== '"') {
        if (text[endPos] === '\\') endPos++;
        endPos++;
      }
      endPos++; // past closing quote
      break;
    }
    endPos++;
  }

  const end = offsetToPosition(endPos);

  return {
    startLine: start.line,
    startCol: start.col,
    endLine: end.line,
    endCol: end.col,
  };
}

// Find the position of a key name itself (for "unrecognized key" errors)
function findKeyPosition(text: string, dottedPath: string): SourcePosition | null {
  // For unrecognized keys, we want to highlight the key, not the value.
  // Use the parent path to navigate, then find the last segment as a key.
  const segments = dottedPath.split('.');
  const keyName = segments[segments.length - 1];
  const parentPath = segments.slice(0, -1).join('.');

  // Navigate to the parent object first
  let searchFrom = 0;
  if (parentPath) {
    const parentPos = findPathPosition(text, parentPath);
    if (!parentPos) return null;
    // Convert parent position back to an offset (approximate)
    let offset = 0;
    const lines = text.split('\n');
    for (let i = 0; i < parentPos.startLine - 1; i++) {
      offset += lines[i].length + 1;
    }
    offset += parentPos.startCol - 1;
    searchFrom = offset;
  }

  // Find the key in the text from searchFrom
  const needle = `"${keyName}"`;
  const keyPos = text.indexOf(needle, searchFrom);
  if (keyPos === -1) return null;

  const lines = text.split('\n');
  function offsetToPos(offset: number): { line: number; col: number } {
    let remaining = offset;
    for (let i = 0; i < lines.length; i++) {
      if (remaining <= lines[i].length) {
        return { line: i + 1, col: remaining + 1 };
      }
      remaining -= lines[i].length + 1;
    }
    return { line: lines.length, col: 1 };
  }

  const start = offsetToPos(keyPos);
  const end = offsetToPos(keyPos + needle.length);

  return {
    startLine: start.line,
    startCol: start.col,
    endLine: end.line,
    endCol: end.col,
  };
}

// ── Validation API call ───────────────────────────────────────────────────────

const VALIDATOR_BASE_URL =
  process.env.NEXT_PUBLIC_OPENCLAW_VALIDATOR_URL ?? 'https://openclaw-config-validator.kilosessions.workers.dev';

async function validateConfig(
  config: unknown,
  version: string
): Promise<ValidateResponse> {
  const redacted = redactConfig(config);
  const res = await fetch(`${VALIDATOR_BASE_URL}/v/${version}/api/validate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ config: redacted }),
  });
  if (!res.ok) {
    throw new Error(`Validation request failed: ${res.status}`);
  }
  return res.json();
}

// ── Main hook ─────────────────────────────────────────────────────────────────

/**
 * Debounced config validation for a Monaco editor showing openclaw.json.
 *
 * Call `triggerValidation(jsonText)` whenever the editor content changes.
 * The hook debounces, parses JSON, calls the validator, and sets Monaco
 * markers on the editor model.
 *
 * @param editorRef - ref to the Monaco editor instance (from onMount)
 * @param monacoRef - ref to the Monaco module (from onMount)
 * @param openclawVersion - the openclaw version to validate against (e.g. "2026.4.2")
 * @param enabled - whether validation is active (set to true only for openclaw.json)
 */
export function useOpenclawConfigValidation(
  editorRef: React.MutableRefObject<MonacoEditor.IStandaloneCodeEditor | null>,
  monacoRef: React.MutableRefObject<typeof import('monaco-editor') | null>,
  openclawVersion: string | null | undefined,
  enabled: boolean
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const disposableRef = useRef<IDisposable | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      abortRef.current?.abort();
      disposableRef.current?.dispose();
    };
  }, []);

  const triggerValidation = useCallback(
    (jsonText: string) => {
      if (!enabled || !openclawVersion || !editorRef.current || !monacoRef.current) return;

      // Debounce: clear any pending validation
      if (timerRef.current) clearTimeout(timerRef.current);
      abortRef.current?.abort();

      timerRef.current = setTimeout(async () => {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco) return;

        // Parse the JSON first
        let parsed: unknown;
        try {
          parsed = JSON.parse(jsonText);
        } catch {
          // JSON syntax errors are already handled by Monaco's built-in JSON validation
          return;
        }

        const controller = new AbortController();
        abortRef.current = controller;

        try {
          const result = await validateConfig(parsed, openclawVersion);

          // Check if this validation was cancelled
          if (controller.signal.aborted) return;

          const model = editor.getModel();
          if (!model) return;

          const markers: MonacoEditor.IMarkerData[] = [];

          for (const suggestion of result.suggestions) {
            const isRemove = suggestion.action === 'remove';

            // For "remove" suggestions, highlight the key; for "set", highlight the value
            const position = isRemove
              ? findKeyPosition(jsonText, suggestion.path)
              : findPathPosition(jsonText, suggestion.path);

            if (!position) continue;

            let message = suggestion.message;
            if (suggestion.allowedValues?.length) {
              message += `\nAllowed: ${suggestion.allowedValues.join(', ')}`;
            }
            if (isRemove) {
              message += '\n(unrecognized key — will be ignored)';
            }

            markers.push({
              severity: isRemove
                ? monaco.MarkerSeverity.Warning
                : monaco.MarkerSeverity.Error,
              message,
              startLineNumber: position.startLine,
              startColumn: position.startCol,
              endLineNumber: position.endLine,
              endColumn: position.endCol,
              source: 'openclaw-config-validator',
            });
          }

          monaco.editor.setModelMarkers(model, 'openclaw-config-validator', markers);
        } catch (err) {
          if (controller.signal.aborted) return;
          // Silently ignore network errors — don't block the user
          console.warn('Config validation failed:', err);
        }
      }, 600); // 600ms debounce
    },
    [enabled, openclawVersion, editorRef, monacoRef]
  );

  // Clear markers when validation is disabled
  useEffect(() => {
    if (!enabled && editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        monacoRef.current.editor.setModelMarkers(model, 'openclaw-config-validator', []);
      }
    }
  }, [enabled, editorRef, monacoRef]);

  return { triggerValidation };
}
