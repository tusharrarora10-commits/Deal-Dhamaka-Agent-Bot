# Dual Workspaces and Copy Product Update

## Workspace switching
- The header now has a workspace selector for **TA Contacts** and **SD Contacts**.
- No separate login is required to switch workspaces inside the app.
- Existing unassigned/legacy contacts, shares and activity are assigned to TA Contacts to preserve the existing data.
- New contacts, shares, recipient activity and payment records are stored under the currently selected workspace.
- The brand/product catalogue and product links are shared by both workspaces.
- Each product keeps separate allotted stock quantities for TA and SD. Editing the catalogue/link details is shared; editing the quantity updates the active workspace's quantity only.
- Payment queue data is filtered and cleared per active workspace.

## Copy Product
- Each product card now includes **Copy Product**.
- The copy opens in the existing product editor as a new product, with brand, product types, descriptions, rates and links prefilled.
- The copied product gets a new ID and can be edited without changing the original.
- The copied product's starting quantity is copied into the currently selected workspace only.

## Important sync note
The two workspaces are app-level profiles, not authentication accounts. Switching between TA and SD does not ask for a login. Existing cross-device cloud sync remains dependent on the app's already-configured cloud connection and its existing authorization/session; this change does not bypass cloud authentication or change cloud security settings.
