"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/primitives/Button";
import { DialogFooter } from "@/components/primitives/Dialog";
import { Input } from "@/components/primitives/Input";
import type { SaveViewFormValues } from "@/lib/schemas/saved-view";
import { saveViewFormSchema } from "@/lib/schemas/saved-view";

type SaveViewFormProps = {
  initialName: string;
  existingNames: ReadonlyArray<string>;
  serverError: string | null;
  onSubmit: (name: string) => void;
  onCancel: () => void;
};

export const SaveViewForm: React.FC<SaveViewFormProps> = ({
  initialName,
  existingNames,
  serverError,
  onSubmit,
  onCancel,
}) => {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SaveViewFormValues>({
    resolver: zodResolver(saveViewFormSchema),
    defaultValues: { name: initialName },
  });

  const submitForm = handleSubmit((values) => {
    const trimmedName = values.name.trim();
    if (existingNames.includes(trimmedName)) {
      setError("name", {
        type: "manual",
        message: "A view with that name already exists.",
      });
      return;
    }

    onSubmit(trimmedName);
  });

  const fieldErrorMessage = errors.name?.message ?? serverError;

  return (
    <form
      noValidate
      onSubmit={(event) => void submitForm(event)}
      className="space-y-lg"
    >
      <div className="space-y-xs">
        <label
          htmlFor={inputId}
          className="text-label-md text-on-surface block"
        >
          View name
        </label>
        <Input
          id={inputId}
          type="text"
          autoFocus
          maxLength={50}
          placeholder="e.g. My bugs"
          aria-invalid={Boolean(fieldErrorMessage)}
          aria-describedby={fieldErrorMessage ? errorId : undefined}
          {...register("name")}
        />
        {fieldErrorMessage ? (
          <p id={errorId} role="alert" className="text-caption text-error-ink">
            {fieldErrorMessage}
          </p>
        ) : null}
      </div>

      <DialogFooter>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save view
        </Button>
      </DialogFooter>
    </form>
  );
};
