import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function OfficerShell({
  title,
  description,
  actions,
  children,
}: Props) {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl flex-col gap-8 px-4 pt-28 pb-16 sm:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.16em] text-[#4a8fd4]">
            Officer
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            {title}
          </h1>
          {description ? (
            <p className="max-w-2xl text-sm text-gray-400">{description}</p>
          ) : null}
        </div>
        {actions}
      </div>
      <nav className="flex flex-wrap gap-2 text-sm">
        <Link
          href="/officer"
          className="rounded-full bg-[#282828] px-4 py-2 text-gray-300 hover:text-white"
        >
          Meetings
        </Link>
        <Link
          href="/officer/meetings/new"
          className="rounded-full bg-[#282828] px-4 py-2 text-gray-300 hover:text-white"
        >
          New meeting
        </Link>
      </nav>
      {children}
    </main>
  );
}
