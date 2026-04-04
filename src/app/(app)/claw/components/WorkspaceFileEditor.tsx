'use client';

import { useCallback, useMemo, useRef } from 'react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { useClawFileTree, useClawReadFile } from '../hooks/useClawHooks';
import { useControllerVersion } from '@/hooks/useKiloClaw';
import type { useKiloClawMutations } from '@/hooks/useKiloClaw';
import { FileEditorShell } from './FileEditorShell';
import { FileEditorPane, type FileSaveError } from './FileEditorPane';
import { createOpenclawJsonValidator } from './validateOpenclawJson';
import { useOpenclawConfigValidation } from '../hooks/useOpenclawConfigValidation';

type ClawMutations = ReturnType<typeof useKiloClawMutations>;

function UserFileEditorPane({
  filePath,
  enabled,
  mutations,
  onDirtyChange,
}: {
  filePath: string;
  enabled: boolean;
  mutations: ClawMutations;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const { data, isLoading, error, refetch } = useClawReadFile(filePath, enabled);

  // Get the openclaw version from the controller for validation
  const { data: controllerInfo } = useControllerVersion(enabled);
  const openclawVersion = controllerInfo?.openclawVersion;

  // Monaco editor + module refs for validation markers
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof import('monaco-editor') | null>(null);

  const isOpenclawJson = filePath === 'openclaw.json';

  const { triggerValidation } = useOpenclawConfigValidation(
    editorRef,
    monacoRef,
    openclawVersion,
    isOpenclawJson
  );

  const handleEditorMount = useCallback(
    (editor: MonacoEditor.IStandaloneCodeEditor, monaco: typeof import('monaco-editor')) => {
      editorRef.current = editor;
      monacoRef.current = monaco;
    },
    []
  );

  const handleContentChange = useCallback(
    (content: string) => {
      if (isOpenclawJson) {
        triggerValidation(content);
      }
    },
    [isOpenclawJson, triggerValidation]
  );

  // Validator that checks JSON syntax + reports active Monaco markers as warnings
  const validateBeforeSave = useMemo(
    () => createOpenclawJsonValidator(editorRef, monacoRef),
    [] // refs are stable; factory only needs to run once
  );

  const handleSave = useCallback(
    (
      args: { path: string; content: string; etag?: string },
      callbacks: {
        onSuccess: (result: { etag: string }) => void;
        onError: (err: FileSaveError) => void;
      }
    ) => {
      if (!args.etag) return; // Save is disabled until file loads and ETag is set
      mutations.writeFile.mutate({ ...args, etag: args.etag }, callbacks);
    },
    [mutations.writeFile]
  );

  return (
    <FileEditorPane
      filePath={filePath}
      data={data}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      onSave={handleSave}
      isSaving={mutations.writeFile.isPending}
      onDirtyChange={onDirtyChange}
      validateBeforeSave={validateBeforeSave}
      onEditorMount={handleEditorMount}
      onContentChange={handleContentChange}
    />
  );
}

export function WorkspaceFileEditor({
  enabled,
  mutations,
  onOpenChange,
}: {
  enabled: boolean;
  mutations: ClawMutations;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: tree, isLoading, error, refetch } = useClawFileTree(enabled);

  return (
    <FileEditorShell
      tree={tree}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      onClose={() => onOpenChange(false)}
      renderPane={(selectedPath, onDirtyChange) => (
        <UserFileEditorPane
          key={selectedPath}
          filePath={selectedPath}
          enabled={enabled}
          mutations={mutations}
          onDirtyChange={onDirtyChange}
        />
      )}
    />
  );
}
