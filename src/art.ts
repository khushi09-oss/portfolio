/* Original drawings: die-cut stickers and Mochi, the blob who hosts the page. All SVG, drawn by hand for this site. */

export const ART = {
  star: '<path class="fb o" d="M50 8 L61 36 L91 38 L68 57 L76 87 L50 70 L24 87 L32 57 L9 38 L39 36 Z"/><circle class="fi" cx="43" cy="50" r="3"/><circle class="fi" cx="57" cy="50" r="3"/>',
  heart: '<path class="fa o" d="M50 86 C20 66 8 48 14 32 C20 16 42 14 50 30 C58 14 80 16 86 32 C92 48 80 66 50 86 Z"/>',
  sparkle: '<path class="fl o" d="M50 6 C54 36 64 46 94 50 C64 54 54 64 50 94 C46 64 36 54 6 50 C36 46 46 36 50 6 Z"/>',
  planet: '<circle class="fb o" cx="50" cy="50" r="26"/><circle class="fa" cx="42" cy="44" r="5"/><ellipse class="o fn" cx="50" cy="52" rx="44" ry="12" transform="rotate(-18 50 52)"/>',
  tree: '<polygon class="fg o" points="38,12 62,12 62,20 72,20 72,30 80,30 80,52 72,52 72,60 56,60 56,86 44,86 44,60 28,60 28,52 20,52 20,30 28,30 28,20 38,20"/><rect class="fw" x="45.5" y="61" width="9" height="23.5"/>',
  stamp: '<rect class="fa o dash" x="16" y="12" width="68" height="76" rx="3"/><rect class="fp" x="24" y="20" width="52" height="60"/><text class="t fi" x="50" y="64" text-anchor="middle" font-size="40">?</text>',
  braces: '<rect class="fs o" x="8" y="20" width="84" height="60" rx="16"/><text class="t fi" x="50" y="62" text-anchor="middle" font-size="34">{ }</text>',
  drop: '<path class="fi o" d="M50 8 C62 30 78 44 78 62 C78 78 66 90 50 90 C34 90 22 78 22 62 C22 44 38 30 50 8 Z"/><ellipse class="fp" cx="39" cy="62" rx="5" ry="9" transform="rotate(20 39 62)"/>',
  shipped: '<g transform="rotate(-6 50 50)"><rect class="fa o" x="0" y="30" width="100" height="40" rx="12"/><text class="t fp" x="50" y="58" text-anchor="middle" font-size="22">shipped!</text></g>',
};
export type Art = keyof typeof ART;

/** Each project's own sticker, and the extra one some chapters get. */
export const STICKER: Record<string, Art> = {
  "journal-corner": "star",
  hapaxy: "stamp",
  "tiny-town": "tree",
  "github-mcp": "braces",
  galilearn: "planet",
  inkfield: "drop",
};
export const EXTRA: (Art | "")[] = ["", "sparkle", "", "heart", "sparkle", ""];

/** A sticker: the art twice, once fattened in paper for the die-cut edge. */
export const stickerSvg = (art: Art) =>
  `<svg viewBox="0 0 100 100"><g class="cut">${ART[art]}</g>${ART[art]}</svg>`;

/** What Mochi leaves behind on the page. */
export const TRACE = {
  imprint:
    '<circle class="oa" cx="50" cy="50" r="38" stroke-dasharray="7 5"/><text class="t fa" x="50" y="64" text-anchor="middle" font-size="40">?</text>',
  splat:
    '<path class="fi" d="M50 22 C60 20 62 32 72 30 C84 28 86 42 78 50 C88 58 80 72 68 68 C64 80 50 82 46 72 C36 80 22 74 26 62 C14 58 16 44 28 42 C26 30 40 22 50 22 Z"/><circle class="fi" cx="86" cy="24" r="4"/><circle class="fi" cx="16" cy="80" r="3"/><circle class="fi" cx="90" cy="76" r="2.5"/>',
};

export const MOCHI = `<svg viewBox="-4 -4 72 64">
  <ellipse class="mo-shadow" cx="32" cy="57" rx="18" ry="3"/>
  <g class="mo-body">
    <path class="arm fp o" d="M51 35 C58 31 64 37 61 43 C59 47 54 47 51 45 Z"/>
    <path class="fp o" d="M8 44 C4 28 14 10 32 10 C50 10 60 28 56 44 C54 52 44 55 32 55 C20 55 10 52 8 44 Z"/>
    <ellipse class="fk" cx="17.5" cy="38.5" rx="4.6" ry="2.6"/><ellipse class="fk" cx="46.5" cy="38.5" rx="4.6" ry="2.6"/>
    <g class="eyes"><circle class="fi" cx="24" cy="31" r="2.9"/><circle class="fi" cx="40" cy="31" r="2.9"/></g>
    <path class="mouth o fn" d="M29 38 Q32 41.5 35 38"/>
    <ellipse class="yawn-o fi" cx="32" cy="40" rx="3" ry="4"/>
  </g>
  <g class="props">
    <g class="p-book"><rect class="fp o" x="50" y="37" width="20" height="15" rx="2"/><path class="o" d="M54 42 H66 M54 46.5 H62"/><path class="pencil fb o" d="M62 33 L69 26 L72 29 L65 36 Z"/></g>
    <g class="p-can"><g class="can"><rect class="fs o" x="52" y="35" width="13" height="11" rx="2.5"/><path class="o fn" d="M65 38 L74 31 M55 35 C55 29 62 29 62 35"/></g><circle class="dr fs" cx="77" cy="40" r="1.6"/><circle class="dr fs" cx="79" cy="41" r="1.4"/><circle class="dr fs" cx="75.5" cy="42" r="1.3"/></g>
    <g class="p-jug"><text class="j t fi" x="32" y="4" text-anchor="middle" font-size="12">{</text><text class="j t fi" x="32" y="4" text-anchor="middle" font-size="12">}</text><text class="j t fa" x="32" y="4" text-anchor="middle" font-size="12">*</text></g>
    <g class="p-drip"><circle class="dr fi" cx="58" cy="48" r="2.2"/><circle class="dr fi" cx="60" cy="50" r="1.6"/><circle class="dr fi" cx="56" cy="51" r="1.4"/></g>
    <g class="p-zz"><text class="z t fi" x="52" y="10" font-size="9">z</text><text class="z t fi" x="52" y="10" font-size="11">z</text><text class="z t fi" x="52" y="10" font-size="13">z</text></g>
  </g>
</svg>`;
