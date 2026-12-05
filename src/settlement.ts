/** Public demonstration only. All rules and values here are illustrative. */
export type Parcel = Readonly<{
  id: string;
  driverId: string;
  routeDate: string;
  postalArea: string;
  status: "DELIVERED" | "PENDING" | "RETURNED";
}>;

export type Statement = Readonly<{
  driverId: string;
  packages: number;
  ratedEarningsCents: number;
  incentiveCents: number;
  missingRateAreas: readonly string[];
  status: "READY" | "PENDING_RATE";
  finalPayoutCents: number | null;
}>;

export type Settlement = Readonly<{
  statements: readonly Statement[];
  readyPayoutCents: number;
  pendingDrivers: number;
  skipped: Readonly<{ outsidePeriod: number; notDelivered: number; excluded: number }>;
}>;

type Options = Readonly<{
  startDate: string;
  endDate: string;
  ratesCents: ReadonlyMap<string, number>;
  excludedAreas?: ReadonlySet<string>;
  incentivesCents?: ReadonlyMap<string, number>;
}>;

function calendarDate(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Expected YYYY-MM-DD");
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error("Invalid calendar date");
  }
}

function cents(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("Expected nonnegative safe integer cents");
  return value;
}

function add(a: number, b: number): number { return cents(a + b); }

export function settle(parcels: readonly Parcel[], options: Options): Settlement {
  calendarDate(options.startDate);
  calendarDate(options.endDate);
  if (options.startDate > options.endDate) throw new Error("Period starts after it ends");
  for (const value of options.ratesCents.values()) cents(value);
  for (const value of options.incentivesCents?.values() ?? []) cents(value);

  const seen = new Set<string>();
  const drivers = new Map<string, { packages: number; earnings: number; missing: Set<string> }>();
  const skipped = { outsidePeriod: 0, notDelivered: 0, excluded: 0 };

  for (const parcel of parcels) {
    if (![parcel.id, parcel.driverId, parcel.postalArea].every(value => typeof value === "string" && value.trim().length > 0)) {
      throw new Error("Parcel, driver, and postal area identifiers are required");
    }
    if (seen.has(parcel.id)) throw new Error(`Duplicate parcel identifier: ${parcel.id}`);
    seen.add(parcel.id);
    calendarDate(parcel.routeDate);
    if (!["DELIVERED", "PENDING", "RETURNED"].includes(parcel.status)) throw new Error("Unknown parcel status");
    if (parcel.routeDate < options.startDate || parcel.routeDate > options.endDate) {
      skipped.outsidePeriod++;
      continue;
    }
    if (parcel.status !== "DELIVERED") { skipped.notDelivered++; continue; }
    if (options.excludedAreas?.has(parcel.postalArea)) { skipped.excluded++; continue; }

    const driver = drivers.get(parcel.driverId) ?? { packages: 0, earnings: 0, missing: new Set<string>() };
    driver.packages++;
    const rate = options.ratesCents.get(parcel.postalArea);
    if (rate === undefined) driver.missing.add(parcel.postalArea);
    else driver.earnings = add(driver.earnings, rate);
    drivers.set(parcel.driverId, driver);
  }

  for (const driverId of options.incentivesCents?.keys() ?? []) {
    if (!drivers.has(driverId)) throw new Error("Incentive has no included driver statement");
  }

  let readyPayoutCents = 0;
  let pendingDrivers = 0;
  const statements: Statement[] = [];
  for (const driverId of [...drivers.keys()].sort()) {
    const driver = drivers.get(driverId)!;
    const incentiveCents = options.incentivesCents?.get(driverId) ?? 0;
    const missingRateAreas = [...driver.missing].sort();
    const status = missingRateAreas.length ? "PENDING_RATE" : "READY";
    const finalPayoutCents = status === "READY" ? add(driver.earnings, incentiveCents) : null;
    if (finalPayoutCents === null) pendingDrivers++;
    else readyPayoutCents = add(readyPayoutCents, finalPayoutCents);
    statements.push({ driverId, packages: driver.packages, ratedEarningsCents: driver.earnings,
      incentiveCents, missingRateAreas, status, finalPayoutCents });
  }
  return { statements, readyPayoutCents, pendingDrivers, skipped };
}
