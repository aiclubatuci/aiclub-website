"use client";

import { useEffect, useId, useRef } from "react";
import {
  checkInTime,
  meetingSchedule,
  pad,
} from "@/components/passport/format";
import { labelStyle, Rule, serif } from "@/components/passport/Leaf";
import type { PassportStamp } from "@/types";

function attendanceDetail(stamp: PassportStamp): string {
  switch (stamp.state) {
    case "attended":
      return stamp.checkedInAt
        ? `Checked in ${checkInTime(stamp.checkedInAt)}.`
        : "Checked in.";
    case "missed":
      return "Attendance was not recorded.";
    case "upcoming":
      return "Scan the QR code at the meeting to earn this stamp.";
  }
}

export default function MeetingDetails({
  stamp,
  index,
  onClose,
}: {
  stamp: PassportStamp;
  index: number;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const attended = stamp.state === "attended";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        ) {
          onClose();
        }
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[350px] max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-xl border border-white/[0.12] bg-[#1f1f1f] text-left break-words text-white shadow-[0_12px_26px_rgb(0_0_0/0.5)] backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-4 px-[23px] pt-[19px] pb-[23px]">
        <div className="flex items-center justify-between gap-3">
          <p className={`${labelStyle} text-[10px] leading-[13px] text-white/55`}>
            {`AI AT UCI  /  ${pad(index + 1)}`}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close meeting details"
            className="flex h-11 w-14 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#363636] bg-[#282828] text-xs leading-[15px] font-medium text-white transition-colors duration-200 hover:bg-[#363636]"
          >
            Close
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <Rule />
          <h2 id={titleId} className={`${serif} text-[29px] leading-[35px]`}>
            {stamp.title}
          </h2>
          <p className="text-[11px] leading-4 tracking-[0.04em] whitespace-pre-wrap text-white/90">
            {meetingSchedule(stamp.startsAt, stamp.endsAt)}
          </p>
          {stamp.location && (
            <p className="text-[13px] leading-[19px] font-medium text-white/55">
              {stamp.location}
            </p>
          )}
          {stamp.description && (
            <p className="text-[13px] leading-5 whitespace-pre-line text-white/70">
              {stamp.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-[5px]">
          <Rule />
          <p
            className={`${labelStyle} text-[10px] leading-[17px] ${
              attended ? "text-passport-accent-light" : "text-white/55"
            }`}
          >
            {`ATTENDANCE  /  ${stamp.state.toUpperCase()}`}
          </p>
          <p
            className={`text-[13px] leading-5 ${
              attended ? "text-white/90" : "text-white/55"
            }`}
          >
            {attendanceDetail(stamp)}
          </p>
        </div>
      </div>
    </dialog>
  );
}
