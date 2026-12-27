# Last-Line Deduper

[![make.fun competition](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/ansyahh/last-line-deduper-dec27/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/ansyahh/last-line-deduper-dec27/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Entry for the make.fun bounty
[Last-Line Deduper: fastest Node 22 dedup](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133):
keep one copy of every distinct line of a text file, the last one, in
order, byte-exactly, with as little CPU time as possible. Node 22,
standard library only, single `main.ts`, no child processes.

Approach: read the file as bytes, walk it backwards line by line (the
first meeting of a line on that walk is its last copy), remember met
lines in a custom open-addressing hash table whose probes confirm
identity by comparing bytes up to the terminating LF, and compact kept
lines towards the end of the same buffer. The table points at the
compacted copies, which are never overwritten, and the compacted tail
is the answer already in order. The table starts small for cache
locality and grows with a rehash if a file holds more distinct lines
than expected.

Run it the way the grader does:

```sh
node main.ts
```

It reads the one `/input/<id>.in` file and writes `/output/<id>.out`
(`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override the directories
for local grading).

License: MIT (see `LICENSE`).
