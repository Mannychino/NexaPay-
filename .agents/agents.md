# Nexapay POS — Phase 1 engineering handoff

**Document status:** Implementation brief, not a completion report  
**Prepared:** 2026-12-09  
**Project:** Nervos Fiber Network Product Hackathon  
**Owner:** Victor (business and product decisions)  
**Engineering:** Codex / coding agents  
**Environment:** CKB public testnet only

## 1. Instructions to the coding agent

Read this file completely before changing code. Treat it as the Phase 1 project context and acceptance contract. Inspect the current repository, existing instructions, Git status, dependencies, environment and local Fiber installation before scaffolding anything. Preserve existing work. If there is no application repository, initialize a separate `nexapay-pos` repository; do not modify the upstream Fiber checkout to build the application.

Implement in small, testable vertical slices. Do not merely produce another plan. Start with the infrastructure smoke test and repository inspection, then follow the execution gates in section 12. Every implemented feature must have tests. Run checks after each slice and make descriptive local Git commits for completed changes each working day; do not push, force-push, or publish secrets without the owner's authorization. Update `PROGRESS.md` with actual commands, results, decisions, blockers and the next action. Never represent mocked payments as live payments or unexecuted tests as passing.

For Fiber and CKB protocol behavior, the official Nervos repositories are the source of truth. Verify API names, schemas, units and error semantics against the exact installed Fiber revision. Use current stable, mutually compatible application dependencies after checking official documentation; pin resolved versions in the lockfile. Do not upgrade the existing Fiber node/database merely to use a newer version. Record any proposed protocol upgrade separately and obtain approval before migration.

Do not request or read private keys unnecessarily. Do not include keys, wallet passwords, payment preimages, environment files, raw Fiber stores or backups in Git, logs, fixtures, screenshots or AI prompts. Earlier terminal transcripts may have exposed disposable test credentials; never reuse them. No mainnet transactions, public RPC exposure, production custody, or real identity-document collection in this phase.

## 2. Business context and scope

Nexapay POS enables merchants to accept cryptocurrency and stablecoin payments, track sales and eventually receive payouts without operating blockchain infrastructure. Merchant discovery identified six qualitative pain points: inability to accept crypto/stablecoins, fragmented payment management across chains, node setup complexity, node outages/liquidity shortages, regulatory uncertainty and crypto-denominated product pricing/sales tracking. The number of interviews, demand frequency and willingness to pay are not quantified; do not invent these metrics.

### Confirmed product decisions

- Merchant point of sale is the core product, not an exchange, bridge or general-purpose wallet.
- Centralized custodial architecture: Nexapay operates shared Fiber receiving infrastructure and accounts for funds owed to each merchant.
- Merchants authenticate to the Nexapay application, not directly to unrestricted Fiber RPC. They generate payment requests and monitor verified payments and balances.
- Customers use a Fiber-compatible wallet or test payer node to pay invoices. An ordinary on-chain wallet cannot necessarily pay a Fiber invoice.
- Fiber handles invoices, routing and off-chain payment settlement; Nexapay renders the invoice as a QR code and owns merchant accounting, orders and receipts.
- Preserve the approved dashboard/terminal design direction in section 11.
- Merchant payouts are part of the product vision, but actual payout execution belongs to the next phase.

### Proposed Phase 1 engineering defaults (not final business decisions)

| Item | Default for this phase |
| --- | --- |
| Architecture | Modular monolith: one backend, persistent worker, relational database, responsive web UI |
| Initial assets | CKB first; testnet RUSD second after a real UDT payment succeeds |
| Database | PostgreSQL recommended; use transactional guarantees regardless of final stack |
| Language/framework | Not selected by owner. Inspect existing code; if greenfield, propose a compatible stack and record rationale. TypeScript full stack is a pragmatic time-boxed default, not a requirement. Go or Rust backend remains possible. Avoid unnecessary polyglot services. |
| Fees | Zero for Phase 1 by default; configurable fee policy, snapshotted per order; no production rate agreed |
| Invoice TTL | 900 seconds proposed, configurable |
| Verification | Synthetic KYB workflow and controlled demo approval |
| Liquidity | Manually provisioned channels, health checks and asset-specific estimates |
| Deployment | Local WSL2 test environment first; private server RPC; no serverless hosting for the stateful Fiber node |

Do not add multi-chain adapters beyond a small provider abstraction, automated currency conversion, a public LP marketplace, actual payouts, fiat ramps, automatic node failover, full inventory management or live KYB integration to Phase 1. Document them as later work. A product catalogue is part of the wider product direction but is not required for this amount-based POS slice.

Cross-country NGN/KES stablecoin conversion is a future business proposal. Same-asset Fiber routing is not FX; independent asset inventory, quoting, conversion and settlement are required. Multi-hop and MPP may improve route availability but cannot make an offline recipient available or create missing liquidity. Custody, legal authorization, KYB/AML and approved assets need separate production review; demo KYB is not regulatory compliance.

## 3. Definition of done

A test merchant registers, receives demo approval, enters an exact amount, generates a real Fiber invoice/QR, receives a real testnet payment from a separate payer node, and sees a verified receipt and correctly credited asset-specific balance. A backend restart or duplicated reconciliation event must not lose or duplicate that credit. Capture the funding transaction hash, channel ID/outpoint, payment hash, payer status, receiver invoice status, ledger entry ID, and before/after channel balances as sanitized evidence. Demonstrate CKB first and RUSD if its verified liquidity/setup is available; RUSD remains a Phase 1 target, not a feature to mark done with a mock. If blocked, report exactly why and keep the asset disabled rather than simulate success.

## 4. Existing environment and infrastructure gate

The following were last observed in the user's local WSL Ubuntu environment on December 2; recheck them, do not assume the nodes remain online.

| Property | Node 1 (test payer) | Node 2 (Nexapay receiver) |
| --- | --- | --- |
| RPC | `http://127.0.0.1:8227` | `http://127.0.0.1:8237` |
| P2P port | 8228 | 8238 |
| Base directory | `~/.fiber` | `~/.fiber-node2` |
| Node pubkey | `021a46000e9e3811c49ede74919af979128111ce46b746235b909077b65abc6d64` | `03869856e38253c6a9e483af958b6afb329acb6d4604ee2065345fd4bc4bc0f096` |
| Funding lock args | `0xd35429c1472171cd33978d0ed52f225bf84b47a1` | `0xc91979dec961fcab97728eda35f9c6f5c7e39d02` |
| Last channel local balance | 400 CKB | 0 CKB |
| Last state | AwaitingTxSignatures | AwaitingChannelReady |

- Binary: `~/.fiber/fnn`; both nodes reported v0.10.1, commit `d9b6bbd` (full revision `d9b6bbd74faf5b168244e3ddea5b6762a04e0a71`). Source checkout: `~/fiber`. CKB CLI: `~/.cargo/bin/ckb-cli`.
- Network: testnet; chain hash `0x10639e0895502b5688a6be8cf69460d76541bfa4821629d86d62ba0aae3f9606`; CKB RPC `https://testnet.ckbapp.dev/`.
- Existing successful L1 funding transfer (Node 2 to Node 1, 1,000 CKB): `0x27406596eb6c77a1e03021bdd49d50621fe149c6d78601d6dbc894e3040f4c67`.
- Existing channel ID: `0x197ee0a921f40f4b40d2343ff313c4d88144f06a305a5b1afee8007e612f3c22`.
- Funding transaction: `0x6432b30f9beefbd2828775c6bba32781a4cf681aa2de1ae76734b533cd2870d4`, output index 0. Confirmation and final channel readiness were not verified.
- Earlier failed channel was closed with `FUNDING_ABORTED` due to insufficient capacity. Do not reopen blindly. Inspect pending and existing channels and funding status first.
- No confirmed off-chain payment or RUSD channel yet. The observed 400/0 CKB balances replace earlier speculative 401/1 estimates.

### Initial read-only diagnostics

```bash
~/.fiber/fnn --version
ss -lntp | grep -E '8227|8228|8237|8238'
for port in 8227 8237; do
  echo "Node $port"
  curl -fsS --max-time 10 "http://127.0.0.1:$port" \
    -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":1,"method":"node_info","params":[]}' | jq
  curl -fsS --max-time 10 "http://127.0.0.1:$port" \
    -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":2,"method":"list_channels","params":[{}]}' | jq
done
```

Check each JSON-RPC response for `error` even on HTTP 200. Check the funding transaction through CKB RPC `get_transaction`. Require both sides to report `ChannelReady` before payment. If stopped, restart the existing identities using their original directories and operator-supplied secret configuration; never create a replacement identity over old channel state. Do not restore stale state or run two copies of an identity concurrently. Obtain operator approval before new channel funding or other financially mutating infrastructure operations. Document commands requiring user interaction.

### Asset registry

CKB has 8 decimals (shannons). No UDT type script for native CKB. The observed RUSD testnet configuration was:

```json
{
  "code_hash": "0x1142755a044bf2ee358cba9f2da187ce928c91cd4dc8692ded0337efa677d21a",
  "hash_type": "type",
  "args": "0x878fcc6f1f08d48e87bb1c3b3d5083f23f8a39c5d5c764f253b55b998526439b"
}
```

Check this against live `node_info` and official token metadata/configuration. Verify RUSD decimals from authoritative asset information before accepting amounts. Do not infer precision from CKB or the auto-accept amount. Require a matching UDT-funded channel, CKB settlement capacity and enough directional RUSD liquidity. Use only allowlisted network/asset/type-script combinations. No assumption that testnet RUSD has real-dollar value or redemption rights.

## 5. Architecture and module responsibilities

```mermaid
flowchart TD
    M[Merchant browser] --> API[Nexapay authenticated API]
    API --> MS[Merchant service]
    API --> OS[Order service]
    OS --> PS[Payment service]
    PS --> FA[Fiber adapter]
    FA --> F[Nexapay receiving Fiber node]
    C[Customer wallet or test payer] --> F
    F --> CK[CKB testnet funding and settlement]
    W[Persistent reconciliation worker] --> FA
    W --> L[Double-entry ledger]
    MS --> DB[(Application database)]
    OS --> DB
    PS --> DB
    L --> DB
    W --> DB
    H[Node and liquidity monitor] --> FA
    H --> PS
    API --> DB
```

| Module | Input | Process | Output |
| --- | --- | --- | --- |
| Merchant | Registration, auth, demo KYB | Validate, authorize, create account and ledger accounts atomically | Merchant ID, permissions |
| Order | Merchant ID from session, asset, decimal string amount, description, idempotency key | Validate, convert exact units, snapshot terms, persist | Order ID and immutable payment terms |
| Payment | Existing authorized order | Check health, persist invoice intent, call adapter, validate and persist invoice | Encoded invoice, payment hash, expiry |
| Fiber adapter | Typed RPC operation | Transport, deadlines, schema validation, error classification | Normalized result/error |
| Ledger | Independently verified Paid invoice | Post balanced entries and order status in one database transaction | Journal ID, credited amount |
| Monitoring/worker | Persisted pending work and node state | Poll, retry safely, reconcile, alert | Reliable status, operational signals |

Keep domain logic independent of HTTP handlers and raw Fiber responses. Define a narrow payment provider contract (create invoice, retrieve invoice, cancel eligible invoice, node health/channel snapshot). Do not create speculative implementations for other chains. The Fiber process owns its protocol store; never write directly into it. The application database owns merchant liabilities and order/accounting history; it does not replace Fiber's channel state or CKB assets.

## 6. Phase 1 execution: inputs, processes and outputs

### 6.1 Merchant onboarding and authorization

Input: business name, email, country, business category, authentication information, optional payout address. Demo KYB uses synthetic information only. Use established authentication tooling, secure sessions and password hashing if passwords are used. Never store plaintext credentials. Merchant identity derives from authenticated session, not a client-supplied merchant ID.

Process: validate fields; enforce unique account identity; create merchant, membership/operator and ledger accounts in a transaction; set verification to pending; permit demo approval only through a restricted operator action. Record approval audit event. Restrict payment operations for pending/suspended merchants. Every read/write must enforce tenant ownership. Payout destination is optional and non-operational in Phase 1.

Output: account, merchant ID, verification status, allowed operations, zero balances per enabled asset. Duplicate registration returns conflict; invalid data returns field errors; DB failure leaves no partial account. Avoid disclosing account existence where inappropriate.

### 6.2 Order creation

Input: supported asset ID, exact decimal amount as a string, optional description, idempotency key. Authenticated merchant supplies no authoritative fee or ownership values.

Process: validate merchant/permission, asset/network, amount bounds, precision and description length. Reject zero, negative, excess precision, NaN, exponent notation or out-of-range values. Convert to integer base units without floating point; check provider u128 bounds. Persist order and immutable pricing/fee terms. Scope idempotency key to merchant and operation; same key + same canonical payload returns original response, different payload returns conflict. Snapshot fee rate and rounding rule even if zero.

Output: order ID, amount/asset, initial `CREATED` state. Order terms cannot change after invoice issuance; changes require a new order or controlled replacement flow.

### 6.3 Invoice creation and rendering

Input: persisted order ID. Check receiver identity/network, node health, eligible channel direction and estimated inbound liquidity. Reject new invoice issuance when node is offline or receiving capacity is clearly insufficient; never promise route availability. Existing invoices remain reconcilable regardless of current health.

Process: reserve a durable invoice intent before calling Fiber. Generate a cryptographically secure random 32-byte preimage server-side, choose explicit verified hash algorithm (SHA-256 recommended) and derive expected hash. Store hash and encrypted preimage with the intent before RPC; keep preimage inaccessible to merchant/client. Use ordinary invoice creation with `payment_preimage`, NOT `payment_hash` (the latter creates a hold invoice). Confirm behavior on installed version and test known hash derivation. If encryption persistence cannot be implemented safely, stop and document a blocker rather than create untracked invoices.

RPC sketch (verify exact types and casing at pinned revision):

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "new_invoice",
  "params": [{
    "amount": "0x3b9aca00",
    "currency": "Fibt",
    "description": "Nexapay order ORD-0001",
    "expiry": "0x384",
    "hash_algorithm": "sha256",
    "payment_preimage": "<server-generated 32-byte hex value>"
  }]
}
```

Example above requests 10 CKB for 900 seconds. For RUSD include verified `udt_type_script` and encode amount using its own precision. Do not send secrets to the browser. The response provides `invoice_address` and structured `invoice`; extract hash from the verified schema (observed `invoice.data.payment_hash`). Validate amount, currency, hash, payee identity and asset before storing. Render a real QR code from the encoded invoice string using a maintained QR library; provide copy invoice and countdown. Never use decorative pseudo-QR patterns in the application.

Ambiguous create failure: keep intent in `INVOICE_CREATING`/unknown, query `get_invoice` by expected hash, verify and adopt the existing invoice if found. If confirmed absent, retry with the same preimage/hash under exclusive intent ownership; if duplicate returned, retrieve and validate the original. Never issue a fresh random invoice just because a request timed out. Do not display QR before its invoice/order mapping is durable. Expiry on UI is informational; Fiber is authoritative. Remove encrypted preimage from application storage after issuance/recovery no longer requires it, subject to the verified retry design.

### 6.4 Customer payment and independent verification

The customer uses a compatible wallet. For testing, use Node 1 to call `send_payment` with the real invoice. Never expose the payer RPC as a merchant-facing endpoint. A payer `Success` response alone is not the merchant's accounting proof.

The worker queries Node 2 `get_invoice` using the persisted payment hash. Confirm node identity/network and immutable order details (hash, amount in exact units, currency and exact type script). Compare normalized values, not string representations of hex. Accept only `Paid` as settlement evidence. Treat unknown/unavailable response as unresolved, not unpaid/failed. Do not credit based on a screenshot, QR generation, `Received`, or frontend callback.

| Fiber status | Nexapay handling |
| --- | --- |
| Open | AWAITING_PAYMENT |
| Received | PROCESSING; not credited |
| Paid | Verify then post ledger atomically; display PAID after commit |
| Expired | Confirm authoritative status; mark invoice expired |
| Cancelled | Confirm authoritative status; mark invoice cancelled |
| Unknown / RPC error | Preserve prior durable state, mark verification delayed, retry |

Allow direct Open-to-Paid transition. Keep observed provider state distinct from application posting state. A paid invoice discovered late must be accounted for even if UI previously showed expired; flag exceptional order fulfillment for review. Do not replace an invoice while the old one can settle or its state is unknown. If an order unexpectedly receives multiple valid settled payments, account for all actual receipts exactly once, flag excess payment in a controlled suspense/refund-review workflow and do not fulfill the order twice. No automatic refunds in this phase.

### 6.5 Ledger posting and merchant receipt

Use a double-entry ledger. For zero-fee receipt of 100 RUSD: debit Fiber assets 100, credit merchant liability 100. Example with an illustrative 0.5% fee: debit Fiber assets 100, credit merchant liability 99.50 and fee revenue 0.50. All journal lines in one entry use the same asset and exact base units. Fee rounding must be explicit and deterministic (proposed floor to integer base unit). Do not charge the example fee by default.

In a single DB transaction: lock or conditionally update the invoice/order; create journal header with unique settlement reference; insert balanced lines; update cached balance only if used, atomically; mark payment posted and order paid; commit. Publish success notification after commit, not before. A retry of an already-posted payment returns existing journal ID; an inconsistent duplicate is an alert. If the DB fails, leave invoice unresolved for reconciliation. Never decrement or overwrite posted financial history; use reversal entries in future correction workflows.

Ledger invariants: sum debit = sum credit per journal and asset; amount units are nonnegative integers; positive journal lines; merchant liabilities are isolated; one genuine provider payment creates one receipt posting; order fulfillment occurs once; fee + merchant credit = received amount. Reconcile liabilities against controlled asset balances separately by asset, including any other asset movements. Merchant balance is an amount owed by Nexapay, not necessarily instantly withdrawable treasury liquidity. Avoid labeling the balance as available for payout until Phase 2 checks exist.

Receipt output: order ID, merchant/business name, asset, gross amount, fee, net amount, payment hash, verified settlement timestamp (distinguish provider timestamp from observed time), journal reference and status. Never invent a CKB transaction hash for an off-chain payment.

## 7. Database contract and persistence

Proposed entities (adapt naming to existing framework):

| Table | Core fields / constraints |
| --- | --- |
| merchants | id, business details, verification status, account status, created_at |
| users / memberships | identity, merchant_id, role; unique identity and tenant membership |
| assets | id, network, symbol, decimals, normalized type script, enabled; unique canonical asset identity |
| orders | id, merchant_id, asset_id, amount_units, fee policy snapshot, status, description, timestamps |
| idempotency_keys | merchant_id, operation, key, payload_hash, resource_id; composite unique |
| invoices | id, order_id, provider/node/network, expected_hash, encrypted pending preimage, encoded invoice, provider status, posting state, expires_at; unique provider/network/payment hash; at most one unresolved payable invoice per order |
| ledger_accounts | id, account kind, asset_id, merchant_id where applicable; unique account identity |
| journal_entries | id, source reference, order/invoice link, asset_id, timestamps; unique settlement source |
| journal_lines | entry_id, account_id, side, exact amount_units; enforce asset alignment and balanced posting |
| reconciliation_jobs | invoice_id, next_attempt_at, attempts, lease, last_error, status; durable scheduling |
| audit_logs | actor, tenant, action, target, correlation id, timestamp; no secrets |

Use exact integer storage with sufficient range, e.g. PostgreSQL `NUMERIC(39,0)` with explicit u128 bounds for amounts, and exact/arbitrary-precision arithmetic in application code. If ledger aggregates may exceed single-payment u128, use a sufficiently wide exact aggregate representation and explicit limits. JSON-facing amounts are decimal strings, not JS numbers. Use FK/unique/check constraints, transactions and locking or compare-and-set for concurrency. Balance invariants span multiple rows; enforce with a controlled posting transaction plus appropriate DB validation, not a single-row CHECK claiming to validate the entire journal. Treat ledger rows as immutable; reconcile any materialized balances with journal totals. Include migrations and seed data (synthetic merchants only).

## 8. Error contract, recovery and security

Use structured application errors, e.g. `{ error: { code, message, retryable, requestId } }`. Proposed application codes are not native Fiber error codes. Do not leak RPC internals or secrets to users.

| Failure | API / internal result | Required recovery |
| --- | --- | --- |
| Invalid amount or missing field | 400 VALIDATION_ERROR | Explain field; no financial writes |
| Unsupported asset | 422 UNSUPPORTED_ASSET | Disable option; no silent substitution |
| Invalid session | 401 UNAUTHENTICATED | Require login |
| Restricted merchant | 403 MERCHANT_RESTRICTED | Verification/operator review |
| Other tenant's resource | 404 NOT_FOUND or consistent 403 | No data disclosure |
| Same idempotency key, different payload | 409 IDEMPOTENCY_CONFLICT | Require new intentional request |
| Node unavailable / wrong network or identity | 503 NODE_UNAVAILABLE / PROVIDER_MISMATCH | Suspend new invoices; alert operator |
| Known insufficient receiving capacity | 503 INSUFFICIENT_LIQUIDITY | Restrict affected asset/amount; provision capacity |
| RPC timeout during invoice creation | 202 creation pending | Reconcile same expected hash; no fresh invoice |
| RPC timeout during verification | verification delayed | Keep existing state and retry reads |
| Malformed RPC or unexpected status | INVALID_PROVIDER_RESPONSE | Reject as evidence; alert and retry safely |
| Payment Paid, DB unavailable | posting pending | Recover via persistent reconciliation |
| Duplicate settlement events | return existing journal | No second credit |
| Mismatched invoice details | RECONCILIATION_REQUIRED | Quarantine; investigate; no automatic fulfillment |
| Expiry/cancellation race | pending until authoritative result | Continue checking until conclusive |

Use bounded RPC timeouts, exponential backoff with jitter and a persistent retry schedule; retry transient reads, not arbitrary mutations. Use worker leases/row locking to prevent duplicate active work. Reconciliation must recover jobs on restart, scan unresolved invoices as a backstop and surface overdue items to operators; do not drop a potentially paid invoice after an arbitrary retry count. Use request correlation IDs, sanitized logs and metrics (RPC latency/errors, pending invoice age, settlement-to-credit latency, duplicates prevented, liquidity estimates). Frontend polls application status (or use SSE as an optional enhancement); reconnect/refresh reloads persisted state. Polling failure displays verification delayed, not failed payment.

Keep RPC loopback/private, use version-supported authentication if remote access is required, configure least privilege, TLS and network isolation for any remote deployment. Enforce auth/tenant checks, input validation, rate limits and origin/CSRF controls where relevant. Protect node keys and application secrets separately; maintain persistent disk and safe backup policy. A backup is not guaranteed safe failover for live channels; do not restore stale channel state. Independent watchtower and full failover are future operational work. Never add production financial access via the browser or public health endpoint.

## 9. Infrastructure and reconciliation monitoring

Read `node_info` and `list_channels`, validate expected network/identity and filter eligible, ready, enabled channels for exact asset and direction. Estimate inbound capacity from remote balances and pending transfers using the pinned version's semantics; verify whether pending amounts are already reflected before subtracting. Clamp estimates to nonnegative values, report freshness and avoid counting closed/pending channels. The sum is only an estimate; route availability, per-TLC constraints, concurrent invoices and sender liquidity can reduce actual capacity. Use a conservative invoice admission budget if needed, with durable reservation/expiry rules; a reservation in Nexapay does not reserve actual Fiber liquidity.

States: HEALTHY, DEGRADED, OFFLINE, RECOVERING, RECONCILIATION_REQUIRED. During outage, suspend new affected invoices but keep history accessible with last-verified status. After restart, reconcile before resuming normal acceptance. Never treat an outage as financial loss or automatically retry financial mutations.

## 10. Application API (proposed)

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /api/v1/auth/register | Merchant registration |
| POST | /api/v1/auth/login | Authentication (or equivalent provider flow) |
| GET | /api/v1/merchant/me | Own merchant and permissions |
| POST | /api/v1/admin/merchants/:id/demo-approve | Restricted synthetic KYB approval |
| GET | /api/v1/assets | Supported asset metadata |
| POST | /api/v1/orders | Idempotent order creation |
| POST | /api/v1/orders/:id/invoice | Idempotent invoice issuance |
| GET | /api/v1/orders/:id | Own order and verified payment status |
| GET | /api/v1/payments | Paginated merchant payment history |
| GET | /api/v1/balances | Exact asset-specific merchant liability balances |
| GET | /api/v1/health | Minimal application liveness/readiness |
| GET | /api/v1/admin/infrastructure | Restricted node/liquidity/reconciliation details |

Expose no generic RPC proxy and no unrestricted node-management route. Never return preimages, secrets, raw internal provider errors or other merchants' data. Payout endpoint is deferred.

## 11. Approved design direction — preserve in implementation

Brand: `nexapay.` / Nexapay POS. Build a responsive merchant-first fintech interface, not a blockchain explorer. The owner explicitly liked the previously generated dashboard and keypad POS. Recreate their design from the following specification (no actual screenshots or image assets accompany this handoff).

| Token | Value / usage |
| --- | --- |
| Primary | `#102d25` dark forest green; brand, balance card, primary surfaces |
| Accent | `#c5f382` lime; prominent payment/payout action on dark surface |
| Canvas | `#f4f6f8` light off-white |
| Cards | `#ffffff`, rounded corners, generous padding |
| Muted text | `#68776f` |
| Secondary surface | `#edf3ef` |
| Success | `#15803d` |
| Pending | `#b7791f` |

Dashboard: wordmark, merchant identity, balance card with asset denomination, request payment action, payout action clearly disabled/marked Phase 2, today's sales, successful payment count, seven-day sales overview with real data or empty state, recent payments, and responsive navigation (Home, Terminal, Payments, Settings; Payouts can be a disabled future destination). Do not total unlike assets without an explicit verified conversion rate; no invented USD equivalence. Use readable typography, accessible contrast, labeled controls, keyboard focus, mobile touch targets, loading/empty/error states.

POS: asset selector, exact decimal amount, numeric keypad including decimal and backspace, optional description, create payment request button. Prevent repeated submission; maintain idempotency across retries. QR screen displays real QR, exact amount, copyable invoice, expiry, order reference and awaiting/processing/verification delayed states. Receipt screen displays verified amount, gross/fee/net, order and payment hash, and New payment. Success appears only after backend ledger commit. Merchant can refresh and recover pending order. Future catalogue view: product cards, asset-denominated prices, quantities and order totals; not required now. All mock data must be clearly labeled and isolated from live testnet records.

## 12. Execution gates and commit plan

Previous proposed window was Dec 9–11, 2026. Treat it as a target, not a guarantee; prioritize gates over dates. Do not skip financial correctness for UI polish.

| Gate | Build / execute | Exit evidence | Suggested commit |
| --- | --- | --- | --- |
| 0 | Inspect repo/environment; verify channel and real CKB transfer; investigate RUSD prerequisites | Sanitized RPC evidence and actual payment hash, or precise blocker | `chore: document fiber test environment and smoke test` |
| 1 | Initialize/extend app, DB migrations, auth, merchant isolation, asset registry | Passing migration and auth tests | `feat: add merchant and financial database foundation` |
| 2 | Implement typed Fiber adapter and durable order/invoice intents | Tested real invoice + timeout recovery | `feat: implement idempotent fiber invoice creation` |
| 3 | Implement worker, payment verification, ledger and receipt API | Real payment credited exactly once | `feat: reconcile fiber payments with atomic ledger posting` |
| 4 | Build approved dashboard and POS UI | Live QR-to-payment-to-receipt demo | `feat: build nexapay merchant payment terminal` |
| 5 | Run failure/restart/concurrency tests; RUSD real transfer if available | Passing tests and evidence; explicitly documented limitations | `test: verify payment recovery and merchant isolation` |

Keep `README.md` (setup, demo, dependencies), `ARCHITECTURE.md` (decisions and diagrams), `PROGRESS.md` (daily work, commits, tests, blockers), `SECURITY.md` (threats, custody, secrets) and `docs/test-evidence/` (sanitized proof). This AGENTS.md can serve as the initial requirements document; avoid duplicating inconsistent requirements. Provide `.env.example` with placeholders only, documented migration/seed/test commands, and local database startup procedure. Never store node data in the application repository.

## 13. Required tests and acceptance criteria

Write unit tests for every domain rule, DB integration tests for transactional/concurrent invariants, contract tests using pinned Fiber response shapes, and a separate real-testnet integration suite. Mutating live tests require explicit testnet opt-in, funded test accounts and bounded amounts; ordinary unit tests must not spend assets. Test evidence should distinguish mock, local DB integration and real node integration.

| Test | Acceptance criterion |
| --- | --- |
| Merchant registration + duplicate | One merchant; no partial ledger accounts on rollback |
| Verification permissions | Unapproved/suspended merchant cannot issue invoice; restricted demo approval works |
| Tenant isolation | Merchant A cannot read or change B's orders, invoices, history or balances |
| Amount validation | Zero, negative, overflow, unsupported decimals and unsupported assets rejected |
| Exact conversion | 10 CKB becomes 1,000,000,000 shannons; large values preserved exactly |
| Idempotent order | Concurrent/repeated same request returns same resource; payload conflict rejected |
| Invoice creation success | Persist matching hash, amount, asset, payee and actual encoded invoice |
| Ambiguous RPC creation timeout | Recover same invoice/hash; no extra payable invoice |
| Duplicate invoice response | Fetch and verify existing invoice rather than creating a fresh one |
| Provider states | Open/Received never credit; Paid can directly follow Open; expiry/cancel verified |
| Provider mismatch | Wrong asset/amount/network/hash or malformed response never auto-fulfills |
| Ledger arithmetic | Balanced entry, correct merchant net and fee, exact integer precision |
| Concurrent settlement | Multiple workers handling same hash create one journal and one credit |
| Atomic failure | Inject failure between journal lines/order update; transaction rolls back |
| Crash after payment | Paid invoice remains recoverable after backend restart and is posted once |
| Crash after commit | Retried worker returns original posting, no duplicate credit |
| Late/extra settlement | Preserve actual receipt in ledger; flag fulfillment/refund review; no double fulfillment |
| Node unavailable | New invoices blocked; existing orders recover; status remains unconfirmed |
| Insufficient liquidity | Known shortage prevents new affected requests; no false guarantee when sufficient |
| Real CKB payment | Payer succeeds, receiver Paid, ledger matches exact amount and channel evidence |
| Real RUSD payment | Verified UDT identity/precision, suitable channel and actual payment; blocked asset disabled if unavailable |
| QR and refresh | QR decodes to actual invoice; reload preserves order and status |
| Receipt and dashboard | No success until ledger commit; actual balances/history; no fake L1 hash |
| Security checks | Secrets absent from client bundles, API, logs and Git; privileged routes restricted |

## 14. Official sources and API verification checklist

Primary source of truth is the installed revision, not snippets from unrelated SDKs or older peer_id APIs.

- Fiber repository: https://github.com/nervosnetwork/fiber
- Pinned RPC specification: https://github.com/nervosnetwork/fiber/blob/d9b6bbd74faf5b168244e3ddea5b6762a04e0a71/crates/fiber-lib/src/rpc/README.md
- Pinned invoice implementation: https://github.com/nervosnetwork/fiber/blob/d9b6bbd74faf5b168244e3ddea5b6762a04e0a71/crates/fiber-lib/src/rpc/invoice.rs
- Node setup and payment examples: https://github.com/nervosnetwork/fiber/blob/d9b6bbd74faf5b168244e3ddea5b6762a04e0a71/docs/public-nodes.md
- Official CKB source and RPC: https://github.com/nervosnetwork/ckb
- CKB CLI: https://github.com/nervosnetwork/ckb-cli
- Fiber documentation: https://www.fiber.world/docs

The pinned RPC specification and invoice source were checked while preparing this handoff. They support ordinary invoices with supplied preimages, invoice lookup by hash and duplicate-invoice rejection. Verify actual runtime serialization, exact status/attribute shape, hash computation and channel liquidity semantics before implementation; generated docs may differ from wire representation. `new_invoice`, `get_invoice`, `parse_invoice`, `cancel_invoice`, `node_info`, `list_channels`, `send_payment` and `get_payment` are relevant RPCs. `cancel_invoice` is only for eligible Open invoices. Payer status is distinct from receiver invoice status. Read RPC structs/source/tests in the local checkout when uncertain.

## 15. First action for Codex

1. Read this brief, inspect the project and Git status, and run the read-only Fiber diagnostics.
2. Report the actual infrastructure state in `PROGRESS.md`. If the channel is ready, use a bounded testnet payment after operator authorization; if not, diagnose rather than open duplicates. Do not fabricate a successful transfer.
3. Choose a compatible implementation stack based on the repository (record any greenfield default as provisional). Initialize the smallest useful slice and its tests; continue implementing unblocked work even if testnet liquidity requires owner intervention.
4. Deliver a concise summary of files changed, commands and test results, commits, verifiable evidence, unresolved blockers and next action.

**Phase 1 principle:** Money must enter Nexapay, be independently verified, be accounted for exactly once and remain recoverable after failures. A beautiful interface without those guarantees is not a completed payment product.
g