# ShopLedger

A Node.js and Express billing, inventory, and customer-ledger demo.

## Run locally

1. Install dependencies with npm install.
2. Start the app with npm start.
3. Open http://localhost:3000.

On first run, ShopLedger copies data/db.example.json to data/db.json. Runtime data is local and ignored by Git.

## Shop settings

Set these environment variables for a real shop instead of committing shop details:

- SHOP_NAME
- SHOP_TAGLINE
- SHOP_ADDRESS
- SHOP_PHONE
- SHOP_GSTIN
- SHOP_STATE_CODE

The /api/admin/export endpoint is disabled unless ADMIN_KEY is configured. Set a new, strong value outside source control before using it.

To store runtime data outside the project folder, set SHOPLEDGER_DATA_FILE to an absolute file path.