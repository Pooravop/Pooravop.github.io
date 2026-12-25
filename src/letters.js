// My name, cut out of paper. Every letter is a hand-placed polygon with an optional hole.
const SHAPES = {
  P: [96, "M8 5 70 0 95 23 90 65 66 85 39 87 43 138 5 141Z", "M38 28 59 26 63 53 39 59Z"],
  O: [100, "M30 4 73 0 98 35 94 105 66 139 23 134 1 98 6 35Z", "M41 41 61 37 67 92 41 99Z"],
  R: [100, "M6 6 73 0 95 24 88 63 69 77 99 133 63 141 43 88 41 138 3 134Z", "M38 30 59 27 61 50 38 55Z"],
  A: [102, "M37 2 67 0 101 136 66 141 60 109 40 111 34 138 0 133Z", "M50 45 57 82 43 84Z"],
  V: [101, "M0 5 35 0 52 84 68 2 101 9 66 139 33 141Z"],
  S: [98, "M93 6 90 41 44 36 42 54 89 62 97 112 72 139 5 133 10 99 58 104 60 88 12 81 3 30 28 4Z"],
  T: [98, "M2 7 98 0 95 34 66 36 71 140 33 137 36 38 0 41Z"],
  G: [99, "M94 11 91 42 44 38 38 98 62 102 62 86 47 84 50 61 99 64 94 134 26 139 1 104 8 28 34 1Z"],
  I: [46, "M7 5 44 0 40 137 3 134Z"]
};

function letter(ch, [paper, tilt, lift], i, flip) {
  const [w, outer, hole = ""] = SHAPES[ch];
  const d = outer + hole;
  const turn = flip ? ` transform="rotate(180 ${w / 2} 70)"` : "";
  return `<span class="cut ${paper}" style="--tilt:${tilt}deg;--lift:${lift}%;--i:${i};--w:${w}">` +
    `<svg viewBox="-4 -4 ${w + 12} 154"><g${turn} fill-rule="evenodd">` +
    `<path class="shade" d="${d}" transform="translate(${flip ? "-4 -6" : "4 6"})"/><path d="${d}"/></g></svg></span>`;
}

const FIRST = [["canary", -5, 2], ["tomato", 4, -3], ["white", -3, 3], ["sky", 3, -1], ["pink", -2, 4], ["canary", 5, -2]];
const LAST = [["white", 3, 1], ["sky", -4, -4], ["canary", 5, 3], ["pink", -3, -2], ["white", 4, 4], ["tomato", -4, -1], ["sky", 6, 2]];

export const firstName = [..."POORAV"].map((c, i) => letter(c, FIRST[i], i, i === 2)).join("");
export const lastName = [..."RASTOGI"].map((c, i) => letter(c, LAST[i], i + 6)).join("");
