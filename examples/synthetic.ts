import type { Parcel } from "../src/settlement.ts";

// Entirely fictional identifiers, dates, areas, and compensation values.
export const parcels: readonly Parcel[] = [
  { id: "DEMO-P001", driverId: "DEMO-D001", routeDate: "2030-01-05", postalArea: "DEMO-AREA-A", status: "DELIVERED" },
  { id: "DEMO-P002", driverId: "DEMO-D001", routeDate: "2030-01-05", postalArea: "DEMO-AREA-A", status: "DELIVERED" },
  { id: "DEMO-P003", driverId: "DEMO-D001", routeDate: "2030-01-06", postalArea: "DEMO-AREA-B", status: "DELIVERED" },
  { id: "DEMO-P004", driverId: "DEMO-D002", routeDate: "2030-01-07", postalArea: "DEMO-AREA-B", status: "DELIVERED" },
  { id: "DEMO-P005", driverId: "DEMO-D002", routeDate: "2030-01-11", postalArea: "DEMO-AREA-A", status: "DELIVERED" },
  { id: "DEMO-P006", driverId: "DEMO-D003", routeDate: "2030-01-08", postalArea: "DEMO-AREA-A", status: "DELIVERED" },
  { id: "DEMO-P007", driverId: "DEMO-D003", routeDate: "2030-01-08", postalArea: "DEMO-AREA-C", status: "DELIVERED" },
  { id: "DEMO-P008", driverId: "DEMO-D004", routeDate: "2030-01-08", postalArea: "DEMO-AREA-A", status: "PENDING" },
  { id: "DEMO-P009", driverId: "DEMO-D002", routeDate: "2030-01-09", postalArea: "DEMO-AREA-A", status: "RETURNED" },
  { id: "DEMO-P010", driverId: "DEMO-D005", routeDate: "2030-01-12", postalArea: "DEMO-AREA-A", status: "DELIVERED" },
  { id: "DEMO-P011", driverId: "DEMO-D006", routeDate: "2030-01-10", postalArea: "DEMO-EXCLUDED", status: "DELIVERED" }
];

export const options = {
  startDate: "2030-01-05",
  endDate: "2030-01-11",
  ratesCents: new Map([["DEMO-AREA-A", 125], ["DEMO-AREA-B", 150]]),
  excludedAreas: new Set(["DEMO-EXCLUDED"]),
  incentivesCents: new Map([["DEMO-D001", 50]])
};
