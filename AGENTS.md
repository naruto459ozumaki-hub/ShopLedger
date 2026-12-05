# Repository Guidelines

## Project Structure

This is a small Node.js and Express billing, inventory, and ledger demo. HTTP handlers live in routes/, reusable business rules live in lib/, and the browser UI lives in public/. Safe seed data is in data/db.example.json. Runtime records belong in the ignored data/db.json file.

## Development

Install dependencies with npm install and start the app with npm start. The npm test script is a placeholder; it does not run a test suite.

Match the existing CommonJS JavaScript style, two-space indentation, single-quoted strings, semicolons, and var declarations. Keep routes thin and business rules in lib/.

## Security

Do not commit real customer data, credentials, or production secrets. Configure shop details and ADMIN_KEY through environment variables. Keep runtime data/db.json out of source control.