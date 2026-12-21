"use client";

import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { SaveViewDialog } from "@/components/forms/SaveViewDialog";
import { Button } from "@/components/primitives/Button";
import { SavedViewSelector } from "@/components/views/SavedViewSelector";
import { useCreateSavedView } from "@/hooks/mutations/useCreateSavedView";
import type { DeleteSavedViewVariables } from "@/hooks/mutations/useDeleteSavedView";
import { useDeleteSavedView } from "@/hooks/mutations/useDeleteSavedView";
import { useSavedViews } from "@/hooks/queries/useSavedViews";
import { isTaskFiltersEmpty } from "@/lib/filters/specs";
import { resolveActiveSavedView } from "@/lib/saved-views/active";
import type { TaskFilters } from "@/lib/types/filter";
import type { ActiveSavedViewState, SavedView } from "@/lib/types/saved-view";

type SaveViewDialogState = {
  open: boolean;
  sessionKey: number;
  initialName: string;
  filters: TaskFilters | null;
  serverError: string | null;
};

type SavedViewMutationNotice = {
  message: string;
  failedSave?: {
    name: string;
    filters: TaskFilters;
    serverError: string;
  };
};

type SavedViewControlProps = {
  teamId: string;
  currentUserId: string;
  filters: TaskFilters;
  isAnyDialogOpenRef: React.RefObject<boolean>;
  onSelectFilters: (filters: TaskFilters) => void;
  onDialogOpenChange: (open: boolean) => void;
  children: (selector: React.ReactNode) => React.ReactNode;
};

export const SavedViewControl: React.FC<SavedViewControlProps> = ({
  teamId,
  currentUserId,
  filters,
  isAnyDialogOpenRef,
  onSelectFilters,
  onDialogOpenChange,
  children,
}) => {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [saveViewDialog, setSaveViewDialog] = useState<SaveViewDialogState>({
    open: false,
    sessionKey: 0,
    initialName: "",
    filters: null,
    serverError: null,
  });
  const [mutationNotice, setMutationNotice] =
    useState<SavedViewMutationNotice | null>(null);

  const {
    data: savedViews,
    isPending,
    isError,
    error,
    refetch,
  } = useSavedViews(teamId);

  const createSavedViewMutation = useCreateSavedView({
    teamId,
    currentUserId,
  });

  const handleDeleteSavedViewError = useCallback(
    (mutationError: Error, variables: DeleteSavedViewVariables) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : "Could not delete view.";
      setMutationNotice({
        message: `Could not delete "${variables.viewName}": ${message}`,
      });
    },
    [],
  );

  const deleteSavedViewMutation = useDeleteSavedView({
    teamId,
    onDeleteError: handleDeleteSavedViewError,
  });

  useEffect(() => {
    onDialogOpenChange(saveViewDialog.open);
  }, [saveViewDialog.open, onDialogOpenChange]);

  const hasLoadedViews = savedViews !== undefined;
  const resolvedSavedViews = savedViews ?? [];

  let activeState: ActiveSavedViewState | null;
  if (isTaskFiltersEmpty(filters)) {
    activeState = { kind: "all" };
  } else if (hasLoadedViews) {
    activeState = resolveActiveSavedView(filters, resolvedSavedViews);
  } else {
    activeState = null;
  }

  function handleOpenSaveViewDialog(): void {
    setMutationNotice(null);
    isAnyDialogOpenRef.current = true;
    onDialogOpenChange(true);
    setSaveViewDialog((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      initialName: "",
      filters,
      serverError: null,
    }));
  }

  function handleReopenFailedSave(): void {
    const failedSave = mutationNotice?.failedSave;
    if (!failedSave) {
      return;
    }

    setMutationNotice(null);
    isAnyDialogOpenRef.current = true;
    onDialogOpenChange(true);
    setSaveViewDialog((prev) => ({
      open: true,
      sessionKey: prev.sessionKey + 1,
      initialName: failedSave.name,
      filters: failedSave.filters,
      serverError: failedSave.serverError,
    }));
  }

  function handleCloseSaveViewDialog(): void {
    onDialogOpenChange(false);
    setSaveViewDialog((prev) => ({
      ...prev,
      open: false,
      initialName: "",
      filters: null,
      serverError: null,
    }));
  }

  function handleSaveViewSubmit(name: string): void {
    const targetFilters = saveViewDialog.filters ?? filters;
    setMutationNotice(null);
    isAnyDialogOpenRef.current = false;
    onDialogOpenChange(false);
    setSaveViewDialog((prev) => ({
      ...prev,
      open: false,
      initialName: "",
      filters: null,
      serverError: null,
    }));

    createSavedViewMutation.mutate(
      { name, filters: targetFilters },
      {
        onError: (mutationError) => {
          const serverError =
            mutationError instanceof Error
              ? mutationError.message
              : "Could not save view.";

          if (isAnyDialogOpenRef.current) {
            setMutationNotice({
              message: `Could not save view "${name}": ${serverError}`,
              failedSave: {
                name,
                filters: targetFilters,
                serverError,
              },
            });
            return;
          }

          isAnyDialogOpenRef.current = true;
          onDialogOpenChange(true);
          setSaveViewDialog((prev) => ({
            open: true,
            sessionKey: prev.sessionKey + 1,
            initialName: name,
            filters: targetFilters,
            serverError,
          }));
        },
      },
    );
  }

  function handleDeleteSavedView(view: SavedView): void {
    setMutationNotice(null);
    deleteSavedViewMutation.mutate({
      viewId: view.id,
      viewName: view.name,
    });
  }

  const loadErrorMessage =
    error instanceof Error ? error.message : "Failed to load saved views.";

  const selector = (
    <SavedViewSelector
      savedViews={resolvedSavedViews}
      activeState={activeState}
      isLoading={isPending}
      hasLoadError={isError}
      triggerRef={triggerRef}
      onSelectFilters={onSelectFilters}
      onRequestSaveView={handleOpenSaveViewDialog}
      onDeleteView={handleDeleteSavedView}
    />
  );

  return (
    <>
      {children(selector)}

      {isError ? (
        <div
          role="alert"
          className="border-error-ink/25 bg-error-surface px-md py-xs gap-md flex items-center justify-between rounded-md border"
        >
          <p className="text-caption text-error-ink">
            {hasLoadedViews
              ? `Could not refresh saved views: ${loadErrorMessage}`
              : `Could not load saved views: ${loadErrorMessage}`}
          </p>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      ) : null}

      {mutationNotice ? (
        <div
          role="alert"
          className="border-error-ink/25 bg-error-surface px-md py-xs gap-md flex items-center justify-between rounded-md border"
        >
          <p className="text-caption text-error-ink">
            {mutationNotice.message}
          </p>
          <div className="gap-xs flex shrink-0 items-center">
            {mutationNotice.failedSave ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleReopenFailedSave}
              >
                Reopen
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMutationNotice(null)}
            >
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      <SaveViewDialog
        open={saveViewDialog.open}
        sessionKey={saveViewDialog.sessionKey}
        initialName={saveViewDialog.initialName}
        existingNames={resolvedSavedViews.map((view) => view.name)}
        serverError={saveViewDialog.serverError}
        returnFocusToRef={triggerRef}
        onSubmit={handleSaveViewSubmit}
        onRequestClose={handleCloseSaveViewDialog}
      />
    </>
  );
};
