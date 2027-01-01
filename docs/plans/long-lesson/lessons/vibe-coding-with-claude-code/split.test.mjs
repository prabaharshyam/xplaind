// The two versions of the sum in the film and the two tests, run with: node --test split.test.mjs
import test from "node:test"; import assert from "node:assert/strict";
const first = (amount, payer, people) => { const share = Math.floor(amount / people.length); return Object.fromEntries(people.map((p) => [p, share])); };
const fixed = (amount, payer, people) => { const share = Math.floor(amount / people.length); const s = Object.fromEntries(people.map((p) => [p, share])); s[payer] += amount - share * people.length; return s; };
const all = ["Nora", "Ben", "Ida"], sum = (s) => Object.values(s).reduce((a, b) => a + b, 0);
console.log("first", first(1000, "Nora", all), sum(first(1000, "Nora", all))); console.log("fixed", fixed(1000, "Nora", all), sum(fixed(1000, "Nora", all)));
let bad = 0, tried = 0, lost = 0; for (let a = 1; a <= 5000; a++) { tried++; const d = a - sum(first(a, "Nora", all)); if (d) bad++; lost += d; } console.log("first version: wrong for", bad, "of", tried, "bills up to $50, cents lost", lost);
test("the looks right test: $9 by three is $3 each", () => assert.deepEqual(first(900, "Nora", all), { Nora: 300, Ben: 300, Ida: 300 }));
test("first version: the shares add up to the bill", () => assert.equal(sum(first(1000, "Nora", all)), 1000));
test("fixed version: the shares add up to the bill", () => { for (let a = 1; a <= 5000; a++) for (let n = 1; n <= 3; n++) assert.equal(sum(fixed(a, "Nora", all.slice(0, n))), a); });
