import assert from "node:assert/strict";
import { test } from "node:test";
import { COLS, ROWS, SAMPLE_RATE, createDetector, createRandom, createSignal, drop, move, newGame, rotate } from "../lib/blink.ts";
import { limits, solve, type Style } from "../lib/enclosure.ts";
import { search } from "../lib/retrieval.ts";

test("front panels always add up to the opening, for every size and style", () => {
  for (const style of ["alcove", "corner", "cabin"] as Style[])
    for (let width = limits.width.min; width <= limits.width.max; width += 10) {
      const s = solve({ style, width, depth: 900, height: 2000 });
      assert.equal(s.door + s.fixed, width);
      assert.ok(s.door >= 600 && s.door <= 1000);
      assert.ok(s.fixed === 0 || s.fixed >= 400);
    }
});

test("glass weight follows 8 mm glass at 2500 kg per cubic metre", () => {
  const s = solve({ style: "alcove", width: 1000, depth: 900, height: 2000 });
  assert.equal(s.glassArea, 2);
  assert.equal(s.glassWeight, 40);
  assert.equal(s.hinges, 2);
  assert.equal(solve({ style: "alcove", width: 1000, depth: 900, height: 2100 }).hinges, 3);
});

test("detector finds every blink and never fires on noise", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const signal = createSignal(createRandom(seed));
    const detector = createDetector();
    let hits = 0;
    for (let n = 0; n < SAMPLE_RATE * 20; n++) {
      if (n > SAMPLE_RATE * 2 && n % (SAMPLE_RATE * 2) === 0) signal.blink();
      if (detector.push(signal.next())) hits++;
    }
    assert.equal(hits, 8, `seed ${seed}`);
  }
});

test("a long random game never leaves the board", () => {
  const random = createRandom(7);
  let g = newGame(random);
  for (let i = 0; i < 20000; i++) {
    const r = random();
    g = r < 0.2 ? rotate(g) : r < 0.4 ? move(g, -1) : r < 0.6 ? move(g, 1) : drop(g, random);
    assert.equal(g.stack.length, ROWS);
    assert.ok(g.piece.every(([x, y]) => g.x + x >= 0 && g.x + x < COLS && g.y + y < ROWS));
  }
  assert.ok(g.stack.every((r) => r.length === COLS));
});

test("likely questions reach the right passage", () => {
  const cases: [string, RegExp][] = [
    ["Where did he study?", /about#education/],
    ["What did he do with EEG?", /blink/],
    ["Has he used PostgreSQL?", /shower|deutschlich|skills/],
    ["How can I hire him?", /contact/],
    ["Does he know Docker?", /skills/],
    ["What is the master's thesis about?", /shower|experience|education/],
    ["Where does he work now?", /experience/],
    ["What is EHservices?", /ehservices/],
    ["What does he automate?", /experience/],
    ["Can it read left and right thoughts?", /blink/],
    ["Has he worked with clients?", /mamta|meru|experience/],
  ];
  for (const [q, href] of cases) assert.match(search(q)[0]?.href ?? "none", href, q);
  assert.deepEqual(search("quantum llamas"), []);
  assert.deepEqual(search("   "), []);
});

test("the customer signing question finds the quote system", () => {
  assert.match(search("Can customers sign quotes online?")[0]?.href ?? "none", /shower|experience/);
});
