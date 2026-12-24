import type { CSSProperties } from "react";
import type { Screen } from "./data";
import { stickerSvg, type Art } from "./art";

type Load = { eager?: boolean };

/** An iPhone-style frame: a thin bezel, the island in a status bar tinted from the app's own top row. */
export function Phone({ screen, className = "", eager }: { screen: Screen; className?: string } & Load) {
  return (
    <div className={`phone ${className}`}>
      <span className="sb" style={{ "--shot": `url('${screen.src}')` } as CSSProperties} aria-hidden="true">
        <b>9:41</b>
        <i />
      </span>
      <img
        src={screen.src}
        srcSet={screen.srcSet}
        sizes="(max-width: 833px) 40vw, 240px"
        alt={screen.alt}
        width={screen.width}
        height={screen.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

export function Laptop({ screen, className = "", eager }: { screen: Screen; className?: string } & Load) {
  return (
    <div className={`laptop ${className}`}>
      <div className="lid">
        <img
          src={screen.src}
          srcSet={screen.srcSet}
          sizes="(max-width: 833px) 92vw, 760px"
          alt={screen.alt}
          width={screen.width}
          height={screen.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <div className="base" />
    </div>
  );
}

export function Sticker({ art, className, tilt }: { art: Art; className: string; tilt: number }) {
  return (
    <div
      className={`stk ${className} s-${art}`}
      style={{ "--r": `${tilt}deg` } as CSSProperties}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: stickerSvg(art) }}
    />
  );
}
