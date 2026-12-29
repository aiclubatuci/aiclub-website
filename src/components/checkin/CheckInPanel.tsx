"use client";

import { useState } from "react";

type Props = {
  meetingId: string;
  alreadyCheckedIn: boolean;
  windowOpen: boolean;
};

export default function CheckInPanel({
  meetingId,
  alreadyCheckedIn,
  windowOpen,
}: Props) {
  const [status, setStatus] = useState<
    "idle" | "ok" | "already" | "error"
  >(alreadyCheckedIn ? "already" : "idle");
  const [message, setMessage] = useState<string | null>(
    alreadyCheckedIn ? "You are already checked in." : null,
  );
  const [pending, setPending] = useState(false);

  async function handleCheckIn() {
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId }),
      });
      const body = (await response.json()) as {
        error?: string;
        status?: "ok" | "already";
      };
      if (!response.ok) {
        setStatus("error");
        setMessage(body.error ?? "Check-in failed.");
        return;
      }
      if (body.status === "already") {
        setStatus("already");
        setMessage("You are already checked in.");
        return;
      }
      setStatus("ok");
      setMessage("You are checked in.");
    } catch {
      setStatus("error");
      setMessage("Check-in failed.");
    } finally {
      setPending(false);
    }
  }

  if (status === "ok" || status === "already") {
    return (
      <p className="rounded-xl bg-[#4a8fd4]/15 px-4 py-3 text-sm text-[#9cc4ee]">
        {message}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleCheckIn}
        disabled={pending || !windowOpen}
        className="rounded-full bg-[#4a8fd4] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3d7ab8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Checking in…" : "Check in"}
      </button>
      {!windowOpen ? (
        <p className="text-sm text-gray-400">
          Check-in opens 15 minutes before the meeting and closes 15 minutes
          after it ends.
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-red-400" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
