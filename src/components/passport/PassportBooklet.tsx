"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import IdentityLeaf from "@/components/passport/IdentityLeaf";
import MeetingDetails from "@/components/passport/MeetingDetails";
import PageControls from "@/components/passport/PageControls";
import StampLeaf from "@/components/passport/StampLeaf";
import type { Passport } from "@/types";

const STAMPS_PER_PAGE = 4;
const SPREAD_QUERY = "(min-width: 1080px)";

const slide = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    zIndex: 1,
  }),
  center: { x: 0, zIndex: 1 },
  exit: { x: 0, zIndex: 0 },
};

export default function PassportBooklet({ passport }: { passport: Passport }) {
  const { member, termLabel, stamps } = passport;
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  const attended = stamps.filter((stamp) => stamp.state === "attended").length;
  const happened = stamps.filter((stamp) => stamp.state !== "upcoming").length;

  const stampPages = Math.max(1, Math.ceil(stamps.length / STAMPS_PER_PAGE));
  const total = stampPages + 1;
  const spreadTotal = total + (total % 2);
  const spreadStart = page - (page % 2);

  function turn(step: 1 | -1) {
    const isSpread = window.matchMedia(SPREAD_QUERY).matches;
    setDirection(step);
    setPage(isSpread ? spreadStart + step * 2 : page + step);
  }

  function renderLeaf(index: number) {
    const className = index === page ? "" : "hidden spread:block";
    if (index === 0) {
      return (
        <IdentityLeaf
          key={index}
          member={member}
          attended={attended}
          happened={happened}
          termLabel={termLabel}
          className={className}
        />
      );
    }
    const startIndex = (index - 1) * STAMPS_PER_PAGE;
    return (
      <StampLeaf
        key={index}
        page={index + 1}
        stamps={stamps.slice(startIndex, startIndex + STAMPS_PER_PAGE)}
        startIndex={startIndex}
        empty={stamps.length === 0}
        aheadOnFacingPage={index === total - 1 && spreadTotal > total}
        onOpen={setOpenIndex}
        className={className}
      />
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[500px] w-[350px] rounded-2xl bg-[#171717] drop-shadow-[0px_11px_13.5px_#0000007a] spread:h-[526px] spread:w-[1032px]">
        <div
          aria-hidden="true"
          className="absolute -inset-x-[3px] top-[2px] -bottom-[2px] rounded-[17px] border border-[#363636] bg-[#1f1f1f] spread:-bottom-px"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-[2px] top-1 bottom-px rounded-[14px] bg-[#2c2c2c] spread:bottom-[2px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-px top-[2px] bottom-[3px] rounded-[14px] bg-[#363636] spread:bottom-1"
        />

        <div className="relative h-[493px] overflow-clip rounded-[15px] spread:h-[518px]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={page}
              custom={direction}
              variants={reduceMotion ? undefined : slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="absolute inset-0 flex"
            >
              {renderLeaf(spreadStart)}
              {renderLeaf(spreadStart + 1)}
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[5px] left-0 h-[483px] w-[15px] bg-linear-to-r from-black/30 to-transparent spread:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-[487px] hidden h-[518px] w-[58px] bg-[linear-gradient(90deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.12)_43%,rgba(0,0,0,0.31)_50%,rgba(0,0,0,0.12)_56%,rgba(0,0,0,0)_100%)] spread:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-[516px] hidden h-[518px] w-px bg-black/60 spread:block"
        />
      </div>

      <PageControls
        page={page}
        total={total}
        spreadTotal={spreadTotal}
        onPrevious={() => turn(-1)}
        onNext={() => turn(1)}
      />

      {openIndex !== null && stamps[openIndex] && (
        <MeetingDetails
          stamp={stamps[openIndex]}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}
