"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

type Props = {
  meetingId: string;
  title: string;
  initialCount: number;
};

export default function MeetingQrPanel({
  meetingId,
  title,
  initialCount,
}: Props) {
  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const [checkInUrl, setCheckInUrl] = useState("");
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const url = `${window.location.origin}/check-in/${meetingId}`;
    setCheckInUrl(url);
    QRCode.toDataURL(url, {
      width: 480,
      margin: 1,
      color: { dark: "#171717", light: "#ffffff" },
    })
      .then(setQrSrc)
      .catch(() => setError("Could not generate QR code."));
  }, [meetingId]);

  useEffect(() => {
    let cancelled = false;

    async function refreshCount() {
      try {
        const response = await fetch(
          `/api/officer/meetings/${meetingId}/roster`,
        );
        if (!response.ok) return;
        const body = (await response.json()) as { count?: number };
        if (!cancelled && typeof body.count === "number") {
          setCount(body.count);
        }
      } catch {
        // Keep the last known count if a poll fails.
      }
    }

    const timer = window.setInterval(refreshCount, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [meetingId]);

  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl bg-[#282828] p-6 text-center sm:p-10">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[#4a8fd4]">
          Door check-in
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
      </div>
      {qrSrc ? (
        // QR is a generated data URL, so a plain img is the right fit.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={qrSrc}
          alt={`Check-in QR code for ${title}`}
          className="h-auto w-full max-w-[480px] rounded-2xl bg-white p-4"
        />
      ) : (
        <div className="flex h-72 w-72 items-center justify-center rounded-2xl bg-white/10 text-sm text-gray-400">
          {error ?? "Generating QR…"}
        </div>
      )}
      <p className="text-5xl font-semibold tabular-nums text-white">{count}</p>
      <p className="text-sm text-gray-400">checked in</p>
      {checkInUrl ? (
        <p className="break-all text-xs text-gray-500">{checkInUrl}</p>
      ) : null}
    </div>
  );
}
