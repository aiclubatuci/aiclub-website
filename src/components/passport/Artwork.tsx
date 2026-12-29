import type { PassportAsset } from "@/components/passport/assets";

/** Decorative SVG rendered at its intrinsic size and tinted with currentColor. */
export default function Artwork({
  asset,
  className = "",
}: {
  asset: PassportAsset;
  className?: string;
}) {
  const offset = Boolean(asset.x || asset.y);
  const mask = `url(${asset.src}) center / 100% 100% no-repeat`;
  return (
    <span
      aria-hidden="true"
      data-artwork={asset.src}
      className={`pointer-events-none block shrink-0 bg-current ${
        offset ? "absolute" : ""
      } ${className}`}
      style={{
        width: asset.width,
        height: asset.height,
        mask,
        WebkitMask: mask,
        ...(offset ? { left: asset.x, top: asset.y } : {}),
      }}
    />
  );
}
