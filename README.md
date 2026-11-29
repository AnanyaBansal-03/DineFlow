# DineFlow

**A restaurant Point of Sale (POS) system for admins, waiters and kitchen staff.**
Manage tables, take orders, handle billing, and see updates live.

## Features

**Orders and tables**
- Add tables and track their status
- Create orders, change item quantities and update order status
- Kitchen screen for handling incoming orders

**Real-time updates**
- Live notifications for new and updated orders (built on Socket.IO)

**Menu and billing**
- Add categories and dishes
- Billing and invoices, with a simulated payment screen (no real money is processed)

**Dashboard and search**
- Admin dashboard with order and revenue metrics
- Search across orders, tables and menu items (desktop)

**Accounts and access**
- Role-based access for Admin, Waiter and Kitchen staff
- Sign up / log in with JWT, stays signed in for up to 30 days or until you log out
- Personalised landing page: signed-in users see a Dashboard button and their initials

---

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, Redux Toolkit, TanStack Query, React Router, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Real-time | Socket.IO |
| Auth | JWT, bcrypt |
| Deployment | Vercel (frontend), Render (backend) |

---

## How it works (short version)

- A first-time or logged-out visitor sees **Sign In** on the landing page.
- After login, each user is taken to the page for their role: Admin to `/home`, Waiter to `/waiter`, Kitchen to `/kitchen`.
- On returning while logged in, the landing page shows **Dashboard** and the user's initials. Clicking Dashboard opens the role's page without another login.
- Logging out clears the saved session and opens the landing page. An expired session requires logging in again.
- All API routes except register and login require authentication.
- Socket.IO delivers notifications when orders are created or updated.

---

## Project structure

```
DineFlow/
├── backend/
│   ├── app.js           # Server entry point
│   ├── config/          # Environment and database setup
│   ├── controllers/     # Request logic
│   ├── middlewares/     # Token verification, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   └── scripts/         # Menu seed script
├── frontend/
│   └── src/
│       ├── pages/       # Application pages
│       ├── components/  # Reusable UI components
│       ├── context/     # Socket and notification providers
│       ├── hooks/       # Custom hooks
│       ├── https/       # API calls
│       ├── redux/       # Store and slices
│       └── utils/       # Helpers, including session storage
└── dineflow-ssr/        # Next.js app
```

---

## Getting started (local)

**Requirements:** Node.js (a current LTS version) and a MongoDB database (local or MongoDB Atlas).

### 1. Clone

```bash
git clone https://github.com/AnanyaBansal-03/DineFlow.git
cd DineFlow
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
FRONTEND_URL=http://localhost:5173
```

```bash
npm run dev
```

Optional: load a sample menu. **This deletes all existing menu items first.**

```bash
node scripts/seedMenuFromConstants.js
```

### 3. Frontend

Open a second terminal in the project folder:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

```bash
npm run dev
```

Open **http://localhost:5173**.

### 4. Create an account

Click **Sign In**, then **Create account**, and choose a role.

- Phone number: 10 digits
- Password: at least 8 characters, with uppercase, lowercase, a number and a special character (`@ $ ! % * ? &`)

---

## Environment variables

| Where | Variable | Purpose |
|---|---|---|
| Backend | `MONGODB_URI` | MongoDB connection string |
| Backend | `JWT_SECRET` | Secret used to sign login tokens |
| Backend | `FRONTEND_URL` | Address of the website |
| Backend | `PORT` | Server port (`8000` locally) |
| Frontend | `VITE_API_URL` | Backend address |

---

## Deployment

- **Frontend:** deployed on Vercel. Set `VITE_API_URL` to the deployed backend address.
- **Backend:** deployed on Render. Set the backend variables above, with `FRONTEND_URL` pointing to the deployed website.

---

## API overview

All routes except register and login require authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/user/register` | Create an account |
| POST | `/api/user/login` | Log in |
| POST | `/api/user/logout` | Log out |
| GET | `/api/user` | Get the logged-in user |
| GET, POST | `/api/order` | List or create orders |
| GET, PUT, DELETE | `/api/order/:id` | View, update or delete an order |
| POST | `/api/order/:id/add-item` | Add an item to an order |
| PUT | `/api/order/:id/decrease-item` | Reduce an item's quantity |
| PUT | `/api/order/:id/payment-method` | Update payment method |
| GET, POST | `/api/table` | List or add tables |
| PUT | `/api/table/:id` | Update a table |
| GET, POST | `/api/menu` | List or add dishes |
| PUT, DELETE | `/api/menu/:id` | Update or delete a dish |
| GET, POST | `/api/category` | List or add categories |
| PUT, DELETE | `/api/category/:id` | Update or delete a category |

---

## Roles at a glance

| Page | Admin | Waiter | Kitchen |
|---|:---:|:---:|:---:|
| Home (`/home`) | ✅ | ✅ | ✅ |
| Orders, Tables, Menu | ✅ | ✅ | ❌ |
| Waiter screen (`/waiter`) | ✅ | ✅ | ❌ |
| Kitchen screen (`/kitchen`) | ✅ | ❌ | ✅ |
| Admin dashboard (`/dashboard`) | ✅ | ❌ | ❌ |