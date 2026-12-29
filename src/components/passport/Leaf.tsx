import type { ReactNode } from "react";
import Artwork from "@/components/passport/Artwork";
import { assets } from "@/components/passport/assets";
import { pad } from "@/components/passport/format";

export const labelStyle = "uppercase tracking-[0.12em] whitespace-pre";
export const serif = "font-serif font-normal text-passport-ink";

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
      <div className="absolute inset-0 text-passport-accent" aria-hidden="true">
        <div className="spread:hidden">
          <Artwork asset={assets.paperGrainMobile} className="text-white/60" />
        </div>
        <div className="hidden spread:block">
          <Artwork asset={assets.paperGrain} className="text-white/60" />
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

        <div className="absolute inset-3 rounded-[10px] border border-white/[0.14]" />
        <div className="absolute inset-4 rounded-lg border border-white/[0.06]" />
      </div>

      <div className="relative flex h-full flex-col px-[27px] spread:px-[39px]">
        {children}
      </div>

      <footer className="absolute inset-x-[26px] top-[444px] spread:inset-x-[38px] spread:top-[469px]">
        <Rule />
        <div className="mt-[7px] flex items-start justify-between">
          <p className={`${labelStyle} mt-[2px] text-[9px] leading-3`}>
            {`AI  /  ${label}`}
          </p>
          <p
            className={`${labelStyle} w-6 text-right text-xs leading-4 text-passport-ink`}
          >
            {pad(page)}
          </p>
        </div>
      </footer>
    </section>
  );
}
