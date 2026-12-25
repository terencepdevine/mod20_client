import { useEffect, useState } from "react";
import { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "../services/apiClient";

/**
 * Showing a refused save on a form. The API names each problem's field by
 * its path in the request ("casting.0.prepared"). Each problem goes to the
 * nearest field the form shows errors for (the path, or the nearest parent
 * of it among `fields`): a problem in "casting.0.prepared" shows on
 * "casting". Problems with no such field, and errors that aren't the API's
 * (the network), are returned to show at the top of the form.
 */
export const showApiErrors = <T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[],
): string[] => {
  if (!(error instanceof ApiError) || !error.errors.length) {
    return error instanceof Error ? [error.message] : [];
  }

  const byField = new Map<string, string[]>();
  const top: string[] = [];
  for (const problem of error.errors) {
    const parts = problem.field ? problem.field.split(".") : [];
    let field: string | undefined;
    for (let length = parts.length; length > 0 && !field; length--) {
      const path = parts.slice(0, length).join(".");
      if (fields.includes(path)) field = path;
    }
    if (field) byField.set(field, [...(byField.get(field) ?? []), problem.message]);
    else top.push(problem.message);
  }
  for (const [field, messages] of byField) {
    setError(field as Path<T>, { type: "server", message: messages.join(". ") });
  }
  return top;
};

/**
 * A form's refused save (the mutation's error), shown when it changes: each
 * problem on its field, and the rest returned for the top of the form
 */
export const useApiErrors = <T extends FieldValues>(
  saveError: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[],
): string[] => {
  const [top, setTop] = useState<string[]>([]);
  // fields is a module constant of the form, so it never changes
  useEffect(() => {
    setTop(saveError ? showApiErrors(saveError, setError, fields) : []);
  }, [saveError, setError, fields]);
  return top;
};
