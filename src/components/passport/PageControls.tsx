import Artwork from "@/components/passport/Artwork";
import { assets, type PassportAsset } from "@/components/passport/assets";
import { pad } from "@/components/passport/format";
import { mono } from "@/components/passport/Leaf";

const button =
  "flex h-11 w-[110px] shrink-0 items-center justify-center gap-[5px] overflow-clip rounded-[9px] text-xs leading-[15px] font-semibold whitespace-nowrap transition-colors duration-300 spread:w-[150px] spread:gap-2 spread:text-[13px] spread:leading-4";
const disabled =
  "cursor-not-allowed border border-[#363636] bg-[#1f1f1f] text-[#979797]";

function Arrow({
  mobile,
  desktop,
}: {
  mobile: PassportAsset;
  desktop: PassportAsset;
}) {
  return (
    <>
      <span className="spread:hidden">
        <Artwork asset={mobile} />
      </span>
      <span className="hidden spread:block">
        <Artwork asset={desktop} />
      </span>
    </>
  );
}

type Props = {
  /** Zero-based index of the current leaf. */
  page: number;
  total: number;
  spreadTotal: number;
  onPrevious: () => void;
  onNext: () => void;
};

export default function PageControls({
  page,
  total,
  spreadTotal,
  onPrevious,
  onNext,
}: Props) {
  const spreadStart = page - (page % 2);

  return (
    <nav
      aria-label="Passport pages"
      className="flex h-[86px] w-[350px] items-start justify-between pt-4 spread:h-24 spread:w-[1032px] spread:pt-[19px]"
    >
      <Controls
        className="flex spread:hidden"
        label={`${pad(page + 1)} / ${pad(total)}`}
        previousLabel="Previous"
        canPrevious={page > 0}
        canNext={page < total - 1}
        onPrevious={onPrevious}
        onNext={onNext}
      />
      <Controls
        className="hidden spread:flex"
        label={`${pad(spreadStart + 1)}–${pad(spreadStart + 2)} / ${pad(spreadTotal)}`}
        previousLabel="Previous Page"
        canPrevious={spreadStart > 0}
        canNext={spreadStart + 2 < spreadTotal}
        onPrevious={onPrevious}
        onNext={onNext}
      />
    </nav>
  );
}

function Controls({
  className,
  label,
  previousLabel,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
}: {
  className: string;
  label: string;
  previousLabel: string;
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className={`h-11 w-full items-center justify-between ${className}`}>
      <button
        type="button"
        onClick={onPrevious}
        disabled={!canPrevious}
        className={`${button} ${
          canPrevious
            ? "cursor-pointer border border-[#363636] bg-[#282828] text-white hover:bg-[#363636]"
            : disabled
        }`}
      >
        <Arrow
          mobile={canPrevious ? assets.prevMobile : assets.prevDisabledMobile}
          desktop={canPrevious ? assets.prev : assets.prevDisabled}
        />
        {previousLabel}
      </button>

      <div
        aria-live="polite"
        className={`${mono} flex h-11 w-[89px] shrink-0 flex-col items-center justify-center gap-[2px] spread:w-[170px]`}
      >
        <span className="text-[9px] leading-3 tracking-[1.4px] text-[#b5b5b5]">
          PAGES
        </span>
        <span className="text-xs leading-4 tracking-[0.5px] text-[#f0f0f0] spread:text-sm spread:leading-[18px]">
          {label}
        </span>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        className={`${button} ${
          canNext
            ? "cursor-pointer bg-[#4a8fd4] text-[#101b26] hover:bg-[#3d7ab8]"
            : disabled
        }`}
      >
        Next Page
        <Arrow
          mobile={canNext ? assets.nextMobile : assets.nextDisabledMobile}
          desktop={canNext ? assets.next : assets.nextDisabled}
        />
      </button>
    </div>
  );
}
