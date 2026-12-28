import Image from "next/image";
import type { PassportAsset } from "@/components/passport/assets";

/** Decorative SVG rendered at its intrinsic size. */
export default function Artwork({
  asset,
  className = "",
  eager = false,
}: {
  asset: PassportAsset;
  className?: string;
  eager?: boolean;
}) {
  const offset = Boolean(asset.x || asset.y);
  return (
    <Image
      src={asset.src}
      alt=""
      aria-hidden="true"
      width={asset.width}
      height={asset.height}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={`pointer-events-none block max-w-none shrink-0 select-none ${
        offset ? "absolute" : ""
      } ${className}`}
      style={{
        width: asset.width,
        height: asset.height,
        ...(offset ? { left: asset.x, top: asset.y } : {}),
      }}
    />
  );
}
