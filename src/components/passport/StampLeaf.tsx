import Artwork from "@/components/passport/Artwork";
import { assets } from "@/components/passport/assets";
import { stampRange } from "@/components/passport/format";
import Leaf, { labelStyle, Rule, serif } from "@/components/passport/Leaf";
import Stamp from "@/components/passport/Stamp";
import type { PassportStamp } from "@/types";

type Props = {
  page: number;
  stamps: PassportStamp[];
  startIndex: number;
  /** True when the term has no meetings on the passport. */
  empty: boolean;
  /** The facing page in the spread already shows the closing message. */
  aheadOnFacingPage?: boolean;
  onOpen: (index: number) => void;
  className?: string;
};

function Ahead({ className }: { className: string }) {
  return (
    <div className={`absolute inset-x-0 text-center ${className}`}>
      <p
        className={`${serif} text-[22px] leading-[29px] spread:text-[27px] spread:leading-9`}
      >
        More adventures ahead
      </p>
      <p className="mt-1.5 text-[11px] leading-[13px] spread:-mt-px spread:text-[13px] spread:leading-4">
        New stamps appear when meetings are scheduled.
      </p>
    </div>
  );
}

export default function StampLeaf({
  page,
  stamps,
  startIndex,
  empty,
  aheadOnFacingPage = false,
  onOpen,
  className,
}: Props) {
  const subtitle = empty
    ? "NO MEETINGS SCHEDULED"
    : stamps.length > 0
      ? stampRange(stamps, startIndex)
      : "UPCOMING STAMPS";

  return (
    <Leaf
      page={page}
      kind="stamps"
      label="ATTENDANCE RECORD"
      className={className}
    >
      <p className={`${labelStyle} mt-8 text-[10px] leading-[13px]`}>
        ATTENDANCE RECORD
      </p>
      <h2
        className={`${serif} mt-1.5 text-[30px] leading-10 whitespace-nowrap spread:text-[38px] spread:leading-[51px]`}
      >
        Meeting Stamps
      </h2>
      <p
        className={`${labelStyle} mt-[5px] text-[10px] leading-[13px] spread:mt-[3px]`}
      >
        {subtitle}
      </p>
      <Rule className="mt-[10px]" />

      <div className="relative flex-1">
        {empty ? (
          <div className="flex flex-col items-center pt-[57px] text-center">
            <div className="flex size-[84px] items-center justify-center rounded-full border-[1.15px] border-dashed border-white/30 text-passport-accent">
              <span className="relative size-[42px] overflow-clip">
                <Artwork asset={assets.compassEmpty} />
              </span>
            </div>
            <p
              className={`${serif} mt-5 text-2xl leading-8 spread:text-[30px] spread:leading-10`}
            >
              Your first stamp awaits
            </p>
            <p className="mt-[7px] text-[13px] leading-4 spread:text-sm spread:leading-[17px]">
              Attend an AI at UCI meeting to earn
              <br />
              your first attendance stamp.
            </p>
          </div>
        ) : (
          <>
            <ul>
              {stamps.map((stamp, i) => (
                <Stamp
                  key={stamp.id}
                  stamp={stamp}
                  index={startIndex + i}
                  onOpen={onOpen}
                />
              ))}
            </ul>
            {stamps.length === 0 && <Ahead className="top-[130px]" />}
            {stamps.length > 0 && stamps.length <= 2 && (
              <Ahead
                className={`top-[220px] spread:top-[236px] ${
                  aheadOnFacingPage ? "spread:hidden" : ""
                }`}
              />
            )}
          </>
        )}
      </div>
    </Leaf>
  );
}
