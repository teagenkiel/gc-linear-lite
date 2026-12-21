"use client";

import type React from "react";

import { Button } from "@/components/primitives/Button";
import type {
  EditRecoveryState,
  FailedCreateDraft,
} from "@/hooks/useTaskDialogs";

type ErrorBannerProps = {
  message: React.ReactNode;
  actions: React.ReactNode;
};

const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, actions }) => {
  return (
    <div
      role="alert"
      className="border-error-ink/25 bg-error-surface px-lg py-md gap-md flex flex-col items-start justify-between rounded-lg border sm:flex-row sm:items-center"
    >
      <p className="text-body-md text-error-ink">{message}</p>
      {actions}
    </div>
  );
};

type DraftRecoveryBannerProps = {
  message: React.ReactNode;
  onReopen: () => void;
  onDismiss: () => void;
};

const DraftRecoveryBanner: React.FC<DraftRecoveryBannerProps> = ({
  message,
  onReopen,
  onDismiss,
}) => {
  return (
    <ErrorBanner
      message={message}
      actions={
        <div className="gap-sm flex shrink-0 items-center">
          <Button variant="secondary" size="sm" onClick={onReopen}>
            Reopen draft
          </Button>
          <Button variant="ghost" size="sm" onClick={onDismiss}>
            Dismiss
          </Button>
        </div>
      }
    />
  );
};

type TeamHomeErrorBannerProps = {
  message: string;
  onRetry: () => void;
};

export const TeamHomeErrorBanner: React.FC<TeamHomeErrorBannerProps> = ({
  message,
  onRetry,
}) => {
  return (
    <ErrorBanner
      message={message}
      actions={
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      }
    />
  );
};

export const TeamHomeSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading tasks"
      className="space-y-lg"
    >
      <div className="border-border bg-surface p-md space-y-md rounded-lg border">
        <div className="bg-surface-muted h-5 w-28 animate-pulse rounded-sm" />
        <div className="gap-sm flex flex-wrap">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="size-task-card-size bg-surface-muted animate-pulse rounded-md"
            />
          ))}
        </div>
      </div>

      <div className="border-border bg-surface p-md space-y-md rounded-lg border">
        <div className="bg-surface-muted h-5 w-24 animate-pulse rounded-sm" />
        <div className="gap-sm grid grid-cols-[repeat(auto-fill,var(--spacing-task-card-size))]">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="size-task-card-size bg-surface-muted animate-pulse rounded-md"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

type TaskRecoveryBannersProps = {
  failedCreateDraft: FailedCreateDraft | null;
  failedEdits: ReadonlyArray<EditRecoveryState>;
  onReopenCreateDraft: () => void;
  onDismissCreateDraft: () => void;
  onReopenDraft: (identifier: string) => void;
  onDismiss: (identifier: string) => void;
};

export const TaskRecoveryBanners: React.FC<TaskRecoveryBannersProps> = ({
  failedCreateDraft,
  failedEdits,
  onReopenCreateDraft,
  onDismissCreateDraft,
  onReopenDraft,
  onDismiss,
}) => {
  if (!failedCreateDraft && failedEdits.length === 0) {
    return null;
  }

  return (
    <div className="space-y-sm">
      {failedCreateDraft ? (
        <DraftRecoveryBanner
          message={`New task could not be created: ${failedCreateDraft.serverError}`}
          onReopen={onReopenCreateDraft}
          onDismiss={onDismissCreateDraft}
        />
      ) : null}

      {failedEdits.map((failedEdit) => (
        <DraftRecoveryBanner
          key={failedEdit.taskIdentifier}
          message={
            <>
              <span className="text-mono-sm mr-xs font-mono">
                {failedEdit.taskIdentifier}
              </span>
              <span>could not be saved: {failedEdit.serverError}</span>
            </>
          }
          onReopen={() => onReopenDraft(failedEdit.taskIdentifier)}
          onDismiss={() => onDismiss(failedEdit.taskIdentifier)}
        />
      ))}
    </div>
  );
};
