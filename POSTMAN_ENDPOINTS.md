# Postman API Endpoints - Cecelia Store

Base URL: `http://localhost:3000`

---

## Health Check

### Get API Health

```
GET /api/health
```

### Get Root Welcome

```
GET /
```

---

## Products

### Get All Products

```
GET /api/products
```

### Get Product by ID

```
GET /api/products/:id
```

Example: `GET /api/products/67890abc12345def67890abc`

### Search Products

```
GET /api/products/search?name=chips
GET /api/products/search?category=snacks
GET /api/products/search?category=snacks&name=chips
```

### Get Low Stock Products

```
GET /api/products/low-stock
GET /api/products/low-stock?threshold=10
```

### Create Product

```
POST /api/products
Content-Type: application/json

{
  "name": "Choco Chips",
  "price": 15.50,
  "category": "snacks",
  "notes": "Popular item"
}
```

### Update Product

```
PUT /api/products/:id
Content-Type: application/json

{
  "name": "Choco Chips",
  "price": 16.00,
  "category": "snacks",
  "notes": "Price updated"
}
```

### Delete Product (Soft Delete)

```
DELETE /api/products/:id
```

---

## Purchase To-Do (Restock)

### Get All Restock Items

```
GET /api/todo
```

### Get Unpurchased Items

```
GET /api/todo/unpurchased
```

### Get Items by Date Range

```
GET /api/todo/by-date?startDate=2026-01-01&endDate=2026-01-31
```

### Create Restock Items (Bulk)

```
POST /api/todo
Content-Type: application/json

{
  "items": [
    {
      "productId": "67890abc12345def67890abc",
      "quantity": 5
    },
    {
      "customName": "New Supplier Item",
      "price": 25.00,
      "quantity": 10
    }
  ]
}
```

### Create Custom Restock Item

```
POST /api/todo/custom
Content-Type: application/json

{
  "customName": "Special Order Item",
  "price": 50.00,
  "quantity": 3
}
```

### Mark Item as Purchased

```
PUT /api/todo/:id
```

### Delete Single Item

```
DELETE /api/todo/:id
```

### Delete All Purchased Items

```
DELETE /api/todo/all/purchased
```

### Delete All Unpurchased Items

```
DELETE /api/todo/all/unpurchased
```

### Delete All Restock Items

```
DELETE /api/todo/all
```

---

## Estimate (Purchase Calculator)

### Get Total Estimate (Unpurchased)

```
GET /api/estimate
```

**Response Example:**

```json
{
  "success": true,
  "message": "Purchase estimate calculated successfully",
  "data": {
    "items": [
      {
        "id": "67890abc12345def67890abc",
        "name": "Choco Chips",
        "price": 15.5,
        "quantity": 5,
        "subtotal": 77.5,
        "isCustom": false
      }
    ],
    "totalAmount": 77.5,
    "totalItems": 1,
    "currency": "₱"
  }
}
```

### Get Estimate Summary (with Category Breakdown)

```
GET /api/estimate/summary
```

**Response Example:**

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalAmount": 500.0,
      "totalItems": 10,
      "customItems": 2,
      "inventoryItems": 8
    },
    "byCategory": [
      {
        "category": "snacks",
        "totalAmount": 200.0,
        "itemCount": 5
      },
      {
        "category": "drinks",
        "totalAmount": 300.0,
        "itemCount": 5
      }
    ],
    "currency": "₱"
  }
}
```

### Get Purchased Items Estimate (Historical)

```
GET /api/estimate/purchased
GET /api/estimate/purchased?startDate=2026-01-01&endDate=2026-01-31
```

### Calculate Custom Estimate

```
POST /api/estimate/calculate
Content-Type: application/json

{
  "items": [
    {
      "productId": "67890abc12345def67890abc",
      "quantity": 10
    },
    {
      "customName": "Test Item",
      "price": 30.00,
      "quantity": 5
    }
  ]
}
```

**Response Example:**

```json
{
  "success": true,
  "message": "Estimate calculated successfully",
  "data": {
    "items": [
      {
        "name": "Choco Chips",
        "price": 15.5,
        "quantity": 10,
        "subtotal": 155.0,
        "isCustom": false
      },
      {
        "name": "Test Item",
        "price": 30.0,
        "quantity": 5,
        "subtotal": 150.0,
        "isCustom": true
      }
    ],
    "totalAmount": 305.0,
    "totalItems": 2,
    "currency": "₱"
  }
}
```

---

## Notes

### Get All Notes

```
GET /api/notes
```

### Get Note by ID

```
GET /api/notes/:id
```

### Create Note

```
POST /api/notes
Content-Type: application/json

{
  "title": "Shopping Reminder",
  "content": "Buy from supplier near market",
  "tags": ["reminder", "supplier"]
}
```

### Update Note

```
PUT /api/notes/:id
Content-Type: application/json

{
  "title": "Updated Reminder",
  "content": "Buy from supplier near market - check expiration dates",
  "tags": ["reminder", "supplier", "quality-check"]
}
```

### Delete Note

```
DELETE /api/notes/:id
```

---

## Testing Workflow Example

### 1. Create Products First

```
POST /api/products
{
  "name": "Coke 500ml",
  "price": 25.00,
  "category": "drinks"
}

POST /api/products
{
  "name": "Lucky Me",
  "price": 12.00,
  "category": "instant noodles"
}
```

### 2. Add Items to Restock List

```
POST /api/todo
{
  "items": [
    {
      "productId": "<product_id_from_step1>",
      "quantity": 10
    },
    {
      "customName": "Tissue Roll",
      "price": 30.00,
      "quantity": 5
    }
  ]
}
```

### 3. Get Estimate

```
GET /api/estimate
```

### 4. Get Summary

```
GET /api/estimate/summary
```

### 5. Mark as Purchased

```
PUT /api/todo/<item_id>
```

---

## Common Response Codes

- `200` - Success
- `201` - Created
- `207` - Multi-Status (partial success)
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error

---

## Notes

- Replace `:id` with actual MongoDB ObjectId
- All timestamps are in ISO 8601 format
- Prices are in Philippine Peso (₱)
- Soft delete keeps products in database but marks them as inactive
