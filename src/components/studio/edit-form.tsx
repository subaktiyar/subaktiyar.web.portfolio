"use client";
import Link from "next/link";
import {
  startTransition,
  useActionState,
  useContext,
  useMemo,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import type { FormState } from "@/lib/forms";
import { FormContext } from "./form-context";

type Props = {
  title: string;
  submitLabel?: string;
  viewHref?: string;
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: ReactNode;
};

export function EditForm({ title, submitLabel = "Save changes", viewHref, action, children }: Props) {
  const [state, save, pending] = useActionState(action, {});
  const [changed, setChanged] = useState(false);
  const [uploads, setUploads] = useState(0);
  const errors = state.errors;
  const context = useMemo(
    () => ({
      errors: errors ?? {},
      countUploads: (change: 1 | -1) => setUploads((n) => n + change),
      markChanged: () => setChanged(true),
    }),
    [errors],
  );

  // Lewat onSubmit, bukan `action`, supaya React tidak mengosongkan isian saat ada error
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploads || pending) return; // Enter tidak boleh menyimpan sebelum gambar selesai
    const form = new FormData(event.currentTarget);
    setChanged(false);
    startTransition(() => save(form));
  }

  return (
    <form onSubmit={submit} onInput={() => setChanged(true)} noValidate>
      <div className="bar">
        <h1>{title}</h1>
        <span role="status" className={errors ? "notice" : "status"}>
          {pending
            ? "Saving"
            : uploads
              ? "Uploading"
              : errors
              ? (errors.form ?? "Check the marked fields.")
              : state.saved && !changed
                ? "Saved"
                : ""}
        </span>
        {viewHref && (
          <Link className="btn" href={viewHref}>
            View on site
          </Link>
        )}
        <button className="btn main" disabled={pending || uploads > 0}>
          {submitLabel}
        </button>
      </div>
      <FormContext value={context}>
        <div className="form">{children}</div>
      </FormContext>
    </form>
  );
}

type FieldProps = {
  name: string;
  label: string;
  value?: string | number | null;
  help?: string;
  rows?: number;
  type?: "text" | "date" | "month" | "email" | "url" | "number";
  options?: Record<string, string>;
};

export function Field({ name, label, value, help, rows, type = "text", options }: FieldProps) {
  const error = useContext(FormContext).errors[name];
  const note = error || help ? `${name}-note` : undefined;
  const shared = {
    name,
    className: "f",
    defaultValue: value ?? "",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": note,
  };
  return (
    <label className="field">
      <b>{label}</b>
      {options ? (
        <select {...shared}>
          {Object.entries(options).map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea {...shared} rows={rows} />
      ) : (
        <input {...shared} type={type} />
      )}
      {error ? (
        <span className="error" id={note} style={{ display: "block" }}>
          {error}
        </span>
      ) : (
        help && <small id={note}>{help}</small>
      )}
    </label>
  );
}

export function DeleteButton({ label, action }: { label: string; action: () => Promise<void> }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className="danger"
      disabled={pending}
      onClick={() => confirm(`${label}? This can’t be undone.`) && start(action)}
    >
      {pending ? "Deleting" : label}
    </button>
  );
}
