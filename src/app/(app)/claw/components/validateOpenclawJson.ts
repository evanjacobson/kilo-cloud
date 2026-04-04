import type { editor as MonacoEditor } from 'monaco-editor';
import { toast } from 'sonner';

/**
 * Client-side validation for openclaw.json before saving.
 * Returns true if valid, false (with a toast error) if not.
 */
export function validateOpenclawJsonForSave(filePath: string, content: string): boolean {
  if (filePath !== 'openclaw.json') return true;
  try {
    const parsed = JSON.parse(content);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      toast.error('Config must be a JSON object');
      return false;
    }
  } catch {
    toast.error('Invalid JSON — fix syntax errors before saving');
    return false;
  }
  return true;
}

/**
 * Creates a validateBeforeSave function that checks JSON syntax AND
 * active Monaco validation markers from the openclaw config validator.
 *
 * If markers exist, shows a warning toast but still allows the save
 * (returns true) — the markers are informational, not blocking.
 * JSON syntax errors remain blocking.
 */
export function createOpenclawJsonValidator(
  editorRef: React.MutableRefObject<MonacoEditor.IStandaloneCodeEditor | null>,
  monacoRef: React.MutableRefObject<typeof import('monaco-editor') | null>,
): (filePath: string, content: string) => boolean {
  return (filePath: string, content: string): boolean => {
    // Non-openclaw files pass through
    if (filePath !== 'openclaw.json') return true;

    // JSON syntax check (blocking)
    try {
      const parsed = JSON.parse(content);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        toast.error('Config must be a JSON object');
        return false;
      }
    } catch {
      toast.error('Invalid JSON — fix syntax errors before saving');
      return false;
    }

    // Check for config validation markers (non-blocking warning)
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (editor && monaco) {
      const model = editor.getModel();
      if (model) {
        const markers = monaco.editor
          .getModelMarkers({ resource: model.uri })
          .filter(m => m.source === 'openclaw-config-validator');

        const errors = markers.filter(m => m.severity === monaco.MarkerSeverity.Error);
        const warnings = markers.filter(m => m.severity === monaco.MarkerSeverity.Warning);

        if (errors.length > 0) {
          toast.warning(
            `Saving with ${errors.length} config validation error${errors.length !== 1 ? 's' : ''}` +
            (warnings.length ? ` and ${warnings.length} warning${warnings.length !== 1 ? 's' : ''}` : '') +
            '. Check the underlined fields.',
            { duration: 5000 }
          );
        } else if (warnings.length > 0) {
          toast.info(
            `Saving with ${warnings.length} config warning${warnings.length !== 1 ? 's' : ''} (unrecognized keys)`,
            { duration: 3000 }
          );
        }
      }
    }

    // Always allow save — markers are informational
    return true;
  };
}
