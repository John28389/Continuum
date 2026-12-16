/** A labelled input for the auth forms. */
export function AuthField({
  name,
  label,
  type,
  autoComplete,
  autoFocus,
  defaultValue,
  hint,
  errorId,
}: {
  name: string;
  label: string;
  type: "email" | "password";
  autoComplete: string;
  autoFocus?: boolean;
  /**
   * What the field returns to after the form is submitted. A form action
   * resets its fields, so without this a refused sign-up would also wipe the
   * address the person had just typed.
   */
  defaultValue?: string;
  hint?: string;
  /** The id of the form's error message while one is shown. */
  errorId?: string;
}) {
  const hintId = hint ? `${name}-hint` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        defaultValue={defaultValue}
        required
        aria-describedby={describedBy}
        className="rounded-[--radius-base] border border-border-strong bg-surface-raised px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** The submit button for the auth forms. */
export function AuthSubmit({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-[--radius-base] bg-mission px-4 py-2.5 text-sm font-medium text-mission-foreground transition-opacity disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

/** The form's error, announced to assistive technology when it appears. */
export function AuthError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-danger">
      {message}
    </p>
  );
}

/** A confirmation in place of the form, once its job is done. */
export function AuthNotice({ title, children }: { title?: string; children: string }) {
  return (
    <div
      role="status"
      className="flex flex-col gap-2 rounded-[--radius-base] border border-border p-4"
    >
      {title ? <p className="font-medium">{title}</p> : null}
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
