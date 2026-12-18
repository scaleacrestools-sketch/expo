# Email Automation Plan — Smart Mega School Admission Expo & Kids Carnival 2027

This file lists every automatic email: **who gets it, when it goes, its subject line and its full text**. Hand it to whoever is building the system (super admin, payments, mails).

All facts in it come from the brochure:
- token ₹5,000, and the stall is held for 7 days;
- balance within 7 days, with every payment complete by 15 January 2027;
- non-refundable, bank/UPI only, GST invoice;
- stall possession 9 AM on 30 Jan, 2 exhibitor passes;
- visitor data in Excel within 2 working days after the event.

## Fill these in once before going live

| Placeholder | What to put |
|---|---|
| `{{contact_name}}` | Mohit Sharma (from the brochure) |
| `{{contact_phone}}` | **Decide one number.** The brochure says +91 96502 47210; the website shows +91 70171 69215. |
| `{{from_email}}` | The email the mails are sent from (e.g. a team address on svepindia.com) |
| `{{site}}` | https://schoolexpo.svepindia.com/ |

Payment details (from the brochure), used in the payment emails:
- UPI ID: **9634126260@idbi**, plus the UPI QR image;
- Bank: **Smart Vision Event and Promotions, IDBI Bank, Sanjay Place, Agra**, A/C **0080651100000709**, IFSC **IBKL0000080**.

**Variables filled automatically** from the form or the admin panel:
- `{{name}}`, `{{school}}`, `{{company}}`;
- `{{registration_id}}`, `{{booking_id}}`;
- `{{stall_type}}`, `{{stall_count}}`, `{{stall_number}}`;
- `{{total}}`, `{{paid}}`, `{{balance}}`;
- `{{token_date}}`, `{{hold_until}}` (token date + 7 days, but never later than 15 Jan 2027).

---

## A. Visitors (parents)

| # | When it goes | Subject |
|---|---|---|
| A1 | Right after Visitor Registration | Your free entry is confirmed — Smart Mega School Admission Expo, 30–31 Jan |
| A2 | 28 Jan 2027, 10 AM (2 days before) | 2 days to go — Smart Mega School Admission Expo, Agra |
| A3 | 29 Jan 2027, 6 PM (1 day before) | See you tomorrow! Your entry details inside |
| A4 | 30 Jan 2027, 7:30 AM (morning of Day 1) | The expo is open today, 10 AM – 6 PM |
| A5 | 31 Jan 2027, 7:30 AM (Day 2), **only to people who have not checked in yet** | Last day today — expo + lucky draw at 5:30 PM |
| A6 | 1 Feb 2027, 11 AM (after the event) | Thank you for visiting the School Admission Expo |

### A1 — Registration confirmed
```
Subject: Your free entry is confirmed — Smart Mega School Admission Expo, 30–31 Jan

Dear {{name}},

Thank you for registering! Your free family entry is confirmed.

Registration ID: {{registration_id}}
Dates: Saturday–Sunday, 30–31 January 2027
Time: 10:00 AM – 6:00 PM (both days)
Venue: Holiday Inn Agra, MG Road (near Hari Parwat Crossing), Agra

What to do:
• Download your ticket (PDF) here: {{ticket_link}} — or keep this email.
• Show it (on phone or printed) at the registration desk.

What's there for you:
• Meet many schools under one roof, from Play Group to Class 12
• Free Kids Carnival for children, 10 AM – 6 PM
• School Passport: collect 5 stall stamps to enter the grand lucky draw

Get directions: {{maps_link}}
Questions? Call or WhatsApp {{contact_phone}}.

See you at the expo!
Team Smart Vision Event & Promotions
```

### A2 — 2 days before
```
Subject: 2 days to go — Smart Mega School Admission Expo, Agra

Dear {{name}},

Just 2 days to go! The Smart Mega School Admission Expo & Kids Carnival opens this Saturday.

📅 30–31 January 2027 | 🕙 10 AM – 6 PM | 📍 Holiday Inn Agra, MG Road
Your Registration ID: {{registration_id}}

Tip: make a list of the questions you want to ask schools (fees, transport, activities, admission dates), so you get the most from your visit.

Download your ticket: {{ticket_link}}
Team Smart Vision Event & Promotions
```

### A3 — 1 day before
```
Subject: See you tomorrow! Your entry details inside

Dear {{name}},

The expo starts tomorrow!

📅 Saturday, 30 January 2027, 10 AM – 6 PM (also open Sunday 31 Jan)
📍 Holiday Inn Agra, MG Road (near Hari Parwat Crossing) — Directions: {{maps_link}}
🎟 Registration ID: {{registration_id}} — show it at the desk

Bring the kids: the Kids Carnival is free for visiting families.
Collect 5 stamps on your School Passport to enter the lucky draw (Sunday, 5:30 PM).

Questions? {{contact_phone}}
Team Smart Vision Event & Promotions
```

### A4 — Morning of Day 1
```
Subject: The expo is open today, 10 AM – 6 PM

Dear {{name}},

Good morning! The Smart Mega School Admission Expo is open today from 10 AM to 6 PM at Holiday Inn Agra, MG Road.

Your Registration ID: {{registration_id}}
Directions: {{maps_link}}

Can't come today? We are open tomorrow (Sunday) too, same time.
Team Smart Vision Event & Promotions
```

### A5 — Morning of Day 2 (only people who have not checked in)
```
Subject: Last day today — expo + lucky draw at 5:30 PM

Dear {{name}},

Today is the last day of the School Admission Expo: 10 AM – 6 PM, Holiday Inn Agra.
Awards, prizes and the lucky draw are from 5:30 PM to 7:00 PM.

Your Registration ID: {{registration_id}}
Directions: {{maps_link}}
Team Smart Vision Event & Promotions
```

### A6 — Thank you
```
Subject: Thank you for visiting the School Admission Expo

Dear {{name}},

Thank you for being part of the Smart Mega School Admission Expo & Kids Carnival 2027.
We hope you found the right school for your child. The schools you met may contact you about admissions.

Have feedback? Just reply to this email — we read every message.
Team Smart Vision Event & Promotions
```

---

## B. Schools (stall booking and payment)

How a booking moves through the system: **Form received → Token paid → Balance reminders → Fully paid → Stall number and exhibitor kit → Event reminders → Lead data after the event.**

The team sets each stage from the **admin panel** (for example "Token received ₹5,000"). Each stage starts its email(s).

| # | Starts when | When it goes | Subject |
|---|---|---|---|
| B1 | Booking form submitted | Right away | We have received your stall booking form |
| B2 | No token received after B1 | 2 days after B1 | Hold your stall with a ₹5,000 token |
| B3 | Admin marks "Token received" | Right away | Token received — your stall is held until {{hold_until}} |
| B4 | Balance still due | 3 days after the token | Reminder: balance ₹{{balance}} due by {{hold_until}} |
| B5 | Balance still due | 1 day before {{hold_until}} | Last day tomorrow to complete your stall payment |
| B6 | Balance still due | The day after {{hold_until}} | Your 7-day stall hold has ended |
| B7 | Balance still due | 10 Jan 2027 and 14 Jan 2027 | Final reminder: all payments close on 15 January 2027 |
| B8 | Admin marks "Fully paid" | Right away | Payment complete — thank you! Your GST invoice is attached |
| B9 | Admin allots a stall number | Right away | Your stall number {{stall_number}} and exhibitor kit |
| B10 | Fully paid | 25 Jan 2027 | 5 days to go — exhibitor checklist |
| B11 | Fully paid | 29 Jan 2027, 5 PM | Tomorrow: stall possession at 9:00 AM |
| B12 | After the event | By 2 Feb 2027 (within 2 working days) | Your visitor lead data (Excel) — thank you for exhibiting |

**Rules:**
- B4–B7 stop automatically as soon as the admin marks the booking "Fully paid".
- B2 stops as soon as the token is received.

### B1 — Booking form received
```
Subject: We have received your stall booking form

Dear {{name}},

Thank you for your interest in the Smart Mega School Admission Expo & Kids Carnival 2027.
We have received your School Exhibitor Booking Form.

Booking ID: {{booking_id}}
School: {{school}}
Stall chosen: {{stall_type}} × {{stall_count}} — Total ₹{{total}} (incl. 18% GST)

Next step — hold your stall with a ₹5,000 token:
• UPI: 9634126260@idbi (QR attached)
• Bank transfer: Smart Vision Event and Promotions, IDBI Bank, Sanjay Place, Agra
  A/C 0080651100000709 | IFSC IBKL0000080
After paying, please WhatsApp the payment screenshot with your Booking ID to {{contact_phone}}.

Good to know:
• Your stall is held for 7 days once the token is received.
• Pay the balance within those 7 days, or pay the full amount now. All payments must be complete by 15 January 2027.
• Stall numbers are allotted on full payment, first come, first served. Paying in full gives you first choice of position.
• Bank transfer or UPI only, no cash. A GST invoice is provided. All payments are non-refundable.

Note: submitting this form does not hold a stall. Only 50 stalls are available.

{{contact_name}} | {{contact_phone}}
Smart Vision Event & Promotions
```

### B2 — Token reminder (no token after 2 days)
```
Subject: Hold your stall with a ₹5,000 token

Dear {{name}},

Thank you for sending your booking form (Booking ID {{booking_id}}). Your stall is not held yet.

Pay just ₹5,000 as a token, and your {{stall_type}} stall will be held for 7 days.
UPI: 9634126260@idbi | Bank: IDBI Bank, A/C 0080651100000709, IFSC IBKL0000080

Only 50 stalls are available, and Premium and Double stalls are limited.
Need help choosing? Call {{contact_name}} on {{contact_phone}}.

Team Smart Vision Event & Promotions
```

### B3 — Token received
```
Subject: Token received — your stall is held until {{hold_until}}

Dear {{name}},

Thank you! We have received your token payment of ₹5,000.

Booking ID: {{booking_id}}
Stall: {{stall_type}} × {{stall_count}}
Total: ₹{{total}} | Paid: ₹{{paid}} | Balance: ₹{{balance}}
Your stall is held until: {{hold_until}}

Please pay the balance of ₹{{balance}} by {{hold_until}}:
• UPI: 9634126260@idbi
• Bank: Smart Vision Event and Promotions, IDBI Bank, Sanjay Place, Agra — A/C 0080651100000709, IFSC IBKL0000080
After paying, WhatsApp the screenshot with your Booking ID to {{contact_phone}}.

Your stall number is allotted once full payment is received (first come, first served).

{{contact_name}} | {{contact_phone}}
Smart Vision Event & Promotions
```

### B4 — Balance reminder
```
Subject: Reminder: balance ₹{{balance}} due by {{hold_until}}

Dear {{name}},

A friendly reminder: the balance for your stall booking is still due.

Booking ID: {{booking_id}} | Balance: ₹{{balance}} | Due by: {{hold_until}}

UPI: 9634126260@idbi | Bank: IDBI Bank, A/C 0080651100000709, IFSC IBKL0000080

Paying early helps you get a better stall position, because stall numbers go first come, first served on full payment.
Already paid? Please WhatsApp the screenshot to {{contact_phone}} so we can update your booking.

Team Smart Vision Event & Promotions
```

### B5 — Hold ends tomorrow
```
Subject: Last day tomorrow to complete your stall payment

Dear {{name}},

Your 7-day stall hold ends tomorrow, {{hold_until}}.
Balance due: ₹{{balance}} (Booking ID {{booking_id}})

UPI: 9634126260@idbi | Bank: IDBI Bank, A/C 0080651100000709, IFSC IBKL0000080

Need more time or have a question? Please call {{contact_name}} today on {{contact_phone}}.
Team Smart Vision Event & Promotions
```

### B6 — Hold has ended
```
Subject: Your 7-day stall hold has ended

Dear {{name}},

The 7-day hold on your stall (Booking ID {{booking_id}}) ended on {{hold_until}}, and we have not yet received the balance of ₹{{balance}}.

If you still want to exhibit, please call {{contact_name}} on {{contact_phone}} as soon as possible to check stall availability.

Team Smart Vision Event & Promotions
```

### B7 — Final deadline reminder (10 Jan and 14 Jan)
```
Subject: Final reminder: all payments close on 15 January 2027

Dear {{name}},

All stall payments for the Smart Mega School Admission Expo must be complete by 15 January 2027.

Booking ID: {{booking_id}} | Balance: ₹{{balance}}
UPI: 9634126260@idbi | Bank: IDBI Bank, A/C 0080651100000709, IFSC IBKL0000080

Please complete your payment and WhatsApp the screenshot to {{contact_phone}}.
Team Smart Vision Event & Promotions
```

### B8 — Fully paid
```
Subject: Payment complete — thank you! Your GST invoice is attached

Dear {{name}},

Thank you! We have received your full payment of ₹{{total}}.

Booking ID: {{booking_id}} | Stall: {{stall_type}} × {{stall_count}}
Your GST invoice is attached.

Your stall number will be shared shortly (first come, first served).
Welcome to the Smart Mega School Admission Expo & Kids Carnival 2027!

{{contact_name}} | {{contact_phone}}
Smart Vision Event & Promotions
```

### B9 — Stall number and exhibitor kit
```
Subject: Your stall number {{stall_number}} and exhibitor kit

Dear {{name}},

Your stall is confirmed!

School: {{school}}
Stall number: {{stall_number}} ({{stall_type}})
Floor plan: {{floor_plan_link}}

Your stall includes:
• Fascia name board with your school name
• 1 table, 4 chairs, 2 spotlights, 1 power socket, 1 dustbin
• 2 exhibitor passes
• Morning tea, lunch and evening tea with cookies for 2 staff, both days
• Listing in the event brochure, and a place in the School Passport trail
• Visitor lead data in Excel, emailed within 2 working days after the event

Please reply with:
1. The exact school name for your fascia board, in CAPITAL letters
2. The names and mobile numbers of the 2 staff members for the exhibitor passes

Extras (backdrop branding, TV, extra power, fabrication) are charged as per requirement — ask {{contact_name}} for a quote.

Team Smart Vision Event & Promotions
```

### B10 — 5 days before: exhibitor checklist
```
Subject: 5 days to go — exhibitor checklist

Dear {{name}},

The expo is 5 days away. Here is your checklist:

☐ Stall possession: Saturday 30 Jan 2027, 9:00 AM (opening ceremony 9:30 AM)
☐ Expo hours: 10 AM – 6 PM, both days
☐ Bring: brochures, admission forms, banners or standees for inside your stall, and a laptop or tablet for enquiries
☐ The inside of the stall is decorated by you; we provide the fascia name board
☐ Standees outside the stall area need permission
☐ 2 exhibitor passes per stall
☐ Keep the School Passport stamp at your stall — parents collect it

Stall number: {{stall_number}} | Venue: Holiday Inn Agra, MG Road
Questions? {{contact_phone}}
Team Smart Vision Event & Promotions
```

### B11 — Day before
```
Subject: Tomorrow: stall possession at 9:00 AM

Dear {{name}},

See you tomorrow!
• Stall possession: 9:00 AM | Opening ceremony: 9:30 AM | Expo: 10 AM – 6 PM
• Stall number: {{stall_number}}
• Venue: Holiday Inn Agra, MG Road (near Hari Parwat Crossing) — {{maps_link}}

On the day, call {{contact_name}} on {{contact_phone}}.
Team Smart Vision Event & Promotions
```

### B12 — After the event: lead data
```
Subject: Your visitor lead data (Excel) — thank you for exhibiting

Dear {{name}},

Thank you for exhibiting at the Smart Mega School Admission Expo & Kids Carnival 2027.

Attached is the visitor data in Excel (name, phone, area and child's class) for your follow-up.
Tip: call the parents within the next 3–4 days, while the visit is fresh in their minds.

We would love your feedback — just reply to this email.
Team Smart Vision Event & Promotions
```

---

## C. Sponsors

| # | Starts when | When it goes | Subject |
|---|---|---|---|
| C1 | Sponsor form submitted | Right away | Thank you for your interest in sponsoring the School Admission Expo |
| C2 | No reply yet | 3 days after C1 | Sponsorship options — Smart Mega School Admission Expo 2027 |
| C3 | Admin marks "Sponsor confirmed" | Right away | Welcome on board as a sponsor! |

### C1 — Enquiry received
```
Subject: Thank you for your interest in sponsoring the School Admission Expo

Dear {{name}},

Thank you for your sponsorship enquiry for the Smart Mega School Admission Expo & Kids Carnival 2027 ({{company}}).

📅 30–31 January 2027 | 📍 Holiday Inn Agra, MG Road
Audience: parents choosing schools for session 2027–28 (Play Group to Class 12) and the schools exhibiting there.

{{contact_name}} from our team will call you shortly to share the sponsorship options.
You can also reach us on {{contact_phone}}.

Team Smart Vision Event & Promotions
```

### C2 — Follow-up
```
Subject: Sponsorship options — Smart Mega School Admission Expo 2027

Dear {{name}},

Following up on your sponsorship enquiry. We would be happy to discuss a plan that suits {{company}}'s goals.

When is a good time for a 10-minute call? Just reply with a time, or call {{contact_name}} on {{contact_phone}}.

Team Smart Vision Event & Promotions
```

### C3 — Sponsor confirmed
```
Subject: Welcome on board as a sponsor!

Dear {{name}},

Thank you for partnering with the Smart Mega School Admission Expo & Kids Carnival 2027.
{{contact_name}} will share the next steps and the artwork deadlines with you.

Team Smart Vision Event & Promotions
```

Do not put sponsorship packages or prices in any email, because the brochure has none. The team shares them on the call.

---

## D. Emails to your own team (internal)

| When | To | Content |
|---|---|---|
| Every new visitor registration | Team email (daily summary at 8 PM is enough) | Count for the day, and the total so far |
| Every new booking form | {{contact_name}} instantly | School name, contact, stall type, phone, so they can call within 1 hour |
| Every new sponsor enquiry | {{contact_name}} instantly | Company, contact, category |
| A balance is still due when the hold ends (B6) | {{contact_name}} | "Call this school today": name, phone, balance |

---

## Rules for the email system (for the developer)

1. **Send from a proper domain email** (for example info@svepindia.com), not a personal Gmail. Set up SPF, DKIM and DMARC so the mails do not land in spam.
2. **Use a service** such as Brevo, Zoho ZeptoMail, Resend or Amazon SES. Keep API keys **only on the server**, never in front-end code.
3. **Payment status comes only from the admin panel.** An email like "Token received" or "Payment complete" goes **only** after a team member has checked the money in the bank or UPI statement and marked it in the admin panel. Never send it on a screenshot alone.
4. **Stop rules:** a reminder stops as soon as its condition is met (token paid, or fully paid).
5. Every email has the Smart Vision footer, the contact phone, and an "Unsubscribe" link for reminder emails.
6. **Test first:** send every email to your own address once before going live, and check it on a phone.
7. Visitor emails A1–A6 are sent only to people who gave an email address. The email field is optional on the visitor form. For people without email, use WhatsApp/SMS with the same text in short form.
