"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatPacificDateTime } from "@/lib/datetime";

type RosterRow = {
  userId: string;
  email: string;
  name: string | null;
  ucinetid: string | null;
  checkedInAt: string;
  method: "self" | "officer";
};

type MemberHit = {
  userId: string;
  email: string;
  name: string | null;
  ucinetid: string | null;
};

type Props = {
  meetingId: string;
  meetingTitle: string;
  initialRoster: RosterRow[];
};

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function RosterPanel({
  meetingId,
  meetingTitle,
  initialRoster,
}: Props) {
  const [roster, setRoster] = useState(initialRoster);
  const [query, setQuery] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [hits, setHits] = useState<MemberHit[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const checkedInIds = useMemo(
    () => new Set(roster.map((row) => row.userId)),
    [roster],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return roster;
    return roster.filter((row) => {
      const haystack = [row.name, row.email, row.ucinetid]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [query, roster]);

  async function reloadRoster() {
    const response = await fetch(`/api/officer/meetings/${meetingId}/roster`);
    const body = (await response.json()) as {
      error?: string;
      roster?: RosterRow[];
    };
    if (!response.ok) {
      throw new Error(body.error ?? "Could not load roster.");
    }
    setRoster(body.roster ?? []);
  }

  useEffect(() => {
    const needle = memberQuery.trim();
    if (!needle) {
      setHits([]);
      return;
    }

    const handle = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/officer/members?q=${encodeURIComponent(needle)}`,
        );
        const body = (await response.json()) as {
          members?: MemberHit[];
          error?: string;
        };
        if (!response.ok) {
          setError(body.error ?? "Could not search members.");
          return;
        }
        setHits(body.members ?? []);
      } catch {
        setError("Could not search members.");
      }
    }, 200);

    return () => window.clearTimeout(handle);
  }, [memberQuery]);

  async function handleManualCheckIn(userId: string) {
    setError(null);
    setPendingId(userId);
    try {
      const response = await fetch(
        `/api/officer/meetings/${meetingId}/check-in`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        },
      );
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(body.error ?? "Could not check in member.");
        return;
      }
      await reloadRoster();
    } catch {
      setError("Could not check in member.");
    } finally {
      setPendingId(null);
    }
  }

  async function handleUndo(userId: string) {
    setError(null);
    setPendingId(userId);
    try {
      const response = await fetch(
        `/api/officer/meetings/${meetingId}/check-in?userId=${encodeURIComponent(userId)}`,
        { method: "DELETE" },
      );
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(body.error ?? "Could not undo check-in.");
        return;
      }
      await reloadRoster();
    } catch {
      setError("Could not undo check-in.");
    } finally {
      setPendingId(null);
    }
  }

  function handleExport(event: FormEvent) {
    event.preventDefault();
    const header = ["name", "email", "ucinetid", "checkedInAt", "method"];
    const lines = [
      header.join(","),
      ...roster.map((row) =>
        [
          csvEscape(row.name ?? ""),
          csvEscape(row.email),
          csvEscape(row.ucinetid ?? ""),
          csvEscape(row.checkedInAt),
          csvEscape(row.method),
        ].join(","),
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${meetingTitle.replace(/\s+/g, "-").toLowerCase()}-roster.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-2xl bg-[#282828] p-5">
        <h2 className="text-lg font-semibold text-white">Manual check-in</h2>
        <p className="text-sm text-gray-400">
          Search members who have signed in at least once. Officer check-in
          stays open until 48 hours after the meeting ends.
        </p>
        <input
          className="w-full rounded-xl border border-white/10 bg-[#171717] px-3 py-2 text-sm text-white outline-none focus:border-[#4a8fd4]"
          placeholder="Search name or UCI email"
          value={memberQuery}
          onChange={(event) => setMemberQuery(event.target.value)}
        />
        {hits.length > 0 ? (
          <ul className="divide-y divide-white/5">
            {hits.map((member) => {
              const already = checkedInIds.has(member.userId);
              return (
                <li
                  key={member.userId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm text-white">
                      {member.name ?? member.ucinetid ?? member.email}
                    </p>
                    <p className="text-xs text-gray-500">{member.email}</p>
                  </div>
                  <button
                    type="button"
                    disabled={already || pendingId === member.userId}
                    onClick={() => handleManualCheckIn(member.userId)}
                    className="rounded-full bg-[#4a8fd4] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {already ? "Checked in" : "Check in"}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl bg-[#282828] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-white">
            Checked in ({roster.length})
          </h2>
          <button
            type="button"
            onClick={handleExport}
            className="rounded-full bg-[#363636] px-4 py-2 text-sm text-white hover:bg-[#404040]"
          >
            Export CSV
          </button>
        </div>
        <input
          className="w-full rounded-xl border border-white/10 bg-[#171717] px-3 py-2 text-sm text-white outline-none focus:border-[#4a8fd4]"
          placeholder="Search roster by name or UCI email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {error ? (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        ) : null}
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-400">No matching check-ins.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {filtered.map((row) => (
              <li
                key={row.userId}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm text-white">
                    {row.name ?? row.ucinetid ?? row.email}
                  </p>
                  <p className="text-xs text-gray-500">{row.email}</p>
                  <p className="text-xs text-gray-500">
                    {formatPacificDateTime(row.checkedInAt)} · {row.method}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={pendingId === row.userId}
                  onClick={() => handleUndo(row.userId)}
                  className="self-start rounded-full border border-white/10 px-4 py-2 text-xs text-gray-300 hover:text-white disabled:opacity-50"
                >
                  Undo
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
