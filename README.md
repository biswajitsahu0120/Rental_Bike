# 🚴 Bike Rental System

A full-stack bike rental web application with separate customer and admin interfaces.

## 🎯 Project Overview

This is a complete bike rental management system built with modern web technologies. Customers can browse bikes, make bookings, and manage their account. Admins can manage bikes, view all bookings, and generate reports.

## ✨ Features

### Customer Features
- Browse available bikes with filters (category, search, price)
- View detailed bike information
- Create bookings with date selection
- View booking history
- Cancel pending bookings
- User registration and authentication

### Admin Features
- Dashboard with statistics and analytics
- Manage bikes (Create, Read, Update, Delete)
- View all bookings with filters
- Update booking status
- Generate date-wise reports
- Revenue tracking

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (access + refresh tokens)
- **Validation**: Zod
- **Password Hashing**: Bcrypt

### Frontend
- **Build Tool**: Vite
- **Framework**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v7
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

## 📁 Project Structure

```
Rental_bike/
├── backend/                 # Node.js + Express backend
│   ├── prisma/             # Database schema & migrations
│   ├── src/
│   │   ├── config/         # Database & app config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Helper functions
│   └── README.md
│
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── api/           # API service layer
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand stores
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # Helper functions
│   │   └── layouts/       # Layout wrappers
│   └── README.md
│
└── requirement_docs/       # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Setup environment variables:**
```bash
cp .env.example .env
```
Edit `.env` and update the `DATABASE_URL` with your PostgreSQL credentials.

4. **Generate Prisma Client:**
```bash
npm run prisma:generate
```

5. **Run database migrations:**
```bash
npm run migrate
```

6. **Seed the database:**
```bash
npm run seed
```
This will create:
- 1 admin user (admin@bikerental.com / Admin@123)
- 1 customer user (customer@example.com / Customer@123)
- 15 sample bikes

7. **Start the development server:**
```bash
npm run dev
```
Backend will run on `http://localhost:3000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Setup environment variables:**
```bash
# .env file should already exist with:
VITE_API_URL=http://localhost:3000/api
```

4. **Start the development server:**
```bash
npm run dev
```
Frontend will run on `http://localhost:5173`

## 🔑 Default Credentials

After seeding the database:

**Admin Account:**
- Email: `admin@bikerental.com`
- Password: `Admin@123`

**Customer Account:**
- Email: `customer@example.com`
- Password: `Customer@123`

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user (protected)

### Bikes
- `GET /api/bikes` - List all bikes (public)
- `GET /api/bikes/:id` - Get bike details
- `GET /api/bikes/search?q=query` - Search bikes
- `POST /api/bikes` - Create bike (admin only)
- `PUT /api/bikes/:id` - Update bike (admin only)
- `DELETE /api/bikes/:id` - Delete bike (admin only)

### Bookings
- `POST /api/bookings` - Create booking (customer)
- `GET /api/bookings/my` - Get user's bookings (customer)
- `GET /api/bookings/:id` - Get booking details
- `PATCH /api/bookings/:id/cancel` - Cancel booking (customer)
- `GET /api/bookings/all` - Get all bookings (admin)
- `PATCH /api/bookings/:id/status` - Update status (admin)
- `GET /api/bookings/date/:date` - Get bookings by date (admin)
- `GET /api/bookings/report` - Date range report (admin)

### Admin
- `GET /api/admin/stats` - Dashboard statistics (admin)
- `GET /api/admin/revenue` - Revenue analytics (admin)

## 🧪 Testing

### Test Backend Endpoints

Use curl or Postman to test the API:

```bash
# Health check
curl http://localhost:3000/health

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bikerental.com","password":"Admin@123"}'

# Get bikes
curl http://localhost:3000/api/bikes
```

### Test Frontend

1. Open browser to `http://localhost:5173`
2. Try logging in with default credentials
3. Test bike browsing and booking features
4. Test admin features with admin account

## 📦 Build for Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serves from dist/ folder
```

## 🚢 Deployment

### Backend Deployment (Render/Railway)
1. Create PostgreSQL database
2. Set environment variables
3. Deploy backend code
4. Run migrations: `npm run migrate:deploy`
5. Seed database: `npm run seed`

### Frontend Deployment (Netlify/Vercel)
1. Build: `npm run build`
2. Set `VITE_API_URL` to production backend URL
3. Deploy `dist` folder
4. Configure redirects for React Router

## 🔒 Security Features

- JWT authentication with access and refresh tokens
- Password hashing with bcrypt
- SQL injection protection (Prisma ORM)
- CORS configuration
- Input validation (Zod)
- Protected routes (frontend & backend)
- Role-based access control

## 📝 Project Status

✅ **Backend**: Production-ready (100% complete)
🚧 **Frontend**: In progress (68% complete)

See [STATUS.md](STATUS.md) for detailed progress.

## 📖 Documentation

- [Backend README](backend/README.md) - Detailed backend documentation
- [Implementation Guide](requirement_docs/IMPLEMENTATION_GUIDE.md) - Development guide
- [Backend Complete](BACKEND_COMPLETE.md) - Backend completion summary

## 🤝 Contributing

This is a learning project. Feel free to fork and modify for your own use.

## 📄 License

ISC

## 👨‍💻 Author

Developed as a full-stack web application project demonstrating modern web development practices.

---

**Happy Coding! 🚴‍♂️**

