# Deals by TA — Data Architecture Notes

## Current compatibility model
The current production-compatible data document remains under localStorage key `dealDhamakaAgentV2` and the existing Supabase tables:
- `dd_contacts`
- `dd_products`
- `dd_shares`
- `dd_activity`
- `dd_templates`

The cloud bridge stores row payloads and is not modified to create new tables in this increment.

## Current workspace fields
- `accountId: "ta" | "sd"` on contacts, shares and activity.
- Shared products carry `accountQuantities: { ta: number, sd: number }`.
- `allottedQty` remains a compatibility projection of the currently active account for existing calculations.

Legacy records without account IDs default to TA. Existing product `allottedQty` defaults to TA quantity and SD quantity starts at zero.

## Important distinction
The existing product catalogue is shared. Account-specific quantities are separate allocations on that shared product. A product should not be duplicated merely to represent TA and SD stock.

## Future normalized schema
When the order and inventory modules are ready, introduce normalized tables only through an explicit migration:
- `dd_product_links`
- `dd_product_inventory`
- `dd_product_price_history`
- `dd_orders`
- `dd_order_items`
- `dd_payments`
- `dd_receipts`
- `dd_stock_movements`
- `dd_followups`

Do not create these tables manually in the live Supabase project based solely on this design note. The migration must be versioned, backed up, tested against a staging workspace, and rolled back cleanly if validation fails.
