// Original pixel stamps, drawn on a 1-unit grid: X is ink, o is the accent colour.
const stamps = {
  heart: [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
  star: [
    "....X....",
    "...XXX...",
    "XXXXXXXXX",
    ".XXXXXXX.",
    "..XXXXX..",
    "..XX.XX..",
    ".XX...XX.",
  ],
  sparkle: [
    "...X...",
    "...X...",
    "..XXX..",
    "XXXXXXX",
    "..XXX..",
    "...X...",
    "...X...",
  ],
  flower: [
    ".XX.XX.",
    "XXXXXXX",
    "XXXoXXX",
    ".XoooX.",
    "XXXoXXX",
    "XXXXXXX",
    ".XX.XX.",
  ],
  camera: [
    "..XXX....",
    "XXXXXXXXX",
    "X..ooo..X",
    "X.o...o.X",
    "X.o...o.X",
    "X..ooo..X",
    "XXXXXXXXX",
  ],
  cloud: [
    "....XXXX....",
    "..XXooooXX..",
    ".XooooooooX.",
    "XooXooooXooX",
    "XooooooooooX",
    ".XXXXXXXXXX.",
  ],
} as const;

export type StampName = keyof typeof stamps;

function rects(rows: readonly string[], mark: string) {
  return rows.flatMap((row, y) =>
    [...row].map((cell, x) =>
      cell === mark ? `M${x} ${y}h1v1h-1z` : "",
    ),
  ).join("");
}

export function Stamp({
  name,
  className = "",
  size = 28,
}: {
  name: StampName;
  className?: string;
  size?: number;
}) {
  const rows = stamps[name];
  const width = rows[0].length;
  return (
    <svg
      className={`stamp stamp-${name} ${className}`}
      viewBox={`0 0 ${width} ${rows.length}`}
      width={size}
      height={(size * rows.length) / width}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d={rects(rows, "X")} fill="currentColor" />
      <path className="stamp-accent" d={rects(rows, "o")} />
    </svg>
  );
}
