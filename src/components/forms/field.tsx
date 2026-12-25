import type { ComponentProps, ReactNode } from "react";

interface FieldShellProps {
  id: string;
  label: string;
  required?: boolean;
  requiredLabel?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

/** Label above the control, red asterisk for required fields, hint and error text below. */
function FieldShell({
  id,
  label,
  required,
  requiredLabel,
  hint,
  error,
  children,
}: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-button text-control-text">
        {label}
        {required && (
          <>
            {" "}
            <span aria-hidden="true" className="text-danger">
              *
            </span>
            {requiredLabel && <span className="sr-only">({requiredLabel})</span>}
          </>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-meta text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-meta text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

type TextFieldProps = Omit<ComponentProps<"input">, "id"> &
  Omit<FieldShellProps, "children"> & { id: string };

export function TextField({
  id,
  label,
  required,
  requiredLabel,
  hint,
  error,
  className = "",
  ...props
}: TextFieldProps) {
  return (
    <FieldShell {...{ id, label, required, requiredLabel, hint, error }}>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`input inset-shadow-input aria-invalid:border-danger ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

type SelectFieldProps = Omit<ComponentProps<"select">, "id"> &
  Omit<FieldShellProps, "children"> & { id: string };

export function SelectField({
  id,
  label,
  required,
  requiredLabel,
  hint,
  error,
  className = "",
  children,
  ...props
}: SelectFieldProps) {
  return (
    <FieldShell {...{ id, label, required, requiredLabel, hint, error }}>
      <select
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`input aria-invalid:border-danger ${className}`}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

type TextAreaFieldProps = Omit<ComponentProps<"textarea">, "id"> &
  Omit<FieldShellProps, "children"> & { id: string };

export function TextAreaField({
  id,
  label,
  required,
  requiredLabel,
  hint,
  error,
  className = "",
  ...props
}: TextAreaFieldProps) {
  return (
    <FieldShell {...{ id, label, required, requiredLabel, hint, error }}>
      <textarea
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`input h-auto min-h-24 inset-shadow-input aria-invalid:border-danger ${className}`}
        {...props}
      />
    </FieldShell>
  );
}
