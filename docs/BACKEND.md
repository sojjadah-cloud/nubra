# Owner notes: what still needs a server

None of this exists yet. Until it does, request buttons prepare a message that the visitor sends to NUBRA on Instagram, and the team arranges booking, payment, and verification by hand.

| Capability | Needs | Interface waiting for it |
|---|---|---|
| Accounts and roles | Auth provider, users table, server-enforced roles | `components/workspace.tsx` gate |
| Verification | Private document storage, human review queue, audit log | `/studio/verification` |
| Publishing | Courses and sessions API, moderation | `/studio/courses/new`, `/studio/sessions` |
| Booking and seats | Transactional seat inventory, reminders | `/live`, expert profiles |
| Held payments and payouts | Licensed payment provider that supports holding funds in Oman, ledger, refunds, invoices | `/studio/finance`, `/studio/payments`, `/studio/invoices` |
| Messaging | Real-time service that blocks contact details | After booking |
| Video | Hosting with access control | `/recorded`, course lessons |
| Organisation requests | Requests, proposals, and contracts API | `/organisations`, `/studio/offers` |
| Contact form delivery | Email or ticketing service | `/contact` |

## Decisions for NUBRA

1. The commission. The site says experts receive the "net" amount but never states the fee.
2. Who approves catalogue courses, if "approved" is to return.
3. Whether holding customer funds needs a licence in Oman. Take legal advice before taking payments.
