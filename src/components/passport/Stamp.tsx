import Image from "next/image";
import type { CSSProperties } from "react";
import Artwork from "@/components/passport/Artwork";
import { stampIconFor } from "@/components/passport/assets";
import { pad, stampDate } from "@/components/passport/format";
import { labelStyle } from "@/components/passport/Leaf";
import type { PassportStamp } from "@/types";

/** Slot placement is measured from the rule above the stamp grid. */
const slots = [
  {
    ink: "var(--color-passport-accent)",
    rotate: "-rotate-4",
    outer: "rounded-[9px]",
    inner: "rounded border-solid",
    mobile: [10.82, 24.43],
    desktop: [27.97, 21.78],
  },
  {
    ink: "var(--color-passport-accent-light)",
    rotate: "rotate-3",
    outer: "rounded-[39px]",
    inner: "rounded-[34px] border-dashed",
    mobile: [158.93, 32.25],
    desktop: [236.74, 32.47],
  },
  {
    ink: "var(--color-passport-accent-light)",
    rotate: "rotate-2",
    outer: "rounded-[17px]",
    inner: "rounded-xl border-solid",
    mobile: [4.97, 168.18],
    desktop: [21.85, 169],
  },
  {
    ink: "var(--color-passport-accent)",
    rotate: "-rotate-3",
    outer: "rounded",
    inner: "rounded-[3px] border-dashed",
    mobile: [164.9, 162.6],
    desktop: [243.02, 161.36],
  },
];

/** Upcoming outlines sit unrotated on the same grid. */
const upcomingSlots = [
  { outer: "rounded-[9px]", mobile: [7, 29], desktop: [24, 28] },
  { outer: "rounded-[39px]", mobile: [162, 29], desktop: [240, 28] },
  { outer: "rounded-[9px]", mobile: [7, 166], desktop: [24, 166] },
  { outer: "rounded-[39px]", mobile: [162, 166], desktop: [240, 166] },
];

const titleClass =
  "relative w-[115px] truncate text-[13px] leading-4 font-medium spread:w-[162px] spread:text-base";
const dateClass = `${labelStyle} relative text-[10px] leading-[13px] spread:text-[11px] spread:leading-[14px]`;

export default function Stamp({
  stamp,
  index,
  onOpen,
}: {
  stamp: PassportStamp;
  index: number;
  onOpen: (index: number) => void;
}) {
  const position = index % slots.length;
  const slot = slots[position];
  const upcoming = stamp.state === "upcoming";
  const missed = stamp.state === "missed";
  const placement = upcoming ? upcomingSlots[position] : slot;
  const style = {
    color: upcoming
      ? "rgb(255 255 255 / 0.45)"
      : missed
        ? "var(--color-gray-400)"
        : slot.ink,
    "--x": `${placement.mobile[0]}px`,
    "--y": `${placement.mobile[1]}px`,
    "--dx": `${placement.desktop[0]}px`,
    "--dy": `${placement.desktop[1]}px`,
  } as CSSProperties;

  return (
    <li
      style={style}
      className={`absolute top-(--y) left-(--x) h-[114px] w-[127px] spread:top-(--dy) spread:left-(--dx) spread:h-[120px] spread:w-[174px] ${
        upcoming ? "" : slot.rotate
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(index)}
        aria-haspopup="dialog"
        aria-label={`${stamp.title}, ${stampDate(stamp.startsAt)}, ${stamp.state}`}
        title={stamp.title}
        className={`group relative flex size-full cursor-pointer flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-passport-accent-light ${placement.outer}`}
      >
        {upcoming ? (
          <>
            <span
              aria-hidden="true"
              className={`absolute inset-0 border-[1.45px] border-dashed border-current opacity-88 transition-colors duration-200 group-hover:bg-white/[0.04] ${placement.outer}`}
            />
            <span
              className={`${titleClass} mt-[33px] text-white/85 spread:mt-[35px] spread:leading-[19px]`}
            >
              {stamp.title}
            </span>
            <span className={`${dateClass} mt-2 text-white/55 spread:mt-[7px]`}>
              {stampDate(stamp.startsAt)}
            </span>
            <span
              className={`${labelStyle} relative mt-[11px] text-[10px] leading-[13px] text-white/50`}
            >
              Upcoming
            </span>
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className={`absolute inset-0 border-[1.65px] border-current transition-colors duration-200 ${slot.outer} ${
                missed
                  ? "bg-[#282828]/60 opacity-80 group-hover:bg-[#363636]/60"
                  : "bg-passport-accent/10 group-hover:bg-passport-accent/20"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute inset-[5px] border-[0.7px] border-current ${slot.inner} ${
                missed ? "opacity-50" : "opacity-62"
              }`}
            />
            <span className="relative mt-[15px] size-[25px] shrink-0 overflow-clip">
              {stamp.imageUrl ? (
                <Image
                  src={stamp.imageUrl}
                  alt=""
                  width={25}
                  height={25}
                  unoptimized
                  className={`size-full object-contain ${
                    missed ? "opacity-60 grayscale" : ""
                  }`}
                />
              ) : (
                <Artwork asset={stampIconFor(index)} />
              )}
            </span>
            <span className={`${titleClass} mt-1.5 spread:leading-5`}>
              {stamp.title}
            </span>
            <span className={`${dateClass} mt-2 spread:mt-1`}>
              {stampDate(stamp.startsAt)}
            </span>
            <span
              className={`${labelStyle} relative mt-2 spread:mt-[7px] ${
                missed
                  ? "text-[10px] leading-[13px]"
                  : "text-[8px] leading-[10px]"
              }`}
            >
              {missed ? "Missed" : `•  ${pad(index + 1)}  •`}
            </span>
          </>
        )}
      </button>
    </li>
  );
}
