# Deals by TA — Complete Business Suite Major Release

## Implementation status of this package

This package is the first implementation increment against the supplied ZIP. It preserves the existing app and cloud bridge, retains the seven-tab navigation and existing local-storage key, and strengthens the shared-catalogue / two-account inventory workflow.

### Implemented in this increment
- Uses the uploaded project as the baseline; no replacement database or WhatsApp Cloud API.
- Keeps the existing no-login TA / SD workspace selector and per-device remembered selection.
- Keeps existing contacts, shares and activity records scoped to the active workspace; legacy records without an account ID are treated as TA.
- Keeps the product catalogue shared between workspaces.
- Product edit form now exposes TA and SD quantity allocations independently.
- Product cards show TA quantity, SD quantity and combined allocation, while operational availability remains scoped to the selected workspace.
- Copy Product remains available, creates a fresh product identity, resets deal state, and does not copy share/order history.
- Visible app title/brand is updated to Deals by TA.
- Existing `dealDhamakaAgentV2` storage key and current Supabase payload-table design are retained.

### Not represented as completed
The following are planned major-release phases and require additional implementation and end-to-end validation: dedicated order and order-item records, a full order lifecycle, customer intelligence, follow-up scheduling, expanded analytics, transfer ledger, price history, and a complete finance reconciliation redesign. The current app continues to use its existing activity-based payment records. This package does not create remote Supabase tables or change the user's live cloud data.

## Product principles
1. One app, two no-login workspaces: TA and SD.
2. One shared product/brand catalogue.
3. Independent inventory allocations and operational records per account.
4. Combined reporting is derived from both workspaces and must never mutate source records.
5. Manual WhatsApp sharing remains the only sharing workflow.
6. Preserve historical data and deletion markers; never perform destructive migration automatically.

## Seven-tab information architecture

### Home — Business Command Centre
- Account scope: TA, SD, Combined.
- KPIs: contacts, products, shares, orders, payments received, pending amount, allocated stock and available stock.
- Trends: daily/weekly/monthly activity and account comparison.
- Alerts: low stock, pending payments, follow-ups and sync issues.
- Quick actions: add contact, add product, share and record payment.

### Contacts — Customer Intelligence
- Separate account directories.
- Contact profile: phone, UPI, Amazon profile URL, category, shares, confirmed orders, payments and interaction timeline.
- Filters: high-frequency buyers, pending payment, inactive contacts and recent activity.
- Exports must respect the selected account.

### Products — Shared Catalogue and Inventory
- Shared brand/product identity, descriptions, product types, platform and multiple links.
- Separate TA and SD allocation quantities.
- Combined allocation is calculated as TA + SD, never edited as a third stock value.
- Copy Product creates a new ID and copies descriptive fields/links only; no history is copied.
- Product price history and stock movement ledger are later-phase additions.

### Share — Smart Sharing Assistant
- Manual WhatsApp handoff.
- Select workspace, recipients, products and product link.
- Availability check uses the selected workspace's allocation.
- Each share records account ID and immutable product/contact references.
- Follow-up and duplicate-share controls.

### Finance — Financial Control Centre
- Separate pending, paid, cancelled and refunded records.
- Excel import, reconciliation, customer outstanding, campaign charges and receipts.
- Existing campaign charge rules retained: ₹5 for ₹1–₹500, ₹10 for ₹501–₹1,000, ₹20 above ₹1,000.
- Multi-brand payment grouping must create one receipt per payment batch where applicable.

### Settings — Configuration and Data Safety
- Workspace preference, backup/export, restore, cloud sync diagnostics and app preferences.
- Restore must preview record counts and require confirmation.
- Backup/restore must include both workspaces and the shared catalogue.

### More — Operations
- Order lifecycle, follow-up centre, reports, exports, templates, activity timeline and customer/product intelligence.

## Target data architecture

### Shared catalogue entities
- `dd_products`: canonical product/brand records.
- `dd_product_links`: one-to-many product links and variants.
- `dd_product_price_history`: optional later-phase price snapshots.

### Account-scoped entities
Every account-owned record carries `account_id` (`ta` or `sd`):
- Contacts
- Shares
- Orders and order items
- Payments and receipts
- Follow-ups
- Activity
- Stock movements

### Inventory
`dd_product_inventory` is keyed by `(product_id, account_id)` and contains allocated, reserved and available quantity. In the current app, the shared product record stores `accountQuantities: {ta, sd}` for compatibility. A normalized inventory table is a later migration only after backup, dual-write testing and reconciliation.

### Proposed order entities
- `dd_orders`: account, contact, order date, lifecycle status, totals and notes.
- `dd_order_items`: order, product, link/variant, quantity and agreed unit price.
- `dd_payments`: account, order/contact, amount, date, status and payment reference.
- `dd_receipts`: receipt batch and included payment IDs.

### Relationships
- Product 1—many product links.
- Product 1—many inventory allocations.
- Contact 1—many shares.
- Contact 1—many orders.
- Order 1—many order items.
- Order 1—many payments.
- Payment batch 1—many payment rows.
- Product 1—many stock movements.

### Lifecycle
Shared → Interested → Ordered → Delivered → Paid.
Cancelled and Refunded are exception states. Sharing does not automatically create an order; Delivered does not automatically mean Paid.

## Cloud and conflict-safety requirements
- Stable UUIDs for all new records.
- `account_id` validation on every account-owned read/write.
- `created_at`, `updated_at`, `deleted_at`, and revision metadata for mutable records.
- Deletion tombstones to prevent stale records from reappearing.
- Paid status must not be downgraded by stale Pending data.
- Local edits must not be overwritten by older cloud snapshots.
- Combined dashboards are read-only projections.
- Active workspace selection is local to each device; both account datasets sync through the existing shared cloud workspace.

## Migration and rollback
1. Export a complete JSON backup and verify it can be parsed.
2. Snapshot record counts for contacts, products, shares, activity and templates.
3. Assign legacy contacts/shares/activity without account IDs to `ta`.
4. Convert legacy product `allottedQty` to `accountQuantities.ta`; initialize `accountQuantities.sd` to zero.
5. Do not duplicate the catalogue.
6. Verify TA counts and representative records against the backup.
7. Verify SD starts empty.
8. Only then enable the new workflows.
9. Retain the pre-migration backup and provide a rollback path. Never automatically overwrite cloud data during a failed migration.

## Release acceptance gates
- TA and SD data remain isolated.
- Shared products are visible in both accounts.
- TA and SD stock allocations can be edited independently.
- Combined allocation equals the sum of account allocations.
- Copy Product gets a new ID and leaves original details and history unchanged.
- Sync across two devices does not resurrect deleted rows or downgrade Paid records.
- Manual WhatsApp flow remains intact.
- Existing receipts and payment history remain readable.
- Backup and restore round-trip both workspaces.
- Dashboard totals reconcile to source records.

## Next implementation phases
1. Foundation: account migration, shared catalogue, inventory, sync safety.
2. Operations: order entities/lifecycle, contact intelligence, follow-ups.
3. Finance: normalized payment ledger, reconciliation and receipt batching.
4. Intelligence: combined/account dashboards, customer and product analytics.
5. Stabilization: multi-device regression, iPhone testing, backup/restore and release sign-off.
