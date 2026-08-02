# HawkerHub

> **By**: Taylon, Kyran, Savion and Zong You
> Back-End Development & Software Project Management (BED-SPM) Assignment

HawkerHub is a food ordering web app for hawker centres, built as a linked BED-SPM assignment. Patrons can browse stalls across multiple hawker centres, order food, and track order history; vendors can manage stalls, menus, and view sales dashboards.

**Hawker centres covered**: Maxwell Food Centre, Lau Pa Sat, Chinatown Complex

---

## Features

- **Stall & menu browsing** — patrons can view stalls per hawker centre and browse dynamic menus
- **Ordering & checkout** — cart-based ordering with order confirmation
- **Order history** — filter by hawker centre and status, sort, cancel pending orders
- **Email receipts** — order confirmation emails sent via SendGrid on checkout
- **Patron & vendor accounts** — registration and authentication (JWT-based)
- **Vendor dashboards** — daily sales, weekly performance, popular items, peak hours
- **Hygiene & inspections** — hygiene grade history and inspection records per stall
- **Feedback** — patron feedback and satisfaction summaries per stall, with vendor replies
- **Stall rentals** — active rental tracking and rental history

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js, Express 5 |
| Database | SQL Server 2022 (`mssql`) |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcrypt` for password hashing |
| Validation | Joi |
| File uploads | Multer |
| Email | SendGrid (`@sendgrid/mail`) |
| Frontend | Vanilla JS, HTML, CSS |
| Dev tooling | nodemon, dotenv |

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- SQL Server 2022 with a `hawker_db` database set up (see `Database-Schema.sql`)

### Installation

```bash
git clone https://github.com/Teschon-tzs/BED-SPM-Assignment.git
cd BED-SPM-Assignment
npm install
```

> Pulled new changes from a teammate? Run `npm install` again — dependencies are sometimes added locally without `package.json` being updated properly.

### Running the app

```bash
npm run appStart    # starts the main API server (app.js) with nodemon
npm run authStart   # starts the auth server (authServer.js) with nodemon
```

The API runs on `http://localhost:3000` by default.

---

## API Overview

### Patrons & Vendors
| Method | Route | Description |
|---|---|---|
| GET | `/Patrons` | Get all patrons *(auth required)* |
| GET | `/Patrons/:id` | Get patron by ID |
| GET | `/Patrons/search` | Search patrons |
| POST | `/Patrons` | Create patron |
| PUT | `/Patrons/:id` | Update patron |
| DELETE | `/Patrons/:id` | Delete patron |
| GET / POST / PUT / DELETE | `/Vendors...` | Same pattern for vendors |

### Stalls & Menus
| Method | Route | Description |
|---|---|---|
| GET | `/stalls` | Get all stalls |
| GET | `/stalls/:id` | Get stall by ID |
| GET | `/stalls/:stallId/menu` | Get menu for a stall |
| GET | `/stalls/:stallId/menu-items` | Get menu items for a stall |
| GET | `/menu-items/:id` | Get menu item by ID |
| GET | `/menu-items/cuisines` | Get list of cuisines |
| POST | `/menu-items` | Create menu item (with image upload) |
| PUT | `/menu-items/:id` | Update menu item |
| DELETE | `/menu-items/:id` | Delete menu item |

### Orders
| Method | Route | Description |
|---|---|---|
| POST | `/orders/checkout` | Place an order |
| GET | `/orders/history` | Get order history (query-based) |
| GET | `/orders/my-history` | Get logged-in patron's order history |
| GET | `/orders/:id` | Get order by ID |
| PUT | `/orders/:id` | Update an order |
| DELETE | `/orders/:id/cancel` | Cancel a pending order (soft delete) |

### Vendor Dashboards
| Method | Route | Description |
|---|---|---|
| GET | `/stalls/:stallId/dashboard/summary` | Sales summary |
| GET | `/stalls/:stallId/dashboard/daily-sales` | Daily sales figures |
| GET | `/stalls/:stallId/dashboard/weekly-performance` | Weekly performance |
| GET | `/stalls/:stallId/dashboard/popular-items` | Best-selling items |
| GET | `/stalls/:stallId/dashboard/peak-hours` | Peak ordering hours |

### Rentals, Hygiene & Feedback
| Method | Route | Description |
|---|---|---|
| GET | `/stalls/:stallId/rentals/active` | Active rental for a stall |
| GET | `/stalls/:stallId/rentals/history` | Rental history |
| GET | `/rentals/:id` | Track a specific rental |
| GET | `/stalls/:stallId/inspections` | Inspection history |
| GET | `/stalls/:stallId/hygiene-grades` | Hygiene grade history |
| GET | `/stalls/:stallId/hygiene-grades/current` | Current hygiene grade |
| GET | `/stalls/:stallId/feedback` | Feedback list |
| GET | `/stalls/:stallId/feedback/summary` | Satisfaction summary |
| POST | `/stalls/:stallId/feedback` | Submit feedback |
| POST | `/feedback/:id/replies` | Reply to feedback |
| PUT | `/feedback/replies/:replyId` | Update a reply |
| DELETE | `/feedback/replies/:replyId` | Delete a reply |

Full request/response schemas are documented in Swagger — see `/api-docs` once the server is running.

---

## Project Structure

```plaintext
BED-SPM-ASSIGNMENT/
│
├─ controllers/
│  ├─ stallController.js
│  ├─ menuController.js
│  ├─ menuItemController.js
│  ├─ orderController.js
│  ├─ PatronController.js
│  ├─ VendorController.js
│  ├─ rentalController.js
│  ├─ dashboardController.js
│  ├─ hygieneController.js
│  ├─ feedbackController.js
│  └─ homeController.js
│
├─ middlewares/
│  ├─ LogInValidation.js       (JWT auth)
│  ├─ PatronValidation.js
│  ├─ vendorValidation.js
│  ├─ orderValidation.js
│  └─ upload.js                (Multer config)
│
├─ models/
│  ├─ stallModel.js
│  ├─ menuModel.js
│  ├─ menuItemModel.js
│  ├─ orderModel.js
│  └─ UserModel.js
│
├─ public/                     (frontend: HTML/CSS/JS)
│
├─ app.js                      (main API server)
├─ authServer.js                (auth server)
├─ dbConfig.js
├─ emailService.js
├─ Database-Schema.sql
├─ .env.example
├─ package.json
└─ README.md
```

---

## Team & Ownership

| Member | Scope |
|---|---|
| **Savion** | Stalls, menu, and orders/checkout routes; order history |
| **Taylon** | Patrons, Vendors, and authentication (`LogInValidation.js`) |
| **Zong You** | *(fill in)* |
| **Kyran** | *(fill in)* |

Savion — Stalls, Menu, Orders/Checkout

Backend

Added PatronID INT NULL column + FK constraint to Orders table
orderModel.js: createOrders now inserts patronId; added getOrdersByPatronId; getOrdersByIds now joins OrderItems and includes s.Location
Added getMyOrderHistory controller + GET /orders/my-history route
Integrated SendGrid order receipt emails end-to-end (fixed .env variable mismatch, wrapped email send in its own try/catch so failures can't break checkout)
Added ImageURL column to Stall table; updated stallModel.js to return it in getAllStalls and getStallById

Frontend

Built OrderHistory.html/js/css from scratch — filter by hawker centre/status, sort, clear history, cancel pending orders
Fixed api.js submitOrder bugs (field name/key mismatches, orders overwriting instead of accumulating); switched guest order history to sessionStorage
Wired all 4 payment pages (Apple Pay, Cash, Credit Card, PayNow) to submitOrder; 
Converted 3 stall pages (Tian Tian Chicken Rice, China Street Fritters, Zhen Zhen Porridge) from hardcoded fake data to dynamic API-driven menus
Rebuilt Success.js to read real order data instead of the old Firebase-based version


## Reflection

*(Add individual/group reflection notes here as required by the assignment rubric — e.g. what went well, challenges faced, and what you'd do differently.)*

---

## Submission Checklist

- [ ] Full CRUD across all resources
- [ ] Third-party API integration (SendGrid)
- [ ] Authentication coverage on relevant routes
- [ ] Frontend integration
- [ ] Error handling
- [ ] Swagger docs
- [ ] Unit tests
- [ ] GitHub hygiene (clean commits, no secrets committed)
- [ ] Personal reflection
- [ ] Video demo
