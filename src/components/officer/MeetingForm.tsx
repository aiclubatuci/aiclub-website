"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { pacificInputToIso, toPacificInputValue } from "@/lib/datetime";

export type MeetingFormTerm = {
  id: string;
  label: string;
};

export type MeetingFormValues = {
  id?: string;
  title: string;
  tag: string;
  startsAt: string;
  endsAt: string;
  location: string;
  description: string;
  flyerUrl: string;
  stampImageUrl: string;
  termId: string;
  onPassport: boolean;
};

type Props = {
  terms: MeetingFormTerm[];
  initial?: MeetingFormValues;
};

const emptyValues = (termId: string): MeetingFormValues => ({
  title: "",
  tag: "",
  startsAt: "",
  endsAt: "",
  location: "",
  description: "",
  flyerUrl: "",
  stampImageUrl: "",
  termId,
  onPassport: true,
});

export default function MeetingForm({ terms, initial }: Props) {
  const router = useRouter();
  const defaultTerm = initial?.termId ?? terms[0]?.id ?? "";
  const [values, setValues] = useState<MeetingFormValues>(
    initial ?? emptyValues(defaultTerm),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isEdit = Boolean(initial?.id);

  const startsLocal = useMemo(
    () => (values.startsAt ? toPacificInputValue(values.startsAt) : ""),
    [values.startsAt],
  );
  const endsLocal = useMemo(
    () => (values.endsAt ? toPacificInputValue(values.endsAt) : ""),
    [values.endsAt],
  );

  function update<K extends keyof MeetingFormValues>(
    key: K,
    value: MeetingFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const payload = {
        title: values.title,
        tag: values.tag,
        startsAt: values.startsAt,
        endsAt: values.endsAt,
        location: values.location,
        description: values.description,
        flyerUrl: values.flyerUrl,
        stampImageUrl: values.stampImageUrl,
        termId: values.termId,
        onPassport: values.onPassport,
      };

      const response = await fetch(
        isEdit
          ? `/api/officer/meetings/${initial?.id}`
          : "/api/officer/meetings",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = (await response.json()) as {
        error?: string;
        meeting?: { id: string };
      };
      if (!response.ok) {
        setError(body.error ?? "Could not save meeting.");
        return;
      }
      router.push("/officer");
      router.refresh();
    } catch {
      setError("Could not save meeting.");
    } finally {
      setPending(false);
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-white/10 bg-[#171717] px-3 py-2 text-sm text-white outline-none focus:border-[#4a8fd4]";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl bg-[#282828] p-5 sm:p-6"
    >
      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Title
        <input
          className={fieldClass}
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          required
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Tag
          <input
            className={fieldClass}
            value={values.tag}
            onChange={(event) => update("tag", event.target.value)}
            placeholder="Workshop"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Term
          <select
            className={fieldClass}
            value={values.termId}
            onChange={(event) => update("termId", event.target.value)}
            required
          >
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Starts (Pacific)
          <input
            type="datetime-local"
            className={fieldClass}
            value={startsLocal}
            onChange={(event) => {
              if (!event.target.value) return;
              update("startsAt", pacificInputToIso(event.target.value));
            }}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Ends (Pacific)
          <input
            type="datetime-local"
            className={fieldClass}
            value={endsLocal}
            onChange={(event) => {
              if (!event.target.value) return;
              update("endsAt", pacificInputToIso(event.target.value));
            }}
            required
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Location
        <input
          className={fieldClass}
          value={values.location}
          onChange={(event) => update("location", event.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Description
        <textarea
          className={`${fieldClass} min-h-24`}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Flyer URL
        <input
          className={fieldClass}
          value={values.flyerUrl}
          onChange={(event) => update("flyerUrl", event.target.value)}
          placeholder="https://… or /img/…"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Stamp image URL
        <input
          className={fieldClass}
          value={values.stampImageUrl}
          onChange={(event) => update("stampImageUrl", event.target.value)}
          placeholder="https://… or /img/…"
        />
      </label>
      <p className="text-xs text-gray-500">
        Image upload is not configured yet, so paste a hosted image URL.
      </p>

      <label className="flex items-center gap-2 text-sm text-gray-300">
        <input
          type="checkbox"
          checked={values.onPassport}
          onChange={(event) => update("onPassport", event.target.checked)}
        />
        Show on member passports
      </label>

      {error ? (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[#4a8fd4] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3d7ab8] disabled:opacity-60"
      >
        {pending ? "Saving…" : isEdit ? "Save changes" : "Create meeting"}
      </button>
    </form>
  );
}
