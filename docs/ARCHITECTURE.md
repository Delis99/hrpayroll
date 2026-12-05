# Engineering overview

This is a general technical case study. It intentionally omits the private application's schema, access policies, infrastructure, company-specific calculations, internal URLs, and operational identifiers.

## Responsibilities in the private project

| Layer | Engineering focus |
| --- | --- |
| Interface | React and Next.js screens for imports, drivers, adjustments, and consolidated reports |
| Import pipeline | Workbook structure validation, source-row traceability, duplicate handling, and actionable findings |
| Calculation | Configurable rates, deterministic monetary arithmetic, adjustments, and reconciliation |
| Persistence | PostgreSQL and Prisma models for application records and audit history |
| Reporting | Driver statements, consolidated summaries, and PDF / spreadsheet exports |
| Assistant | MCP integration work for chatbot assistance |
| Verification | Vitest tests and Playwright browser checks |

## Public demonstration flow

```mermaid
flowchart LR
    A[Synthetic fixture] --> B[Validate identifiers and dates]
    B --> C[Select eligible demo deliveries]
    C --> D[Resolve fictional rates]
    D --> E[Calculate integer cents]
    E --> F[Ready statement]
    D --> G[Pending statement when a rate is missing]
    F --> H[Demo summary]
    G --> H
```

The public sample is a small pure-function calculation engine, not a full web application. It demonstrates explicit financial invariants and testable decisions without requiring access to company systems.

## Boundaries

The sample has no authentication implementation, database driver, API server, file-upload service, external network client, telemetry, or payment integration. It reads the checked-in synthetic fixture and prints results locally. There is no production deployment associated with this edition.
