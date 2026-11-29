🍴 DineFlow

DineFlow is a restaurant Point of Sale (POS) system built with the MERN stack. It lets admins, waiters and kitchen staff manage tables, orders and billing, with live updates through Socket.IO.

Features
Role-based access for Admin, Waiter and Kitchen staff
Persistent login: users stay signed in for up to 30 days, until they log out
Personalised landing page: signed-in users see a Dashboard button and their initials
Table management: add tables and track their status
Order management: create orders, change item quantities and update order status
Kitchen screen for handling incoming orders
Real-time notifications for new and updated orders
Menu management: add categories and dishes
Billing and invoices, with a simulated payment screen (no real money is processed)
Admin dashboard with order and revenue metrics
Search across orders, tables and menu items (desktop)
Tech Stack
Layer	Technologies
Frontend	React, Vite, Redux Toolkit, TanStack Query, React Router, Tailwind CSS, Axios
Backend	Node.js, Express
Database	MongoDB with Mongoose
Authentication	JSON Web Tokens (JWT), bcrypt
Real-time	Socket.IO
Deployment	Vercel (frontend), Render (backend)
Authentication Flow
Situation	Result
First visit or logged out	Landing page shows Sign In
After login	User is taken to the page for their role
Website reopened while logged in	Landing page shows Dashboard and the user's initials
Dashboard clicked	Opens the role's page without another login
Logout	Saved session is cleared and the landing page opens
Session expired	User has to log in again
Roles and Access
Page	Admin	Waiter	Kitchen
Home (/home)	✅	✅	✅
Orders, Tables, Menu	✅	✅	❌
Waiter screen (/waiter)	✅	✅	❌
Kitchen screen (/kitchen)	✅	❌	✅
Admin dashboard (/dashboard)	✅	❌	❌

After login, Admin opens /home, Waiter opens /waiter and Kitchen opens /kitchen.

Project Structure
DineFlow/
├── backend/
│   ├── config/          # Environment and database setup
│   ├── controllers/     # Request logic
│   ├── middlewares/     # Token verification, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── scripts/         # Menu seed script
│   └── app.js           # Server entry point
├── frontend/
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── context/     # Socket and notification providers
│       ├── hooks/       # Custom hooks
│       ├── https/       # API calls
│       ├── pages/       # Application pages
│       ├── redux/       # Store and slices
│       └── utils/       # Helpers, including session storage
└── dineflow-ssr/        # Next.js app
Getting Started
Prerequisites
Node.js (a current LTS version)
MongoDB, either local or MongoDB Atlas
1. Clone the repository
bash
git clone https://github.com/AnanyaBansal-03/DineFlow.git
cd DineFlow
2. Set up the backend
bash
cd backend
npm install

Create backend/.env:

env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
FRONTEND_URL=http://localhost:5173

Start the server:

bash
npm run dev

Optional: load a sample menu. This deletes all existing menu items first.

bash
node scripts/seedMenuFromConstants.js
3. Set up the frontend

Open a second terminal in the project folder:

bash
cd frontend
npm install

Create frontend/.env.local:

env
VITE_API_URL=http://localhost:8000

Start the app:

bash
npm run dev

Open http://localhost:5173.

4. Create an account

Click Sign In, then Create account, and choose a role. The phone number must have 10 digits. The password needs at least 8 characters with uppercase, lowercase, a number and a special character (@ $ ! % * ? &).

API Overview

All routes except register and login require authentication.

Method	Endpoint	Purpose
POST	/api/user/register	Create an account
POST	/api/user/login	Log in
POST	/api/user/logout	Log out
GET	/api/user	Get the logged-in user
GET, POST	/api/order	List or create orders
GET, PUT, DELETE	/api/order/:id	View, update or delete an order
POST	/api/order/:id/add-item	Add an item to an order
PUT	/api/order/:id/decrease-item	Reduce an item's quantity
PUT	/api/order/:id/payment-method	Update payment method
GET, POST	/api/table	List or add tables
PUT	/api/table/:id	Update a table
GET, POST	/api/menu	List or add dishes
PUT, DELETE	/api/menu/:id	Update or delete a dish
GET, POST	/api/category	List or add categories
PUT, DELETE	/api/category/:id	Update or delete a category