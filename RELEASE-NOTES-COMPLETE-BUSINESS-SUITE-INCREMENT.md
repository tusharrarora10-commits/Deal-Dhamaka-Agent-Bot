# Deals by TA — Complete Business Suite Increment

## Included in this build
- Retains the supplied TA / SD no-login workspace foundation and shared product catalogue.
- Adds a Business Suite workspace under More, with Overview, Orders, Customer Intelligence, Follow-ups, Inventory & Transfers, and Combined Insights.
- Adds explicit order entry with customer, product, quantity, order date, amount, order status and independent payment status.
- Adds order status actions for Interested, Delivered, Cancelled and Refunded, and payment status actions for Paid / Pending.
- Adds customer-level order value and outstanding summaries based on the new order records.
- Adds follow-up creation and completion.
- Adds TA ↔ SD stock transfer with source allocation validation and a movement record.
- Adds shared product price updates with account-attributed price history.
- Adds combined TA + SD order, paid, pending and allocated-stock summaries.
- New records use the existing `activity` collection and therefore the existing cloud activity sync path; no new remote Supabase tables are created.
- Retains manual WhatsApp sharing and existing payment/receipt functionality.

## Data representation
New activity types:
- `dd_order`
- `dd_followup`
- `dd_stock_transfer`
- `dd_price_history`

Each record includes an `accountId`. Stock transfers also include `fromAccount` and `toAccount`. Product quantities remain in the shared product record's `accountQuantities` map.

## Important limitations / rollout notes
- This is an additive client-side implementation. It does not migrate or modify live Supabase data during packaging.
- Existing payment records remain in the legacy payment/activity format. The new order ledger is separate; creating an order does not create a payment automatically.
- Order records are stored in the existing activity payload table, not normalized into separate Supabase `orders` and `order_items` tables.
- Follow-ups are in-app records; no native push notification or background scheduler is added.
- Combined insights are read-only aggregations. They do not combine or reassign account records.
- Validate the build with a backup on a staging deployment before replacing a live installation. Cross-device cloud behaviour depends on the existing Supabase sync configuration and should be tested with two devices.
