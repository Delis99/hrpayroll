import { settle } from "../src/settlement.ts";
import { parcels, options } from "./synthetic.ts";

console.log("HR Payroll | Synthetic portfolio demonstration");
console.log("No company data, payments, or network connections.\n");
console.log(JSON.stringify(settle(parcels, options), null, 2));
