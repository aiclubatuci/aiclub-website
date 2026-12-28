import Image from "next/image";
import type { CSSProperties } from "react";
import Artwork from "@/components/passport/Artwork";
import { stampIconFor } from "@/components/passport/assets";
import { pad, stampDate } from "@/components/passport/format";
import { mono } from "@/components/passport/Leaf";
import type { PassportStamp } from "@/types";

/** Slot placement is measured from the rule above the stamp grid. */
const slots = [
  {
    ink: "#2f5774",
    rotate: "-rotate-4",
    outer: "rounded-[9px]",
    inner: "rounded border-solid",
    mobile: [10.82, 24.43],
    desktop: [27.97, 21.78],
  },
  {
    ink: "#465767",
    rotate: "rotate-3",
    outer: "rounded-[39px]",
    inner: "rounded-[34px] border-dashed",
    mobile: [158.93, 32.25],
    desktop: [236.74, 32.47],
  },
  {
    ink: "#31536f",
    rotate: "rotate-2",
    outer: "rounded-[17px]",
    inner: "rounded-xl border-solid",
    mobile: [4.97, 168.18],
    desktop: [21.85, 169],
  },
  {
    ink: "#365f76",
    rotate: "-rotate-3",
    outer: "rounded",
    inner: "rounded-[3px] border-dashed",
    mobile: [164.9, 162.6],
    desktop: [243.02, 161.36],
  },
];

export default function Stamp({
  stamp,
  index,
}: {
  stamp: PassportStamp;
  index: number;
}) {
  const slot = slots[index % slots.length];
  const style = {
    color: slot.ink,
    "--x": `${slot.mobile[0]}px`,
    "--y": `${slot.mobile[1]}px`,
    "--dx": `${slot.desktop[0]}px`,
    "--dy": `${slot.desktop[1]}px`,
  } as CSSProperties;

  return (
    <li
      style={style}
      className={`absolute top-(--y) left-(--x) flex h-[114px] w-[127px] flex-col items-center text-center spread:top-(--dy) spread:left-(--dx) spread:h-[120px] spread:w-[174px] ${slot.rotate}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 border-[1.65px] border-current bg-[#e5edf0a3] ${slot.outer}`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-[5px] border-[0.7px] border-current opacity-62 ${slot.inner}`}
      />
      <span className="relative mt-[15px] size-[25px] shrink-0 overflow-clip">
        {stamp.imageUrl ? (
          <Image
            src={stamp.imageUrl}
            alt=""
            width={25}
            height={25}
            unoptimized
            className="size-full object-contain"
          />
        ) : (
          <Artwork asset={stampIconFor(index)} />
        )}
      </span>
      <p
        title={stamp.title}
        className="relative mt-1.5 w-[115px] truncate text-[13px] leading-4 font-semibold spread:w-[162px] spread:text-base spread:leading-5"
      >
        {stamp.title}
      </p>
      <p
        className={`${mono} relative mt-2 text-[10px] leading-[13px] tracking-[0.45px] spread:mt-1 spread:text-[11px] spread:leading-[14px]`}
      >
        {stampDate(stamp.startsAt)}
      </p>
      <p
        className={`${mono} relative mt-2 text-[8px] leading-[10px] tracking-[1.2px] spread:mt-[7px]`}
      >
        {`•  ${pad(index + 1)}  •`}
      </p>
    </li>
  );
}
