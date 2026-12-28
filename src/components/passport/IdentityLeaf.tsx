import Image from "next/image";
import Artwork from "@/components/passport/Artwork";
import { assets } from "@/components/passport/assets";
import { pad } from "@/components/passport/format";
import Leaf, { mono, Rule, serif } from "@/components/passport/Leaf";
import type { PassportMember } from "@/types";

const fieldLabel = `${mono} text-[9px] leading-3 tracking-[1.15px]`;

/** Google serves avatars at 96px by default; request a sharper copy. */
function portraitSrc(url: string): string {
  return url.replace(/=s\d+(-c)?$/, "=s400$1");
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

type Props = {
  member: PassportMember;
  attended: number;
  termLabel: string;
  className?: string;
};

export default function IdentityLeaf({
  member,
  attended,
  termLabel,
  className,
}: Props) {
  return (
    <Leaf page={1} kind="identity" label="MEMBER RECORD" className={className}>
      <div className="mt-[30px] flex items-start gap-[7px] spread:gap-[9px]">
        <div className="relative size-[22px] shrink-0 overflow-clip spread:size-[27px]">
          <div className="spread:hidden">
            <Artwork asset={assets.compassMobile} />
          </div>
          <div className="hidden spread:block">
            <Artwork asset={assets.compass} />
          </div>
        </div>
        <p
          className={`${mono} mt-[5px] text-[10px] leading-[13px] tracking-[1.6px] spread:mt-[7px] spread:text-[11px] spread:leading-[14px]`}
        >
          AI AT UCI
        </p>
      </div>

      <h2
        className={`${serif} mt-[10px] text-[31px] leading-[41px] whitespace-nowrap spread:mt-2 spread:text-[43px] spread:leading-[57px]`}
      >
        Member Passport
      </h2>
      <p
        className={`${mono} mt-[5px] text-[10px] leading-[13px] tracking-[1.65px] spread:mt-[2px]`}
      >
        MEMBER IDENTIFICATION
      </p>

      <Rule className="mt-[11px] spread:mt-[13px]" />

      <div className="mt-4 flex gap-[14px] spread:mt-[18px] spread:gap-[23px]">
        <div className="h-[124px] w-[100px] shrink-0 rounded-md border border-[#7994a3] p-[3px] spread:h-[171px] spread:w-[139px]">
          {member.imageUrl ? (
            <Image
              src={portraitSrc(member.imageUrl)}
              alt={member.name}
              width={131}
              height={163}
              unoptimized
              referrerPolicy="no-referrer"
              className="size-full rounded object-cover"
            />
          ) : (
            <div
              className={`${serif} flex size-full items-center justify-center rounded bg-passport-badge text-3xl`}
            >
              {initials(member.name)}
            </div>
          )}
        </div>

        <dl className="mt-px min-w-0 flex-1">
          <dt className={fieldLabel}>FULL NAME</dt>
          <dd
            title={member.name}
            className={`${serif} mt-[2px] truncate text-[21px] leading-7 spread:text-[29px] spread:leading-[39px]`}
          >
            {member.name}
          </dd>

          <dt className={`${fieldLabel} mt-1 spread:-mt-px`}>UNIVERSITY EMAIL</dt>
          <dd
            title={member.email}
            className="mt-[2px] truncate text-[11px] leading-[13px] font-semibold text-passport-ink spread:text-sm spread:leading-[17px]"
          >
            {member.email}
          </dd>

          <dt className={`${fieldLabel} mt-[13px] spread:mt-6`}>
            MEMBERSHIP STATUS
          </dt>
          <dd className="mt-[3px] flex h-[22px] w-[98px] items-start gap-1 rounded-full bg-passport-badge pt-1 pl-[7px] spread:mt-[5px]">
            <span className="relative size-[13px] shrink-0 overflow-clip">
              <Artwork asset={assets.check} />
            </span>
            <span className="text-[10px] leading-3 font-semibold whitespace-nowrap text-passport-badge-ink">
              Active member
            </span>
          </dd>
        </dl>
      </div>

      <p className={`${mono} mt-2 text-[8px] leading-[10px] tracking-[0.75px]`}>
        GOOGLE PROFILE
      </p>

      <Rule className="mt-[25px] spread:mt-4" />

      <div className="mt-[10px] flex items-start">
        <p
          className={`${serif} min-w-16 shrink-0 text-4xl leading-[48px] spread:min-w-[76px] spread:text-[43px] spread:leading-[57px]`}
        >
          {pad(attended)}
        </p>
        <div className="mt-[15px]">
          <p
            className={`${mono} text-[10px] leading-[13px] tracking-[1.1px] text-passport-ink`}
          >
            MEETINGS ATTENDED
          </p>
          <p
            className={`${mono} mt-[3px] text-[9px] leading-3 tracking-[0.9px] uppercase`}
          >
            {termLabel}
          </p>
        </div>
      </div>
    </Leaf>
  );
}
