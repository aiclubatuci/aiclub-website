import Artwork from "@/components/passport/Artwork";
import { assets } from "@/components/passport/assets";
import { stampRange } from "@/components/passport/format";
import Leaf, { mono, Rule, serif } from "@/components/passport/Leaf";
import Stamp from "@/components/passport/Stamp";
import type { PassportStamp } from "@/types";

type Props = {
  page: number;
  stamps: PassportStamp[];
  startIndex: number;
  /** True for the first stamp page when the member has no stamps. */
  empty: boolean;
  /** The facing page in the spread already shows the closing message. */
  aheadOnFacingPage?: boolean;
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
        New stamps appear after you attend a meeting.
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
  className,
}: Props) {
  const subtitle = empty
    ? "NO STAMPS COLLECTED"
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
      <p className={`${mono} mt-8 text-[10px] leading-[13px] tracking-[1.6px]`}>
        ATTENDANCE RECORD
      </p>
      <h2
        className={`${serif} mt-1.5 text-[30px] leading-10 whitespace-nowrap spread:text-[38px] spread:leading-[51px]`}
      >
        Meeting Stamps
      </h2>
      <p
        className={`${mono} mt-[5px] text-[10px] leading-[13px] tracking-[1.05px] spread:mt-[3px]`}
      >
        {subtitle}
      </p>
      <Rule className="mt-[10px]" />

      <div className="relative flex-1">
        {empty ? (
          <div className="flex flex-col items-center pt-[57px] text-center">
            <div className="flex size-[84px] items-center justify-center rounded-full border-[1.15px] border-dashed border-[#7b94a4]">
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
                <Stamp key={stamp.id} stamp={stamp} index={startIndex + i} />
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
