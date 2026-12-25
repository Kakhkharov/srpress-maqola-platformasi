interface QueryFormProps {
  action: string;
  name: string;
  label: string;
  placeholder: string;
  button: string;
  defaultValue?: string;
  error?: string;
}

/** One-field GET form (search, article status). Needs at least 3 characters. */
export function QueryForm({
  action,
  name,
  label,
  placeholder,
  button,
  defaultValue,
  error,
}: QueryFormProps) {
  const id = `query-${name}`;
  return (
    <form action={action} method="get" role="search" className="flex flex-col gap-2">
      <label htmlFor={id} className="text-title font-medium">
        {label}
      </label>
      <div className="flex gap-2.5">
        <input
          id={id}
          name={name}
          type="search"
          required
          minLength={3}
          defaultValue={defaultValue}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="input min-w-0 flex-1 inset-shadow-input aria-invalid:border-danger"
        />
        <button type="submit" className="btn shrink-0">
          {button}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-meta text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
