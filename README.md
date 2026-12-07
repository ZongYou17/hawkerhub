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


### Database

Run `Database-Schema.sql` against your SQL Server instance to create and seed all tables: `Patrons`, `Vendors`, `Stall`, `MenuItem`, `Orders`, `OrderItems`, `Promotion`, `Notifications`, `Favorite`, `Cuisine`, `MenuItemCuisine`, `RentalAgreement`, `Inspection`, `HygieneGrade`, `Feedback`, `FeedbackReply`, `MenuItemFeedback`, and `Refund`.

### Running the app

```bash
npm run appStart    # starts the main API server (app.js) with nodemon
npm run authStart   # starts the auth server (authServer.js) with nodemon
```

The API runs on `http://localhost:3000` by default.

---

# HawkerHub — BED-SPM Assignment

> A multi-vendor hawker centre food ordering web app covering **Maxwell Food Centre**, **Lau Pa Sat**, and **Chinatown Complex**.
> Back-End Development & Software Project Management combined assignment.
>
> **By:** Taylon, Kyron, Savion, Zong You, Jeffy

---

Once running, the app serves static frontend files from `/public` and exposes the REST API described below.

---

## Project Structure

```plaintext
BED-SPM-ASSIGNMENT/
│
├── controllers/
│   ├── stallController.js             (Savion)
│   ├── menuController.js              (Savion)
│   ├── orderController.js             (Savion)
│   ├── favoriteController.js          (Savion)
│   ├── menuItemController.js          (Zong You)
│   ├── rentalController.js            (Zong You)
│   ├── dashboardController.js         (Zong You)
│   ├── hygieneController.js           (Zong You)
│   ├── feedbackController.js          (Zong You)
│   ├── homeController.js              (Zong You)
│   ├── vendorOrderController.js       (Zong You)
│   ├── promotionController.js         (Kyran)
│   ├── notificationController.js      (Kyran)
│   ├── menuItemFeedbackController.js  (Kyran)
│   ├── PatronController.js            (Taylon)
│   └── VendorController.js            (Taylon)
│
├── middlewares/
│   ├── orderValidation.js             (Savion)
│   ├── favoriteValidation.js          (Savion)
│   ├── upload.js                      (Zong You)
│   ├── vendorValidation.js            (Zong You — also holds promotion/order-status validators)
│   ├── menuItemFeedbackValidation.js  (Kyran)
│   ├── PatronValidation.js            (Taylon)
│   └── LogInValidation.js             (Taylon — JWT auth: `authenticateToken`, `attachUserIfPresent`)
│
├── models/
│   ├── stallModel.js
│   ├── menuModel.js
│   ├── orderModel.js
│   ├── menuItemModel.js
│   └── UserModel.js
│
├── public/                            # frontend (HTML/CSS/JS)
│
├── app.js                             # main Express server
├── authServer.js                      # auth server
├── swagger.js                         # Swagger/OpenAPI config
├── dbConfig.js
├── emailService.js
├── Database-Schema.sql
├── package.json
├── .env.example
└── README.md
```

---

## API Endpoints

### Patrons & Vendors — *Taylon*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/Patrons/search` | Search patrons |
| GET | `/Patrons/:id` | Get patron by ID |
| GET | `/Patrons` | Get all patrons *(auth required)* |
| POST | `/Patrons` | Register a patron |
| PUT | `/Patrons/:id` | Update a patron |
| DELETE | `/Patrons/:id` | Delete a patron |
| GET | `/Vendors/search` | Search vendors |
| GET | `/Vendors/:id` | Get vendor by ID |
| GET | `/Vendors` | Get all vendors |
| POST | `/Vendors` | Register a vendor |
| PUT | `/Vendors/:id` | Update a vendor |
| DELETE | `/Vendors/:id` | Delete a vendor |
| POST | `/Vendors/login` | Vendor login (mounted on the main server so vendor pages can get a usable token) |

### Stalls, Menu, Orders & Favorites — *Savion*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/stalls` | Get all stalls |
| GET | `/stalls/vendorid` | Get the stall owned by the authenticated vendor *(auth required)* |
| GET | `/stalls/:id` | Get stall by ID |
| GET | `/stalls/:stallId/menu` | Get a stall's menu |
| POST | `/orders/checkout` | Place an order (guest or logged-in patron) |
| GET | `/orders/history` | Get order details for a set of order IDs (query: `orderIds`) |
| GET | `/orders/my-history` | Registered patron order history *(auth required)* |
| GET | `/orders/:id` | Get order by ID |
| PUT | `/orders/:id` | Update items on a pending order |
| DELETE | `/orders/:id/cancel` | Cancel an order |
| POST | `/favorites` | Add a stall to favorites *(auth required)* |
| GET | `/favorites` | Get the authenticated patron's favorite stalls *(auth required)* |
| DELETE | `/favorites/:stallId` | Remove a stall from favorites *(auth required)* |

### Menu Items, Rentals, Dashboard, Hygiene, Feedback & Vendor Orders — *Zong You*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/stalls/:stallId/menu-items` | Get menu items for a stall |
| GET | `/menu-items/cuisines` | Get all cuisine tags |
| GET | `/menu-items/:id` | Get a menu item by ID |
| POST | `/menu-items` | Create a menu item (image upload) |
| PUT | `/menu-items/:id` | Update a menu item |
| DELETE | `/menu-items/:id` | Delete a menu item |
| GET | `/stalls/:stallId/rentals/active` | Active rental agreement |
| GET | `/stalls/:stallId/rentals/history` | Rental history |
| GET | `/rentals/:id` | Track a rental |
| GET | `/stalls/:stallId/dashboard/summary` | Sales summary |
| GET | `/stalls/:stallId/dashboard/daily-sales` | Daily sales chart data |
| GET | `/stalls/:stallId/dashboard/weekly-performance` | Weekly performance |
| GET | `/stalls/:stallId/dashboard/popular-items` | Popular items |
| GET | `/stalls/:stallId/dashboard/peak-hours` | Peak hours |
| GET | `/stalls/:stallId/inspections` | Inspection history |
| GET | `/stalls/:stallId/hygiene-grades` | Hygiene grade history |
| GET | `/stalls/:stallId/hygiene-grades/current` | Current hygiene grade |
| GET | `/stalls/:stallId/feedback` | Stall-level feedback list |
| GET | `/stalls/:stallId/feedback/summary` | Satisfaction summary |
| POST | `/stalls/:stallId/feedback` | Submit stall-level feedback |
| GET | `/feedback/replies/:replyId` | Get a feedback reply |
| POST | `/feedback/:id/replies` | Reply to feedback |
| PUT | `/feedback/replies/:replyId` | Update a reply |
| DELETE | `/feedback/replies/:replyId` | Delete a reply |
| GET | `/stalls/:stallId/home-summary` | Home page overview widgets |
| GET | `/stalls/:stallId/orders/incoming` | Incoming orders for a stall (vendor view) |
| PUT | `/orders/:id/status` | Update order status (vendor) |
| POST | `/orders/:id/refund` | Process a refund |
| GET | `/stalls/:stallId/refunds` | Refund history for a stall |

### Order Tracking, Promotions, Notifications & Item Feedback — *Kyran*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/patrons/:patronId/orders/tracking` | Real-time multi-order tracking, polled by the frontend |
| PUT | `/orders/:id/status` | Update order status *(auth required)* |
| GET | `/stalls/:stallId/orders/active` | Active orders for a stall |
| POST | `/feedback` | Submit menu item feedback (1–4 stars) |
| GET | `/menu-items/:id/feedback` | Get feedback for a menu item |
| GET | `/stalls/:stallId/feedback/items` | Get item-level feedback for a stall |
| GET | `/promotions/active` | Active promotions applicable to given items |
| GET | `/stalls/:stallId/promotions` | Promotions for a stall |
| POST | `/promotions` | Create a promotion *(auth required)* |
| PUT | `/promotions/:id` | Activate/deactivate a promotion *(auth required)* |
| DELETE | `/promotions/:id` | Delete a promotion *(auth required)* |
| GET | `/notifications/broadcast` | Broadcast notifications (e.g. new promotions) |
| GET | `/patrons/:patronId/notifications` | Notifications for a patron |
| PUT | `/notifications/:id/read` | Mark a notification as read |


## Team & Ownership

| Member | Scope |
|---|---|
| **Savion** | Stalls, menu, and Orders&Checkout, Order History, Favorite stall feature|
| **Taylon** | Patrons, Vendors, and authentication |
| **Zong You** | Vendor Management + Analytics & Reporting |
| **Kyran** | Customer Engagement |


## Reflection
### Savion
- ### What went well
  Building out the checkout, retrieval, editing, cancellation, and both guest and registered-patron history functions was the most satisfying part of the project. Getting the Favorites feature working across the also felt   like a solid demonstration of tying backend and frontend together properly. Integrating SendGrid for order receipt emails was a good introduction to working with a real third-party API rather than just calling my own      endpoints, and documenting everything with Swagger made the API genuinely easier to test and hand off to teammates instead of relying on scattered notes.

- ### Challenges faced
  The biggest recurring issue was schema drift. The model files referencing columns that didn't actually exist in the local database, which taught me to always check the model code directly rather than trusting the schema   doc. I also ran into a subtle authentication bug where my controller expected req.user.patronId but the JWT payload actually used userID, which silently left every order's PatronID as NULL until I traced it. Working       across two VS Code workspace folders for the same repo caused a few edits to land in the wrong file without any obvious error, which cost debugging time until I confirmed which workspace the live server was actually       running from. Wiring the frontend checkout flow to the backend order endpoint was the largest remaining gap, and coordinating around routes that overlapped with teammates' work showed how easy it is for scope boundaries   to blur on a shared app.js.

### Zong You
- ### What went well
  What went well was being able to finish all basic and being able to implement a few advanced functionalities for the Vendor Management and the Analytics & Reporting features at the end of the project. Making the Menu and Feedback pages have multiple functionalities like updating the cuisine, image, price, adding a new menu item, and replying to feedback or complaints felt like a well-done overview of multiple functionalities vendors should be able to perform.

- ### Challenges faced
  The biggest challenges faced were time-management and a lack of team communication. Our team failed to communicate tasks and set proper deadlines from the start and delayed certain tasks and expectations to near the end of the project deadline. Additionally, most of us were also delaying the progression of said tasks which would later on backfire as we had to rush for bug fixes and incorporation of our pages near the end of the deadline.

  ### Kyran
- ### What went well
  Overall, I was able to complete all the basic requirements for the Customer Engagement module and implement the core functionalities for the Promotion and Feedback features. For the Promotion feature, I developed a   notification system that displays pop-up alerts to inform customers about ongoing promotions and special offers, making them aware of available deals while using the application. For the Feedback feature, I implemented functionalities that allow customers to submit feedback and ratings based on their experience. These features help improve customer engagement by keeping users informed about promotions while also giving them a platform to share their opinions and experiences. Working on these features also helped me gain a better understanding of creating interactive and user-friendly application functionalities.
- ### Challenges faced
  The biggest challenges throughout the project were time management and team communication. Our team did not communicate tasks effectively or set clear deadlines, causing several components to be delayed until near the submission date. This resulted in a rushed state, leaving us with limited time for testing and bug fixes.

### Taylon
- ### What went well
  Majority of the back-end coding process went through smoothly. The MVC architecture helped debugging immensely so oversights or errors were swiftly patched, authentication and authorisation processes had some setbacks but overall were smoothed out with few unorthodox workarounds.

- ### Challenges faced
  In hindsight, the entire process of linking a functional frontend and backend together was the most challenging task in this assignment. The fact that alot of my frontend from the previous assignment was beyond terrible to the point where I might have been able to finish everything quicker if I started out from scratch. Being a victim of the sunk-cost fallacy caused major roadblocks in haivng to redesign most the css, the entire js and some backend just to accomodate for my staunchness. Aside from this, I was surprisingly lost the entire time. Certain things like CORS was unknown to me and took up a lot of time just trying to solve why my fetch request was not hitting my endpoint. Changing my functions for things like updating a User's details also was challenging due to my validation, the fact that hashing was one-way and could not be transformed back into the real password made things like showing the password to the User in the case they had forgotten or trying to update a User's details by reusing the details fetched from the database in the PUT request a problem. Thank god for stackoverflow.