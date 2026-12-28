import type { ReactNode } from "react";
import Artwork from "@/components/passport/Artwork";
import { assets } from "@/components/passport/assets";
import { pad } from "@/components/passport/format";

export const mono = "font-mono font-medium whitespace-pre";
export const serif = "font-serif font-semibold text-passport-ink";

export function Rule({ className = "" }: { className?: string }) {
  return <div className={`h-px w-full shrink-0 bg-passport-rule ${className}`} />;
}

type Props = {
  page: number;
  kind: "identity" | "stamps";
  label: string;
  className?: string;
  children: ReactNode;
};

export default function Leaf({ page, kind, label, className = "", children }: Props) {
  const identity = kind === "identity";
  const left = page % 2 === 1;

  return (
    <section
      aria-label={`Passport page ${page}`}
      className={`relative h-[493px] w-[350px] shrink-0 overflow-clip rounded-[15px] text-passport-muted spread:h-[518px] spread:w-[516px] ${
        identity ? "bg-passport-paper" : "bg-passport-page"
      } ${left ? "spread:rounded-r-none" : "spread:rounded-l-none"} ${className}`}
    >
      <div className="absolute inset-0" aria-hidden="true">
        <div className="spread:hidden">
          <Artwork asset={assets.paperGrainMobile} eager />
        </div>
        <div className="hidden spread:block">
          <Artwork asset={assets.paperGrain} eager />
        </div>

        <div className="absolute bottom-[13px] left-[17px] h-[146px] w-[316px] overflow-clip spread:w-[482px]">
          <div className="spread:hidden">
            <Artwork
              asset={
                identity ? assets.guillocheIdentityMobile : assets.guillocheStampsMobile
              }
            />
          </div>
          <div className="hidden spread:block">
            <Artwork
              asset={identity ? assets.guillocheIdentity : assets.guillocheStamps}
            />
          </div>
        </div>

        {identity && (
          <div className="absolute top-[57px] right-[18px] size-[168px] overflow-clip">
            <Artwork asset={assets.rosette} />
          </div>
        )}

        <div className="absolute inset-3 rounded-[10px] border border-[#a6b7bf]" />
        <div className="absolute inset-4 rounded-lg border border-[#c5d0d4]" />
      </div>

      <div className="relative flex h-full flex-col px-[27px] spread:px-[39px]">
        {children}
      </div>

      <footer className="absolute inset-x-[26px] top-[444px] spread:inset-x-[38px] spread:top-[469px]">
        <Rule />
        <div className="mt-[7px] flex items-start justify-between">
          <p className={`${mono} mt-[2px] text-[9px] leading-3 tracking-[1px]`}>
            {`AI  /  ${label}`}
          </p>
          <p
            className={`${mono} w-6 text-right text-xs leading-4 tracking-[0.8px] text-passport-ink`}
          >
            {pad(page)}
          </p>
        </div>
      </footer>
    </section>
  );
}
