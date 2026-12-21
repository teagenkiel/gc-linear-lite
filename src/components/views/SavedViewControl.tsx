"use client";

import type React from "react";
import { useCallback, useRef, useState } from "react";

import { SaveViewForm } from "@/components/forms/SaveViewForm";
import { Button } from "@/components/primitives/Button";
import { SavedViewSelector } from "@/components/views/SavedViewSelector";
import { useCreateSavedView } from "@/hooks/mutations/useCreateSavedView";
import type { DeleteSavedViewVariables } from "@/hooks/mutations/useDeleteSavedView";
import { useDeleteSavedView } from "@/hooks/mutations/useDeleteSavedView";
import { useSavedViews } from "@/hooks/queries/useSavedViews";
import { useDialog } from "@/hooks/useDialog";
import { resolveActiveSavedView } from "@/lib/saved-views/active";
import type { TaskFilters } from "@/lib/types/filter";
import type { SavedView } from "@/lib/types/saved-view";

type SavedViewMutationNotice = {
  message: string;
  failedSave?: {
    name: string;
    filters: TaskFilters;
    serverError: string;
  };
};

type SavedViewAlertProps = {
  message: string;
  actions: React.ReactNode;
};

const SavedViewAlert: React.FC<SavedViewAlertProps> = ({
  message,
  actions,
}) => {
  return (
    <div
      role="alert"
      className="border-error-ink/25 bg-error-surface px-md py-xs gap-md flex items-center justify-between rounded-md border"
    >
      <p className="text-caption text-error-ink">{message}</p>
      <div className="gap-xs flex shrink-0 items-center">{actions}</div>
    </div>
  );
};

type SavedViewControlProps = {
  teamId: string;
  currentUserId: string;
  filters: TaskFilters;
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  onMenuCloseAutoFocus?: (event: Event) => void;
  onSelectFilters: (filters: TaskFilters) => void;
  children: (selector: React.ReactNode) => React.ReactNode;
};

export const SavedViewControl: React.FC<SavedViewControlProps> = ({
  teamId,
  currentUserId,
  filters,
  menuOpen,
  onMenuOpenChange,
  onMenuCloseAutoFocus,
  onSelectFilters,
  children,
}) => {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const saveSessionCounterRef = useRef(0);
  const [mutationNotice, setMutationNotice] =
    useState<SavedViewMutationNotice | null>(null);

  const { openDialog, closeDialog, isDialogOpenRef } = useDialog();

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
      const message = mutationError.message || "Could not delete view.";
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

  const hasLoadedViews = savedViews !== undefined;
  const resolvedSavedViews = savedViews ?? [];
  const activeState = resolveActiveSavedView(filters, savedViews);

  function openSaveDialog(draft: {
    initialName: string;
    filters: TaskFilters;
    serverError: string | null;
  }): boolean {
    saveSessionCounterRef.current += 1;
    const dialogKey = `save-view:${saveSessionCounterRef.current}`;

    const opened = openDialog({
      key: dialogKey,
      title: "Save view",
      description: "Save the current filters as a personal view for this team.",
      hideDescription: false,
      size: "md",
      returnFocusToRef: triggerRef,
      content: (
        <SaveViewForm
          initialName={draft.initialName}
          existingNames={resolvedSavedViews.map((view) => view.name)}
          serverError={draft.serverError}
          onSubmit={(name) => handleSaveViewSubmit(name, draft.filters)}
          onCancel={() => closeDialog()}
        />
      ),
    });

    if (opened) {
      setMutationNotice(null);
    }

    return opened;
  }

  function handleOpenSaveViewDialog(): void {
    openSaveDialog({ initialName: "", filters, serverError: null });
  }

  function handleReopenFailedSave(): void {
    const failedSave = mutationNotice?.failedSave;
    if (!failedSave) {
      return;
    }

    openSaveDialog({
      initialName: failedSave.name,
      filters: failedSave.filters,
      serverError: failedSave.serverError,
    });
  }

  function handleSaveViewSubmit(
    name: string,
    targetFilters: TaskFilters,
  ): void {
    setMutationNotice(null);
    closeDialog({ force: true, reason: "programmatic" });

    createSavedViewMutation.mutate(
      { name, filters: targetFilters },
      {
        onError: (mutationError) => {
          const serverError = mutationError.message || "Could not save view.";

          if (
            isDialogOpenRef.current ||
            !openSaveDialog({
              initialName: name,
              filters: targetFilters,
              serverError,
            })
          ) {
            setMutationNotice({
              message: `Could not save view "${name}": ${serverError}`,
              failedSave: {
                name,
                filters: targetFilters,
                serverError,
              },
            });
          }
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
      open={menuOpen}
      onOpenChange={onMenuOpenChange}
      onCloseAutoFocus={onMenuCloseAutoFocus}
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
        <SavedViewAlert
          message={
            hasLoadedViews
              ? `Could not refresh saved views: ${loadErrorMessage}`
              : `Could not load saved views: ${loadErrorMessage}`
          }
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          }
        />
      ) : null}

      {mutationNotice ? (
        <SavedViewAlert
          message={mutationNotice.message}
          actions={
            <>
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
            </>
          }
        />
      ) : null}
    </>
  );
};
