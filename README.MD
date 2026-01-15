# Cecelia Store

A **simple mobile inventory and purchase planning app** designed specifically for a sari-sari store. The goal is to keep functionality minimal, practical, and easy to use for daily operations—**not a POS system**.

---

## 1. App Purpose & Scope

**Primary Users:** Store owner (your mother)

**Core Objectives:**

- View product prices quickly
- Search products by name to check price
- Track items that need to be purchased (restock to-do list)
- Estimate how much money is needed when buying supplies
- Add simple notes
- **Add new products and their prices easily**

**Explicitly Out of Scope:**

- Sales tracking
- Receipts
- Barcode scanning
- User accounts / roles
- POS-style checkout

---

## 2. Core Features

### A. Product Inventory (Very Simple)

Each product only stores **essential information**.

**Product Fields:**

- Product Name
- Price (₱)
- Category (optional: snacks, drinks, canned goods, etc.)
- Notes (optional)

**Functions:**

- Add product **with price**
- Edit product and price
- Delete product
- View product list

> No stock quantity tracking to keep it simple.

---

### B. Product Search (Price Lookup)

**Purpose:** Quickly check product price.

**Behavior:**

- Search by product name
- Result shows:

  - Product Name
  - Price only

**No calculations, no cart, no sales.**

---

### C. Purchase To-Do List (Restock Planner)

This is the **most important feature**.

**To-Do Item Types:**

1. Existing product (from inventory)
2. Custom product (not listed)

**Fields per To-Do Item:**

- Product name
- Price per item
- Quantity
- Subtotal (auto-calculated)
- Optional note

**Automatic Calculation:**

- Subtotal = price × quantity
- Total amount to bring = sum of all subtotals

**Functions:**

- Add item to purchase list
- Select existing inventory product
- Add non-listed product manually **with price**
- Edit quantity or price
- Remove item
- Clear completed list

---

### D. Side Notes

A simple free-text note area.

**Examples:**

- "Buy from supplier near market"
- "Check expiration dates"

---

## 3. App Screens (Mobile)

### 1. Home Screen

- Buttons:

  - Products
  - Search Price
  - Purchase To-Do
  - Notes

---

### 2. Product List Screen

- List of products
- Add / Edit / Delete buttons **with price input**

---

### 3. Search Price Screen

- Search bar
- Result:

  - Product name
  - Price

---

### 4. Purchase To-Do Screen

- Add item button
- Item list with:

  - Name
  - Quantity
  - Price
  - Subtotal

- **Total Amount Needed (highlighted)**

---

### 5. Notes Screen

- Simple text input
- Auto-save

---

## 4. Tech Stack

### Mobile App

- **React Native (Expo recommended)**
- **NativeWind** (Tailwind-style UI)
- Axios for API calls

### Backend

- **Node.js + Express.js**
- **MongoDB (Mongoose)**
- **express-async-handler** - Async error handling
- **Winston** - Logging
- **Cron** - Scheduled tasks
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment configuration

---

## 5. Backend Data Models

### Product Schema

```js
{
  name: String,
  price: Number,
  category: String,
  notes: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

### Purchase To-Do Schema

```js
{
  productId: ObjectId (ref: Product), // optional
  customName: String,                 // for custom items
  quantity: Number,
  price: Number,
  isPurchased: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

### Notes Schema

```js
{
  title: String,
  content: String,
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 6. API Endpoints

### Products

- `GET /api/products` - Get all active products
- `GET /api/products/search?category=<category>&name=<name>` - Search products by category/name
- `GET /api/products/low-stock?threshold=<number>` - Get low stock products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product **(include price)**
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Soft delete product

### Purchase To-Do (Restock)

- `GET /api/todo` - Get all restock items
- `GET /api/todo/unpurchased` - Get unpurchased items only
- `GET /api/todo/by-date?startDate=<date>&endDate=<date>` - Get items by date range
- `POST /api/todo` - Create restock items (bulk)
- `POST /api/todo/custom` - Create custom restock item
- `PUT /api/todo/:id` - Mark item as purchased
- `DELETE /api/todo/:id` - Delete single item
- `DELETE /api/todo/all` - Delete all items
- `DELETE /api/todo/all/purchased` - Delete all purchased items
- `DELETE /api/todo/all/unpurchased` - Delete all unpurchased items

### Estimate (Purchase Calculator)

- `GET /api/estimate` - Get total estimate for unpurchased items
- `GET /api/estimate/summary` - Get estimate summary with category breakdown
- `GET /api/estimate/purchased?startDate=<date>&endDate=<date>` - Get historical purchased estimate
- `POST /api/estimate/calculate` - Calculate custom estimate without saving

### Notes

- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get note by ID
- `POST /api/notes` - Create new note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Health Check

- `GET /api/health` - API health check
- `GET /` - Welcome message

---

## 7. UI / UX Principles

- Large buttons
- Large text
- Minimal screens
- Filipino peso format
- No technical terms
  Backend Project Structure

```
rn-be-store/
├── src/
│   ├── config/
│   │   ├── db.js              # Database connection
│   │   └── cron.js            # Scheduled tasks
│   ├── controllers/
│   │   ├── product.controller.js
│   │   ├── restock.controller.js
│   │   ├── estimate.controller.js
│   │   └── notes.controller.js
│   ├── models/
│   │   ├── product.schema.js
│   │   ├── purchase-todo.schema.js
│   │   └── notes.schema.js
│   ├── routes/
│   │   ├── base.routes.js     # Health check & root
│   │   ├── product.routes.js
│   │   ├── restock.routes.js
│   │   ├── estimate.routes.js
│   │   └── notes.routes.js
│   ├── middleware/
│   │   └── errorHandler.js    # 404 & error handling
│   ├── lib/
│   │   ├── logger.js          # Winston logger
│   │   ├── responseHelper.js  # Standardized responses
│   │   └── dateFormat.js      # Date utilities
│   └── server.js              # Main entry point
├── package.json
├── .env
└── README.md
```

---

## 9. Getting Started

### Prerequisites

- Node.js v18 or higher
- MongoDB database
- npm or yarn

### Installation

1. Clone the repository

```bash
cd rn-be-store
```

2. Install dependencies

```bash
npm install
```

3. Create `.env` file

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
NODE_ENV=development
API_URL=http://localhost:3000
```

4. Start the server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

---

## 10. API Response Format

All API responses follow a standardized format:

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    /* response data */
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

---

## 11. MVP Roadmap

### Phase 1 (MVP) ✅ Completed

- ✅ Product inventory **with add/edit price**
- ✅ Price search by name/category
- ✅ Purchase to-do with total calculation
- ✅ Estimate calculator with breakdown
- ✅ Notes management
- ✅ Soft delete for products
- ✅ Date range filtering

### Phase 2 (Future)

- Enhanced categories
- Data backup/export
- Analytics dashboard
- Supplier management

---

## 12. Project Name

## \*\*Cece

## 9. Project Name

**Cecilia Store**

A practical, lightweight inventory and purchase planner for sari-sari stores.
