// 5x7 bitmap font, only the letters the game needs.
export const FONT: Record<string, string[]> = {
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
};

/** Returns pixel cells [col,row] for centered lines of text, plus grid size. */
export function textToCells(lines: string[]) {
  const widths = lines.map((l) => l.length * 6 - 1);
  const cols = Math.max(...widths);
  const cells: [number, number][] = [];
  lines.forEach((line, li) => {
    const offX = Math.floor((cols - widths[li]) / 2);
    const offY = li * 9;
    line.split("").forEach((ch, ci) => {
      const g = FONT[ch];
      if (!g) return;
      g.forEach((row, r) =>
        row.split("").forEach((bit, c) => {
          if (bit === "1") cells.push([offX + ci * 6 + c, offY + r]);
        }),
      );
    });
  });
  return { cells, cols, rows: lines.length * 9 - 2 };
}
