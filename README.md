# HR Payroll — Engineering Portfolio

A case study in building a payroll and delivery settlement platform: turning spreadsheet imports into traceable calculations, review workflows, and driver statements.

**Public portfolio edition by [Delis Elias Santiago](https://github.com/Delis99).** This repository contains a newly written, self-contained demonstration and a technical overview. The employer's application, records, infrastructure, and original Git history remain private. This is not the production application or a copy of its payroll rules.

![Synthetic settlement preview](docs/preview.svg)

## Project experience

Work on the private application includes spreadsheet validation, payroll calculations, configurable rates, claims and adjustments, reconciliation, consolidated reporting, PDF statements, and an assistant integration using Model Context Protocol (MCP).

The private application uses **TypeScript, React, Next.js, PostgreSQL, Prisma, Tailwind CSS, Excel parsing, PDF generation, Vitest, and Playwright**. The public example below deliberately has no database, credentials, external services, or production connectivity.

## Explore the code

| Area | What it demonstrates |
| --- | --- |
| [Calculation engine](src/settlement.ts) | Typed inputs, integer cents, explicit date boundaries, duplicate rejection, and missing-rate handling |
| [Synthetic fixtures](examples/synthetic.ts) | Delivered, pending, returned, excluded, out-of-period, and unpriced cases |
| [Tests](tests/settlement.test.ts) | Boundary conditions, data validation, deterministic totals, and incentives counted once |
| [Architecture](docs/ARCHITECTURE.md) | A general description of the private project's technical responsibilities |
| [Publication boundary](docs/PUBLICATION.md) | What is intentionally excluded from this public edition |

## Run the demonstration

Requires **Node.js 24 or later**. There are no dependencies to install.

```sh
git clone https://github.com/Delis99/hrpayroll.git
cd hrpayroll
npm test
npm run demo
```

The demo reads only the synthetic fixture committed here. It prints a statement for every included demo driver, reports missing rates explicitly, and produces no payments or external requests. Amounts are illustrative, not actual company compensation.

## Design decisions

- Money is represented as safe integer cents; invalid or overflowing values are rejected.
- Calendar dates are validated as date-only values, avoiding timezone-dependent period boundaries.
- Imports reject duplicate parcel identifiers rather than silently paying twice.
- The demonstration accepts only delivered parcels within the chosen period and honors an explicit exclusion list.
- A missing rate keeps the driver's statement pending instead of inventing an amount. Pending statements do not contribute to the ready payout total.
- Approved demo incentives are added once to the final amount and shown separately.
- Inputs are supplied to pure functions, making calculations reproducible and easy to test.

These choices illustrate engineering patterns. They do not describe or expose the employer's exact business policies.

## Scope and ownership

This repository is a portfolio presentation, not accounting advice or a production payroll service. It contains no real employee names, customer information, delivery identifiers, payroll workbooks, company rate cards, deployment configuration, or live endpoints. No employer branding or production screenshots are published.

The demonstration code was written specifically for this public edition. No license or permission to the employer's private software is granted here. For project questions, contact the author through [GitHub](https://github.com/Delis99).
