import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "../src/settlement.ts";
import type { Parcel } from "../src/settlement.ts";
import { parcels, options } from "../examples/synthetic.ts";

test("creates every included driver's statement, keeping unpriced work pending", () => {
  const result = settle(parcels, options);
  assert.equal(result.statements.length, 3);
  assert.deepEqual(result.statements.map(s => s.packages), [3, 2, 2]);
  assert.equal(result.readyPayoutCents, 725);
  assert.equal(result.pendingDrivers, 1);
  assert.deepEqual(result.statements[2].missingRateAreas, ["DEMO-AREA-C"]);
  assert.equal(result.statements[2].finalPayoutCents, null);
});

test("includes incentives exactly once in the ready payout", () => {
  const withIncentive = settle(parcels, options);
  const without = settle(parcels, { ...options, incentivesCents: new Map() });
  assert.equal(withIncentive.statements[0].ratedEarningsCents, 400);
  assert.equal(withIncentive.statements[0].finalPayoutCents, 450);
  assert.equal(withIncentive.readyPayoutCents - without.readyPayoutCents, 50);
});

test("includes both calendar boundaries and excludes other statuses and excluded areas", () => {
  const result = settle(parcels, options);
  assert.deepEqual(result.skipped, { outsidePeriod: 1, notDelivered: 2, excluded: 1 });
  assert.equal(result.statements[0].packages, 3);
  assert.equal(result.statements[1].packages, 2);
});

test("a zero rate is explicit and valid rather than missing", () => {
  const result = settle(parcels, { ...options, ratesCents: new Map([...options.ratesCents, ["DEMO-AREA-C", 0]]) });
  assert.equal(result.pendingDrivers, 0);
  assert.equal(result.readyPayoutCents, 850);
});

test("rejects duplicate parcels even when the duplicated entry would be skipped", () => {
  assert.throws(() => settle([...parcels, parcels[0]], options), /Duplicate parcel/);
  assert.throws(() => settle([...parcels, parcels[7]], options), /Duplicate parcel/);
});

test("rejects invalid dates and inverted periods", () => {
  for (const startDate of ["2030-02-30", "01/05/2030", "2030-1-05"]) {
    assert.throws(() => settle(parcels, { ...options, startDate }));
  }
  assert.throws(() => settle(parcels, { ...options, startDate: "2030-01-12" }), /Period starts/);
  assert.throws(() => settle([{ ...parcels[0], routeDate: "2030-02-30" }], options), /calendar date/);
});

test("rejects fractional, negative, unsafe, and nonfinite amounts", () => {
  for (const amount of [1.5, -1, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity]) {
    assert.throws(() => settle(parcels, { ...options, ratesCents: new Map([["DEMO-AREA-A", amount]]) }));
    assert.throws(() => settle(parcels, { ...options, incentivesCents: new Map([["DEMO-D001", amount]]) }));
  }
});

test("rejects arithmetic overflow rather than rounding or silently losing precision", () => {
  assert.throws(() => settle(parcels, { ...options, ratesCents: new Map([["DEMO-AREA-A", Number.MAX_SAFE_INTEGER]]) }), /safe integer/);
  assert.throws(() => settle([parcels[0]], { ...options, incentivesCents: new Map([["DEMO-D001", Number.MAX_SAFE_INTEGER]]) }), /safe integer/);
});

test("does not silently lose an incentive for a driver without included deliveries", () => {
  assert.throws(() => settle(parcels, { ...options, incentivesCents: new Map([["DEMO-NOBODY", 50]]) }), /no included driver/);
});

test("rejects unknown statuses and blank identifiers", () => {
  assert.throws(() => settle([{ ...parcels[0], status: "UNKNOWN" } as unknown as Parcel], options), /Unknown parcel status/);
  assert.throws(() => settle([{ ...parcels[0], driverId: " " }], options), /identifiers are required/);
});

test("calculation is deterministic under row ordering and does not mutate its inputs", () => {
  const before = JSON.stringify(parcels);
  assert.deepEqual(settle([...parcels].reverse(), options), settle(parcels, options));
  assert.equal(JSON.stringify(parcels), before);
});

test("an empty import produces no statements or fabricated payout", () => {
  assert.deepEqual(settle([], { ...options, incentivesCents: new Map() }), {
    statements: [], readyPayoutCents: 0, pendingDrivers: 0,
    skipped: { outsidePeriod: 0, notDelivered: 0, excluded: 0 }
  });
});
