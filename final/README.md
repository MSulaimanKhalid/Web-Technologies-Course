# Field Notes | Web Technologies Lab Final

**Muhammad Sulaiman Khalid** · **FA24-BCS-079** · BCS Section A  
CSC336 · COMSATS University Islamabad, Lahore Campus

| Number | Calculation | Value |
| --- | --- | --- |
| N | Last two digits of 079 | 79 |
| P | (79 % 5) + 8 | 12 products |
| Q | (79 % 5) + 3 | 7 units per product, subject to stock |
| T | 79 × 100 | Rs. 7,900 for free shipping |

## Run locally

Start MongoDB and use a recent Node.js installation (Node 24 was used for testing).
Run these commands from the repository root:

```sh
cd final
npm install
cp -n .env.example .env
openssl rand -hex 32
```

In `.env`, replace the session secret placeholder with the generated value.
Keep this file private. If you already have a configured file, check its settings.

| Variable | Setting |
| --- | --- |
| MONGO_URI | Required. Use `mongodb://127.0.0.1:27017/fieldnotes_final` locally. |
| SESSION_SECRET | Required. A private random string for signing the session cookie. |
| PORT | Optional. Defaults to 3000. |

```sh
npm run seed
npm start
```

Open [the shop](http://localhost:3000/). The seed script validates the 12 records,
deletes the existing products in `fieldnotes_final` and inserts the seed data.
Reseeding replaces product IDs. The server keeps carts in memory, so restarting
the Node process clears them. Shopping does not require login.

## Routes

| Method and path | Purpose |
| --- | --- |
| GET / | Render the catalog from MongoDB, or show the empty state. |
| GET /products/:id | Look up a MongoDB ObjectId and render the product or a styled 404. |
| GET /cart | Load cart products in one query, remove missing entries and calculate totals. |
| POST /cart/add/:id | Add units within stock and quantity limits, then redirect back. |
| POST /cart/update/:id | Replace the quantity or remove the row for zero or negative integers. |
| POST /cart/remove/:id | Remove a single product from the session. |
| POST /cart/clear | Empty the session cart. |
| GET /api/products | Return active product summaries as JSON. |
| GET /api/products/:id | Look up the original numeric productId for the Assignment 4 API. |
| POST /api/auth/register | Register a user with a hashed password. |
| POST /api/auth/login | Verify credentials and start a signed-in session. |
| POST /api/auth/logout | Destroy the session and clear the cookie. |
| POST /api/orders | Accept a signed-in user's order and update stock in a MongoDB transaction. |

The last six routes are retained from Assignment 4. The orders API needs a
transaction-capable MongoDB deployment. The final exam catalog and cart work
with standalone MongoDB. Unknown page URLs return 404; unexpected errors
are logged on the server and show a generic 500 page.

## Implementation and checks

1. **Express and EJS:** The page router renders views with shared header and footer partials. CSS, images and scripts come from `public/`.
2. **Database:** The model validates product fields. Running the seed twice leaves 12 products, not 24.
3. **Catalog:** EJS loops over products. Change a price in Compass and reload the home page to see the new value. Try `/products/abc` and `/unknown` for the two 404 messages.
4. **Session:** Forms submit product IDs and quantities. Adding an eighth unit fails without changing the cart. The cookie lasts one hour.
5. **Totals:** Two National Parks packs cost Rs. 2,990 plus Rs. 200 shipping. Shipping is free at or above Rs. 7,900.
6. **Cart changes:** Update quantities, remove a row or clear the cart. If a product is deleted in Compass, opening the cart removes its entry and shows a warning.
7. **Middleware:** The header shows total units and one-time messages. The logger prints the method, URL, final status and elapsed milliseconds after each response.

## Files changed from the Assignment 4 baseline

Paths are relative to `final/`. Generated dependencies are excluded.

| Area | Files |
| --- | --- |
| Configuration | `.gitignore`, `.env.example`, `package.json`, `package-lock.json` |
| Server and routes | `app.js`, `routes/pages.js`, `routes/api.js`, `routes/cart.js` |
| Database | `models/Product.js`, `seed.js`, `seedData/productsSeed.json` |
| Templates | `views/index.ejs`, `views/product.ejs`, `views/cart.ejs`, `views/error.ejs`, `views/partials/header.ejs`, `views/partials/footer.ejs` |
| Styles | `public/css/common.css`, `public/css/cartStyles.css`, `public/css/error.css` |
| Browser scripts | `public/js/homePage.js`, `public/js/product.js` |
| Middleware | `middleware/cartLocals.js`, `middleware/requestLogger.js` |
| Replaced | `server.js` by `app.js` and routers; `views/layout.ejs` by partials |
| Submission | `README.md`, `FA24-BCS-079-final.pdf` |

## AI tools used

ChatGPT (OpenAI Codex) assisted with implementation, debugging, testing,
explanations and preparing the submission documents.
