// Last-Line Deduper: keep, for every distinct line, only its last copy,
// in the order of those last occurrences. Byte-exact comparison.
//
// Strategy: read the whole file as bytes and walk it from the end line
// by line -- the first time a line is met on this walk is its last
// copy. Met lines live in a custom open-addressing hash table; a probe
// confirms identity by comparing bytes up to the terminating LF, so
// hash collisions (planted or not) can only cost time, never bytes.
// Kept lines are compacted towards the end of the same buffer, and the
// table points at those compacted copies, which are never overwritten
// again. The compacted tail is the answer, already in order.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((f) => f.endsWith(".in")) as string;
const buf = readFileSync(inDir + "/" + name);
const n = buf.length;

// Lines are hashed from their last byte backwards, matching the main
// walk, which hashes each line while scanning for its opening LF --
// one pass over the bytes instead of two.
function hashLine(start: number, end: number): number {
  let h = 0x811c9dc5 | 0;
  for (let i = end - 1; i >= start; i--) {
    h ^= buf[i];
    h = Math.imul(h, 0x01000193);
  }
  h ^= end - start;
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return h;
}

// Start with a table small enough to stay cache-friendly for the usual
// draw (distinct lines well under the byte count); grow and rehash if
// a file turns out to hold far more distinct lines than that.
let cap = 1024;
while (cap < n / 12) cap <<= 1;
let mask = cap - 1;
let slots = new Int32Array(cap); // compacted start offset + 1, 0 = empty
let filled = 0;

function grow(): void {
  const old = slots;
  cap <<= 1;
  mask = cap - 1;
  slots = new Int32Array(cap);
  for (let i = 0; i < old.length; i++) {
    const s = old[i];
    if (s === 0) continue;
    const os = s - 1;
    let slot = hashLine(os, buf.indexOf(10, os)) & mask;
    while (slots[slot] !== 0) slot = (slot + 1) & mask;
    slots[slot] = s;
  }
}

let write = n; // kept bytes are compacted into buf[write..n)
let end = n - 1; // index of the LF ending the current line

while (end >= 0) {
  // Scan back to the LF that opens this line, hashing its bytes on
  // the way (same backward order hashLine uses for rehashing).
  let lf = end - 1;
  let h = 0x811c9dc5 | 0;
  while (lf >= 0 && buf[lf] !== 10) {
    h ^= buf[lf];
    h = Math.imul(h, 0x01000193);
    lf--;
  }
  const start = lf + 1;
  const len = end - start;
  h ^= len;
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;

  let slot = h & mask;
  let seen = false;
  for (;;) {
    const s = slots[slot];
    if (s === 0) break; // filled below, once the line is compacted
    const os = s - 1;
    let i = 0;
    while (buf[os + i] === buf[start + i]) {
      if (buf[os + i] === 10) { seen = true; break; }
      i++;
    }
    if (seen) break;
    slot = (slot + 1) & mask;
  }

  if (!seen) {
    write -= len + 1;
    if (write !== start) {
      if (len < 24) {
        // write >= start, so copy backwards to survive the overlap.
        for (let i = len; i >= 0; i--) buf[write + i] = buf[start + i];
      } else {
        buf.copyWithin(write, start, end + 1);
      }
    }
    slots[slot] = write + 1;
    if (++filled > cap * 0.7) grow();
  }
  end = lf;
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", buf.subarray(write));
