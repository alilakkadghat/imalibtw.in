---
title: "Gateway-Free UPI Checkout: Automated Event Payments Without Fees or KYC"
description: "How I spent two weeks tinkering with ways to bypass payment gateway fees and KYC for college events — and built a zero-cost, self-verifying UPI checkout using Google Sheets, Apps Script, Gmail, and paisa-level order IDs."
date: 2026-12-21
tag: "FULL-STACK"
author: "Aliasgar Lakkadghat"
mockupType: "upicheckout"
cover: "/projects/upi-checkout.png"
---

For the past couple of weeks, I had been trying to solve a problem every college committee runs into right before a fest or workshop: how do you accept automated UPI payments on your own event website without paying payment gateway fees or getting stuck in business KYC approvals?

At first, I tinkered with the usual workarounds. Traditional gateways like Razorpay and Cashfree require registered business entities, KYC turnaround times, and take a percentage cut on every ₹150 pass. On the other hand, dropping a static UPI QR code into a Google Form and asking 300 students to upload screenshots and type their 12-digit UTR numbers turns into a manual reconciliation nightmare for the committee. I even looked into Android SMS/notification forwarders, which felt fragile and dependent on keeping a phone permanently online.

Then it clicked: UPI already settles money instantly to any personal or committee VPA for free. The only missing piece a payment gateway actually provides is **automatic reconciliation** — knowing *which* payment belongs to *which* student. And you can build that entire verification layer for ₹0 using nothing but **Google Sheets, Google Apps Script, and Gmail**.

![Gateway-Free UPI Checkout Form](/projects/checkout-flow.gif)

---

## 1. The Core Trick: Paisa-Level Amounts as Order IDs

UPI natively supports amounts down to two decimal places (rupees and paise). Most people pay round numbers — ₹150, ₹200, ₹300 — so nobody minds if a ₹200 event pass asks them to pay **₹199.47** instead (always at or under the listed price, so no student ever overpays).

Instead of giving every attendee the same flat price, the backend assigns **each buyer a unique paisa-level amount** within a tight range for that pass. That exact decimal amount becomes the student's temporary order ID, embedded directly inside the one field a UPI transaction can never strip away: the amount itself.

```
Student A registers ──► Reserved ₹199.47 ──► Scans QR & pays ₹199.47
Student B registers ──► Reserved ₹199.83 ──► Scans QR & pays ₹199.83
                               │
                               ▼
              Bank / Wallet sends credit alert email
                               │
                               ▼
Apps Script parses exact paisa amount + 12-digit UTR
  ──► Matches today's Pending row
  ──► Marks Paid
  ──► Sends automated confirmation & pass link
```

To make sure you never run out of slots, amounts are managed with three simple rules:
1. **Daily Scoping**: Reservations are unique *per day* (`Asia/Kolkata`). ₹199.47 can safely be reused tomorrow for a different attendee.
2. **No Round Rupees**: Exact `.00` amounts (like ₹199.00) are skipped automatically so regular transfers never collide with checkout orders.
3. **45-Minute Slot Recycling**: If someone opens checkout and abandons it without paying, their reserved amount automatically expires after `STALE_MINUTES` (default 45 minutes) and is recycled back into the pool.

---

## 2. The Zero-Cost Architecture: Sheets, Apps Script & Gmail

Everything runs on free Google infrastructure — no VPS, no database hosting bills, and no webhook secrets to rotate.

A single Google Sheet acts as the database with three structured tabs:
- **`Registrations`**: Stores every checkout attempt (`Timestamp | Name | Email | Phone | Amount | Status | PaidAt | Payer | PayerVPA | UTR | InviteSentAt | Notes | Token`).
- **`Payments`**: An immutable ledger of every parsed bank credit alert (`Timestamp | Amount | Payer | PayerVPA | UTR | MatchedEmail | MessageId`), preventing any email from ever being processed twice.
- **`Review`**: A safety net (`Timestamp | Reason | Amount | Payer | UTR | Related | Status | Notes`). If a student pays the wrong amount, pays after their window expired, or an email fails verification, it lands here instead of being silently dropped.

Bound to the Sheet is a single **Google Apps Script (`Code.gs`)** that serves two roles:
1. **JSON HTTP API (`doPost`)**: Handles `register` (locks the sheet via `LockService`, reserves a unique paisa amount, returns a `upi://pay` URL + session token) and `status` (polled by the frontend every 10–15 seconds, also nudging a Gmail check at most once every 20 seconds via `CacheService`).
2. **1-Minute Background Trigger (`checkPayments`)**: Runs automatically every minute, searches Gmail for new credit alerts, verifies authenticity, matches the exact paise amount to today's `Pending` row, flips status to `Paid`, and emails the student their confirmation and pass link.

```js
// Core matching logic inside Code.gs — exact paisa match, scoped to today
function findPending_(regSh, paise, paidAt) {
  var last = regSh.getLastRow();
  if (last < 2) return null;
  var rows = regSh.getRange(2, 1, last - 1, REG.NOTES).getValues();
  var paidDay = dayKey_(paidAt);
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var at = r[REG.AT - 1];
    if (r[REG.STATUS - 1] !== 'Pending' || !(at instanceof Date)) continue;
    if (dayKey_(at) !== paidDay) continue;
    if (at.getTime() > paidAt.getTime() + 60000) continue; // payment can't precede registration
    if (toPaise_(r[REG.AMOUNT - 1]) !== paise) continue;   // exact paisa match required
    return { row: i + 2, name: r[REG.NAME - 1], email: r[REG.EMAIL - 1] };
  }
  return null;
}
```

---

## 3. Multi-Pass & Multi-Event Support (`SITES`)

College fests rarely sell just one ticket — you usually have multiple passes or events running simultaneously (a ₹200 Hackathon pass, a ₹150 Workshop pass, a ₹300 All-Access pass).

Instead of spinning up separate backends, a single `SITES` map in `Code.gs` powers all of them by assigning each pass its own non-overlapping paise range:

```js
var SITES = {
  hackathon: {
    minPaise: 19901, maxPaise: 19999,   // ₹199.01 – ₹199.99 (₹200 pass)
    senderName: 'College TechFest',
    title: 'Hackathon Pass',
    when: 'Saturday, 28 Dec 2026, 10:00 AM IST',
    link: 'https://events.example.com/hackathon-pass'
  },
  workshop: {
    minPaise: 14901, maxPaise: 14999,   // ₹149.01 – ₹149.99 (₹150 pass)
    senderName: 'College TechFest',
    title: 'AI Workshop Pass',
    when: 'Sunday, 29 Dec 2026, 2:00 PM IST',
    link: 'https://events.example.com/workshop-pass'
  },
  allAccess: {
    minPaise: 29901, maxPaise: 29999,   // ₹299.01 – ₹299.99 (₹300 pass)
    senderName: 'College TechFest',
    title: 'All-Access Fest Pass',
    when: '28–29 Dec 2026',
    link: 'https://events.example.com/all-access'
  }
};
```

On any frontend — React, Next.js, or vanilla HTML — integrating a pass takes just two `fetch()` calls. One neat trick for Apps Script web apps is sending the JSON payload with `Content-Type: text/plain;charset=utf-8` to avoid browser CORS preflight errors:

```js
async function upiApi(payload) {
  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Request failed');
  return json.data;
}

// 1. Reserve a unique paisa amount for the clicked pass
const order = await upiApi({
  action: 'register',
  site: product.siteKey, // e.g. 'hackathon' -> ₹199.47, 'workshop' -> ₹149.77
  name, email, phone,
  website: '',           // hidden honeypot field to block bots
});

// 2. Render order.upiUrl as a scannable QR code and poll every 10–15s
const status = await upiApi({
  action: 'status',
  site: product.siteKey,
  id: order.id,
  token: order.token,
});
```

Because `siteForPaise_()` derives the pass directly from the credited amount, the same student can even register for both the Hackathon (₹199.47) and the Workshop (₹149.77) on the same day without their orders colliding.

---

## 4. Works Across Banks & Wallets (HDFC, IndusInd, FamApp)

Any valid UPI VPA (`@okhdfcbank`, `@oksbi`, `@fam`, etc.) works in the QR code — the script never talks to Google Pay or PhonePe directly. The only requirement is that the receiving bank or wallet sends an instant credit alert email to your Gmail with the exact amount and 12-digit UTR.

- **HDFC Bank**: Works out of the box — `parseBankCredit_()` is already tuned to HDFC's `"Rs. X.XX has been successfully credited"` wording.
- **IndusInd / Other Banks**: Just send yourself a ₹1.23 test payment, update `CONFIG.BANK_SENDER` to the bank's `From:` address, and tweak the three regexes in `parseBankCredit_()`.
- **FamApp (`@fam`)**: Surprisingly, FamApp also sends instant credit emails from `no-reply@famapp.in` with the exact amount and 12-digit UTR. Two small details mattered while adapting it: filtering strictly on `"You have successfully received"` (so outgoing `"You have successfully paid"` debit emails are ignored) and supporting 1- or 2-decimal amounts because FamApp strips trailing zeros (e.g., `₹400.0` instead of `₹400.00`).

---

## 5. Security & Tamper Resistance

Whenever you build a custom payment flow, the first question is: how can someone try to break or bypass it? Here is how every common attack vector is handled:

- **Spoofed "Bank" Emails**: *What if someone emails my Gmail pretending to be my bank saying "₹199.47 credited"?*
  `looksAuthentic_()` inspects Gmail's `Authentication-Results` header and requires a valid DKIM or DMARC pass from the exact `CONFIG.BANK_SENDER` domain. Forged emails are rejected and logged to `Review`.
- **Opening DevTools to Change the Price**: *What if a user edits the frontend JS or QR code to pay ₹1?*
  The frontend never sends a price. The server picks the amount from `SITES` and records it in the Sheet.
- **Scanning a ₹199.47 QR and Manually Paying ₹10**: *What if a student edits the amount inside their UPI app before hitting Pay?*
  `findPending_()` enforces an exact paisa match (`1000 !== 19947`). Their registration stays `Pending`, no confirmation email is sent, and the ₹10 transfer lands in the `Review` tab for manual inspection/refund.
- **Replaying a UTR**: *What if the same bank reference is somehow processed twice?*
  Every 12-digit UTR is checked against the `Payments` ledger before matching — a single UTR can never confirm two orders.
- **Swapping `site` Keys in DevTools**: On a multi-pass site, the confirmation email is always safe because `siteForPaise_()` picks the email link strictly from the credited amount. On a React frontend that unlocks content client-side, you should also verify `Number(res.amount)` falls inside the expected pass range (or trigger a server-side webhook from `checkPayments()` to unlock access in your own database).

---

## 6. Honest Limitations & What Matters Beyond the Code

This is a pragmatic engineering workaround, not a licensed payment aggregator, and it's important to be upfront about its boundaries:

- **Transaction & Quota Limits**: Personal UPI accounts have daily transaction caps, and free Google Apps Script accounts have daily execution quotas — great for college fests, workshops, and side projects, not high-throughput e-commerce.
- **No Built-in Refunds or Chargebacks**: You still handle edge-case refunds manually from the `Review` tab.
- **Bank Email Format Drift**: If your bank changes its alert template wording, `parseBankCredit_()` needs a quick regex update (payments aren't lost; they queue up safely in `Review`).
- **Compliance**: For a registered commercial business operating at scale, a licensed RBI-regulated payment aggregator is still the right call.

Building this reminded me that you don't always need heavyweight infrastructure to ship a seamless user experience. By combining a tiny mathematical trick (encoding order IDs into paise) with tools we already have for free, a 300-student college event can go from chaotic screenshot verification to instant, automated checkouts — with zero gateway fees.
