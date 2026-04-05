'use client';

import { useRef, useEffect, useCallback } from 'react';
import type { editor as MonacoEditor, IDisposable } from 'monaco-editor';
import { loadSchema, isVersionSupported, type OpenClawSchemaModule } from '@kilocode/openclaw-config-schema';

// ── JSON path → line/col mapping ──────────────────────────────────────────────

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

  let pos = 0;
  const lines = text.split('\n');

  function offsetToPosition(offset: number): { line: number; col: number } {
    let remaining = offset;
    for (let i = 0; i < lines.length; i++) {
      if (remaining <= lines[i].length) {
        return { line: i + 1, col: remaining + 1 };
      }
      remaining -= lines[i].length + 1;
    }
    return { line: lines.length, col: 1 };
  }

  for (let si = 0; si < segments.length; si++) {
    const seg = segments[si];
    const isIndex = /^\d+$/.test(seg);

    if (isIndex) {
      const idx = parseInt(seg, 10);
      const bracketPos = text.indexOf('[', pos);
      if (bracketPos === -1) return null;
      pos = bracketPos + 1;

      let count = 0;
      let depth = 0;
      while (pos < text.length && count < idx) {
        const ch = text[pos];
        if (ch === '{' || ch === '[') depth++;
        else if (ch === '}' || ch === ']') depth--;
        else if (ch === ',' && depth === 0) count++;
        else if (ch === '"') {
          pos++;
          while (pos < text.length && text[pos] !== '"') {
            if (text[pos] === '\\') pos++;
            pos++;
          }
        }
        pos++;
      }
    } else {
      const needle = `"${seg}"`;
      let searchFrom = pos;
      let found = false;

      while (searchFrom < text.length) {
        const keyPos = text.indexOf(needle, searchFrom);
        if (keyPos === -1) break;

        let afterKey = keyPos + needle.length;
        while (afterKey < text.length && /\s/.test(text[afterKey])) afterKey++;
        if (text[afterKey] === ':') {
          pos = afterKey + 1;
          found = true;
          break;
        }
        searchFrom = keyPos + 1;
      }

      if (!found) return null;
    }
  }

  while (pos < text.length && /\s/.test(text[pos])) pos++;

  const start = offsetToPosition(pos);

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
      endPos++;
      while (endPos < text.length && text[endPos] !== '"') {
        if (text[endPos] === '\\') endPos++;
        endPos++;
      }
      endPos++;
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

function findKeyPosition(text: string, dottedPath: string): SourcePosition | null {
  const segments = dottedPath.split('.');
  const keyName = segments[segments.length - 1];
  const parentPath = segments.slice(0, -1).join('.');

  let searchFrom = 0;
  if (parentPath) {
    const parentPos = findPathPosition(text, parentPath);
    if (!parentPos) return null;
    let offset = 0;
    const lines = text.split('\n');
    for (let i = 0; i < parentPos.startLine - 1; i++) {
      offset += lines[i].length + 1;
    }
    offset += parentPos.startCol - 1;
    searchFrom = offset;
  }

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

// ── Zod issue → Monaco marker mapping ─────────────────────────────────────────

interface ZodIssue {
  path: (string | number)[];
  code: string;
  message: string;
  keys?: string[];      // present on unrecognized_keys
  options?: string[];    // present on invalid_enum_value / invalid_union
  expected?: string;
  received?: string;
}

/**
 * Convert a Zod issue's path array to a dotted string.
 * For "unrecognized_keys" issues, appends each unrecognized key to the path
 * so markers highlight the specific bad keys.
 */
function zodIssueToMarkers(
  issue: ZodIssue,
  jsonText: string,
  monaco: typeof import('monaco-editor'),
): MonacoEditor.IMarkerData[] {
  const basePath = issue.path.map(String).join('.');

  // Unrecognized keys: one marker per key
  if (issue.code === 'unrecognized_keys' && issue.keys?.length) {
    return issue.keys.flatMap((key) => {
      const fullPath = basePath ? `${basePath}.${key}` : key;
      const position = findKeyPosition(jsonText, fullPath);
      if (!position) return [];
      return [{
        severity: monaco.MarkerSeverity.Warning,
        message: `Unrecognized key: "${key}"\n(will be ignored)`,
        startLineNumber: position.startLine,
        startColumn: position.startCol,
        endLineNumber: position.endLine,
        endColumn: position.endCol,
        source: 'openclaw-config-validator',
      }];
    });
  }

  // All other issues: marker on the value
  const dottedPath = basePath || '(root)';
  const position = findPathPosition(jsonText, dottedPath);
  if (!position) return [];

  let message = issue.message;
  if (issue.options?.length) {
    message += `\nAllowed: ${issue.options.join(', ')}`;
  }

  return [{
    severity: monaco.MarkerSeverity.Error,
    message,
    startLineNumber: position.startLine,
    startColumn: position.startCol,
    endLineNumber: position.endLine,
    endColumn: position.endCol,
    source: 'openclaw-config-validator',
  }];
}

// ── Main hook ─────────────────────────────────────────────────────────────────

/**
 * Client-side config validation for a Monaco editor showing openclaw.json.
 *
 * Loads the Zod schema for the given openclaw version (code-split per version),
 * then runs safeParse() entirely in the browser — no network calls, no
 * redaction needed, no false positives.
 *
 * @param editorRef - ref to the Monaco editor instance (from onMount)
 * @param monacoRef - ref to the Monaco module (from onMount)
 * @param openclawVersion - the openclaw version to validate against
 * @param enabled - whether validation is active (true only for openclaw.json)
 */
export function useOpenclawConfigValidation(
  editorRef: React.MutableRefObject<MonacoEditor.IStandaloneCodeEditor | null>,
  monacoRef: React.MutableRefObject<typeof import('monaco-editor') | null>,
  openclawVersion: string | null | undefined,
  enabled: boolean
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const schemaRef = useRef<OpenClawSchemaModule | null>(null);
  const disposableRef = useRef<IDisposable | null>(null);

  // Load the schema when version changes
  useEffect(() => {
    if (!enabled || !openclawVersion) return;
    if (!isVersionSupported(openclawVersion)) {
      console.warn(`No config schema available for openclaw ${openclawVersion}`);
      return;
    }

    let cancelled = false;
    loadSchema(openclawVersion).then((mod) => {
      if (!cancelled && mod) {
        schemaRef.current = mod;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, openclawVersion]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      disposableRef.current?.dispose();
    };
  }, []);

  const triggerValidation = useCallback(
    (jsonText: string) => {
      if (!enabled || !openclawVersion || !editorRef.current || !monacoRef.current) return;

      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        const schema = schemaRef.current;
        if (!editor || !monaco) return;

        // Parse the JSON first
        let parsed: unknown;
        try {
          parsed = JSON.parse(jsonText);
        } catch {
          // JSON syntax errors are handled by Monaco's built-in JSON validation
          return;
        }

        // If the schema hasn't loaded yet, skip (it will be triggered on next change)
        if (!schema) return;

        const result = schema.OpenClawSchema.safeParse(parsed);

        const model = editor.getModel();
        if (!model) return;

        if (result.success) {
          monaco.editor.setModelMarkers(model, 'openclaw-config-validator', []);
          return;
        }

        // Map Zod issues to Monaco markers
        const markers: MonacoEditor.IMarkerData[] = [];
        for (const issue of result.error.issues as ZodIssue[]) {
          markers.push(...zodIssueToMarkers(issue, jsonText, monaco));
        }

        monaco.editor.setModelMarkers(model, 'openclaw-config-validator', markers);
      }, 300); // 300ms debounce — faster than before since there's no network call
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
