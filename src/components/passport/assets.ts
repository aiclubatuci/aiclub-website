export type PassportAsset = {
  src: string;
  width: number;
  height: number;
  /** Offset of the artwork inside its icon box. */
  x?: number;
  y?: number;
};

function asset(
  name: string,
  width: number,
  height: number,
  x = 0,
  y = 0,
): PassportAsset {
  return { src: `/img/passport/${name}.svg`, width, height, x, y };
}

export const assets = {
  paperGrain: asset("paper-grain", 516, 518),
  paperGrainMobile: asset("paper-grain-mobile", 350, 493),
  guillocheIdentity: asset("guilloche-identity", 480.312, 133.25, 0, 10.321),
  guillocheStamps: asset("guilloche-stamps", 480.312, 133.25, 0, 10.321),
  guillocheIdentityMobile: asset(
    "guilloche-identity-mobile",
    315.295,
    110.25,
    0,
    33.32,
  ),
  guillocheStampsMobile: asset(
    "guilloche-stamps-mobile",
    315.295,
    110.25,
    0,
    33.32,
  ),
  rosette: asset("rosette", 164.535, 164.535, 1.73, 1.73),
  compass: asset("compass", 21.9938, 21.9938, 2.502, 2.502),
  compassMobile: asset("compass-mobile", 17.9208, 17.9208, 2.039, 2.039),
  compassEmpty: asset("compass-empty", 34.2125, 34.2125, 3.892, 3.892),
  check: asset("check", 8.42292, 6.25625, 2.288, 2.83),
  prev: asset("prev", 16, 16),
  prevDisabled: asset("prev-disabled", 16, 16),
  next: asset("next", 16, 16),
  nextDisabled: asset("next-disabled", 16, 16),
  prevMobile: asset("prev-mobile", 14, 14),
  prevDisabledMobile: asset("prev-disabled-mobile", 14, 14),
  nextMobile: asset("next-mobile", 14, 14),
  nextDisabledMobile: asset("next-disabled-mobile", 14, 14),
};

/** Stamp icons in booklet order; each is inked to match its slot color. */
export const stampIcons: PassportAsset[] = [
  asset("stamp-flag", 17.2396, 21.8681, 4.4, 1.854),
  asset("stamp-map", 20.3646, 20.3646, 2.317, 2.317),
  asset("stamp-coffee", 20.3646, 20.3646, 2.317, 2.317),
  asset("stamp-leaf", 18.4145, 18.4145, 3.359, 3.226),
  asset("stamp-camera", 20.3646, 18.2812, 2.317, 3.361),
  asset("stamp-compass", 20.3646, 20.3646, 2.317, 2.317),
  asset("stamp-book", 22.4479, 19.9458, 1.274, 2.736),
  asset("stamp-moon", 20.0537, 20.0537, 2.627, 2.317),
  asset("stamp-mountain", 22.4479, 16.1979, 1.274, 5.442),
  asset("stamp-sun", 22.4479, 22.4479, 1.274, 1.274),
];

/** Pick an icon whose ink matches the slot (0–3) on the page. */
export function stampIconFor(index: number): PassportAsset {
  if (index < stampIcons.length) return stampIcons[index];
  const slot = index % 4;
  const page = Math.floor(index / 4);
  const matching = stampIcons.filter((_, i) => i % 4 === slot);
  return matching[page % matching.length];
}
