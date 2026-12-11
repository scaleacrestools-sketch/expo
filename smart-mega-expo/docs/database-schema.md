# Database schema

MongoDB, one collection per model. Types are in `src/server/models.ts`; access goes through the `Store` port in `src/server/store.ts`.

Every record has `id` (human-readable, e.g. `AGR27-7K3M9QX2`), `createdAt`, optional `updatedAt`, and optional `isDemo`. Records tied to an edition carry `eventId` so editions never mix.

| Collection | Purpose | Key fields |
|---|---|---|
| `users` | Staff accounts (reserved; accounts currently come from `ADMIN_USERS`) | `email` (unique), `name`, `role`, `passwordHash`, `active` |
| `parentRegistrations` | One per registering family | `eventId`, `citySlug`, `name`, `mobile`, `email?`, `locality`, `classSought`, `schoolType`, `preferredDay`, `consent{event, shareWithExhibitors, marketing, recordedAt}`, `attribution?`, `checkedInAt?` |
| `consentRecords` | Audit trail of each consent choice | `subjectType`, `subjectId`, `purpose`, `granted`, `source` |
| `qrPasses` | Entry pass tokens | `registrationId`, `eventId`, `token` (unique), `revoked` |
| `checkIns` | Attendance, kept separate from registrations | `registrationId`, `eventId`, `scannedBy`, `day` |
| `exhibitorLeads` | School enquiries and pipeline | contact fields, `institutionType`, `stallPackage`, `stallCount`, `preferredStall?`, `stage`, `assignedTo?`, `attribution?`, `paymentReference?`, `receiptNumber?`, `invoiceNumber?` |
| `sponsorEnquiries` | Sponsor pipeline | contact fields, `category`, `preferredCity`, `stage`, `attribution?` |
| `cityInterest` | "Notify me" for planned cities | `citySlug`, `name`, `mobile`, `role` |
| `stalls` | Inventory per edition | `eventId`, `number`, `category`, `zone`, `status`, `bookingId?`, `reservedUntil?` |
| `reservations` | Temporary holds | `eventId`, `stallNumber`, `leadId`, `expiresAt`, `status` |
| `bookings` | Confirmed stall bookings | `eventId`, `leadId`, `institution`, `stallNumbers[]`, `packageId`, `totalInr`, `paidInr`, `status` |
| `payments` | Money received | `eventId`, `bookingId`, `amountInr`, `method`, `providerOrderId?`, `providerPaymentId?`, `status`, `receiptNumber?`, `invoiceNumber?` |
| `communicationLogs` | WhatsApp / email log | `channel`, `template`, `recipientRef`, `status`, `providerMessageId?` |
| `auditLogs` | Who did what | `actor`, `action`, `entity`, `entityId?`, `meta?` |

Cities, editions, stall packages, schedules and published schools are content, kept in `src/data/events.ts`, not in the database.

## Pipelines

- Exhibitor: New Enquiry → Contacted → Interested → Booking Amount Pending → Booking Amount Received → Balance Pending → Fully Paid → Stall Allocated → Confirmed.
- Sponsor: New Enquiry → Contacted → Discussion → Proposal Shared → Negotiation → Confirmed → Closed.
- Stall status: available, temporarily-reserved, booking-amount-received, fully-paid, booked, blocked, sponsor-reserved.

## Indexes (created on first connection)

- `stalls`: unique on `(eventId, number)`
- `qrPasses`: unique on `token`
- `users`: unique on `email`
- `parentRegistrations`: `(eventId, mobile)`

## No double booking

`reserveStall` is a single conditional update: `{eventId, number, status: "available"} → new status`. MongoDB applies it atomically, so only one of two simultaneous requests succeeds.

## Privacy

- No child's name, date of birth or other sensitive detail is collected.
- The exhibitor export (`/api/admin/export?type=exhibitor-report`) contains only parents with `consent.shareWithExhibitors = true`, and only the fields schools need.
- Advertising platforms receive hashed identifiers only (Meta Conversions API), and only after a submission is stored.

## Demonstration data

`src/server/seed.ts` holds a few fictional records, all flagged `isDemo: true` and named "Demo …". They are used only by the in-memory demo store and never written to MongoDB.

## Not yet verified

The MongoDB adapter is written against the official driver but has **not been run against a real cluster**. Test it on a staging database before going live (see `deployment.md`).
