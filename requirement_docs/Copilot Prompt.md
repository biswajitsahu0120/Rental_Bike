# Bike Rental System - Specification-Driven Design (SDD)

## 🎯 Project Overview
Build a full-stack bike rental web application with separate customer and admin interfaces. Customers can browse bikes, make bookings, and manage their account. Admins can manage inventory, view all bookings, and generate date-wise reports.

---

## 📋 Tech Stack

### Frontend
- **Framework**: Vite + React 18 + TypeScript
- **Styling**: Tailwind CSS (with custom theme)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod validation
- **Routing**: React Router v7
- **API Calls**: Axios (with interceptors for auth)
- **Build & Deploy**: Vite build → Netlify / Hostinger

### Backend
- **Runtime**: Node.js 18+ (TypeScript)
- **Framework**: Express.js
- **ORM**: Prisma ORM
- **Database**: PostgreSQL
- **Auth**: JWT-based (access + refresh tokens)
- **Validation**: Zod
- **API Docs**: Swagger UI (OpenAPI 3.0)
- **Hosting**: Render / Railway / Hostinger

---

## 🗂️ Database Schema (Prisma)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  CUSTOMER
  ADMIN
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}

enum BikeStatus {
  AVAILABLE
  RENTED
  MAINTENANCE
}

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  firstName     String
  lastName      String
  phone         String
  role          UserRole  @default(CUSTOMER)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  bookings      Booking[]
  refreshTokens RefreshToken[]
}

model RefreshToken {
  id        String   @id @default(uuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
}

model Bike {
  id            String      @id @default(uuid())
  name          String
  brand         String
  model         String
  year          Int
  category      String      // Mountain, Road, Hybrid, Electric, etc.
  pricePerDay   Decimal     @db.Decimal(10, 2)
  description   String      @db.Text
  imageUrl      String
  status        BikeStatus  @default(AVAILABLE)
  features      Json?       // Array of features
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  bookings      Booking[]
}

model Booking {
  id            String        @id @default(uuid())
  userId        String
  bikeId        String
  user          User          @relation(fields: [userId], references: [id])
  bike          Bike          @relation(fields: [bikeId], references: [id])
  startDate     DateTime
  endDate       DateTime
  totalDays     Int
  totalPrice    Decimal       @db.Decimal(10, 2)
  status        BookingStatus @default(PENDING)
  notes         String?       @db.Text
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  @@index([userId])
  @@index([bikeId])
  @@index([startDate, endDate])
  @@index([status])
}
```

---

## 🎨 Frontend Structure

### Pages & Routes

```typescript
// Customer Routes
/                           → Home (Hero + Featured Bikes)
/bikes                      → Browse All Bikes (with filters)
/bikes/:id                  → Bike Detail Page
/booking/:bikeId            → Booking Form
/login                      → Login Page
/register                   → Register Page
/account                    → Customer Dashboard
/account/bookings           → My Bookings
/account/profile            → Edit Profile

// Admin Routes (Protected)
/admin/login                → Admin Login
/admin/dashboard            → Admin Dashboard (Stats Overview)
/admin/bikes                → Manage Bikes (CRUD)
/admin/bikes/new            → Add New Bike
/admin/bikes/:id/edit       → Edit Bike
/admin/bookings             → All Bookings (with filters)
/admin/bookings/:date       → Date-wise Bookings Report
```

### Folder Structure

```
frontend/
├── src/
│   ├── api/
│   │   ├── axios.config.ts          # Axios instance with interceptors
│   │   ├── auth.api.ts
│   │   ├── bikes.api.ts
│   │   └── bookings.api.ts
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── ErrorMessage.tsx
│   │   ├── customer/
│   │   │   ├── BikeCard.tsx
│   │   │   ├── BikeFilters.tsx
│   │   │   ├── BookingForm.tsx
│   │   │   └── BookingCard.tsx
│   │   └── admin/
│   │       ├── BikeTable.tsx
│   │       ├── BookingTable.tsx
│   │       ├── StatsCard.tsx
│   │       └── DateRangePicker.tsx
│   ├── pages/
│   │   ├── customer/
│   │   │   ├── Home.tsx
│   │   │   ├── BikesPage.tsx
│   │   │   ├── BikeDetailPage.tsx
│   │   │   ├── BookingPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── account/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── MyBookings.tsx
│   │   │       └── Profile.tsx
│   │   └── admin/
│   │       ├── AdminLogin.tsx
│   │       ├── Dashboard.tsx
│   │       ├── BikesManagement.tsx
│   │       ├── BikeForm.tsx
│   │       └── BookingsManagement.tsx
│   ├── store/
│   │   ├── authStore.ts              # Zustand store for auth
│   │   ├── bikeStore.ts
│   │   └── bookingStore.ts
│   ├── types/
│   │   └── index.ts                  # TypeScript interfaces
│   ├── utils/
│   │   ├── validators.ts             # Zod schemas
│   │   ├── dateHelpers.ts
│   │   └── formatters.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useDebounce.ts
│   ├── layouts/
│   │   ├── CustomerLayout.tsx
│   │   └── AdminLayout.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   └── bikes/                        # Bike images
├── .env.example
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 🔧 Backend Structure

### API Endpoints

#### Authentication
```
POST   /api/auth/register           → Register new customer
POST   /api/auth/login              → Login (customer/admin)
POST   /api/auth/refresh            → Refresh access token
POST   /api/auth/logout             → Logout (invalidate refresh token)
GET    /api/auth/me                 → Get current user
```

#### Bikes (Public + Admin)
```
GET    /api/bikes                   → List all available bikes (public)
GET    /api/bikes/:id               → Get bike details (public)
POST   /api/bikes                   → Create bike (admin only)
PUT    /api/bikes/:id               → Update bike (admin only)
DELETE /api/bikes/:id               → Delete bike (admin only)
GET    /api/bikes/search?q=...      → Search bikes (public)
```

#### Bookings
```
POST   /api/bookings                → Create booking (customer)
GET    /api/bookings/my             → Get customer's bookings (customer)
GET    /api/bookings/:id            → Get booking details (customer/admin)
PATCH  /api/bookings/:id/cancel     → Cancel booking (customer)
GET    /api/bookings                → Get all bookings (admin only)
PATCH  /api/bookings/:id/status     → Update booking status (admin)
GET    /api/bookings/date/:date     → Get bookings by date (admin)
GET    /api/bookings/report?start=...&end=... → Date-range report (admin)
```

#### Admin Dashboard
```
GET    /api/admin/stats             → Dashboard statistics (admin)
GET    /api/admin/revenue           → Revenue analytics (admin)
```

### Folder Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts              # Prisma client
│   │   └── swagger.ts               # Swagger setup
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── bikes.controller.ts
│   │   ├── bookings.controller.ts
│   │   └── admin.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts       # JWT verification
│   │   ├── admin.middleware.ts      # Admin role check
│   │   ├── validate.middleware.ts   # Zod validation
│   │   └── errorHandler.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── bikes.routes.ts
│   │   ├── bookings.routes.ts
│   │   └── admin.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── bikes.service.ts
│   │   ├── bookings.service.ts
│   │   └── admin.service.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── jwt.utils.ts
│   │   ├── password.utils.ts
│   │   └── validators.ts            # Zod schemas
│   ├── app.ts                       # Express app setup
│   └── server.ts                    # Server entry point
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts                      # Seed data (bikes + admin)
├── .env.example
├── tsconfig.json
└── package.json
```

---

## 🎨 UI/UX Requirements

### Design System (Tailwind Config)

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        secondary: {
          500: '#64748b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
}
```

### Key Components

#### 1. Navbar (Customer)
- Logo (left)
- Navigation: Home, Bikes, My Bookings
- User menu (right): Login / Account dropdown
- Responsive mobile menu

#### 2. Bike Card
- Bike image (aspect-ratio 16:9)
- Bike name, brand, model
- Price per day
- Category badge
- Status indicator
- "View Details" button

#### 3. Bike Filters
- Search by name
- Filter by category (dropdown)
- Filter by price range (slider)
- Sort by: Price (low/high), Name (A-Z)

#### 4. Booking Form
- Date range picker (start date, end date)
- Auto-calculate total days & price
- Customer notes (textarea)
- Validation: No past dates, end > start
- Submit button

#### 5. Admin Dashboard
- Stats cards: Total Bookings, Active Rentals, Available Bikes, Revenue (This Month)
- Recent bookings table (last 10)
- Quick actions: Add Bike, View All Bookings

#### 6. Admin Bookings Table
- Columns: ID, Customer, Bike, Start Date, End Date, Status, Total Price, Actions
- Filters: Status, Date range
- Actions: View, Update Status (Confirm/Cancel)
- Export to CSV button

---

## 🔐 Authentication Flow

### JWT Strategy
- **Access Token**: Short-lived (15 min), stored in memory
- **Refresh Token**: Long-lived (7 days), stored in httpOnly cookie
- Auto-refresh access token when expired

### Customer Flow
1. Register → Email, Password, Name, Phone
2. Login → Returns access + refresh tokens
3. Protected routes check JWT validity
4. Logout → Clear tokens, invalidate refresh token in DB

### Admin Flow
- Admins created via seed script (not public registration)
- Same JWT flow, but `role: ADMIN`
- Admin routes protected by role check middleware

---

## ✅ Validation Rules (Zod)

### Registration
```typescript
{
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/),
}
```

### Booking
```typescript
{
  bikeId: z.string().uuid(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  notes: z.string().max(500).optional(),
}
// Custom validation: endDate > startDate, startDate >= today
```

### Bike (Admin)
```typescript
{
  name: z.string().min(3).max(100),
  brand: z.string().min(2),
  model: z.string().min(2),
  year: z.number().min(2000).max(new Date().getFullYear() + 1),
  category: z.enum(['Mountain', 'Road', 'Hybrid', 'Electric', 'City']),
  pricePerDay: z.number().positive().max(10000),
  description: z.string().min(20).max(1000),
  imageUrl: z.string().url(),
  features: z.array(z.string()).optional(),
}
```

---

## 📊 Admin Features

### 1. Dashboard Statistics
- Total bookings (all time)
- Active rentals (current)
- Available bikes count
- Total revenue (this month)
- Charts: Bookings per month (last 6 months)

### 2. Date-wise Booking Report
- Filter: Select date or date range
- Display all bookings for selected date(s)
- Show: Customer name, Bike, Start/End dates, Status
- Export to CSV

### 3. Bike Management (CRUD)
- List all bikes (table view)
- Add new bike (form with image upload URL)
- Edit bike details
- Delete bike (soft delete - set status to MAINTENANCE)
- Bulk actions: Change status (Available/Maintenance)

### 4. Booking Management
- View all bookings (with filters)
- Update booking status (Pending → Confirmed → Completed)
- Cancel bookings
- Search by customer name/email

---

## 🚀 Deployment Strategy

### Frontend (Netlify)
```bash
# Build command
npm run build

# Publish directory
dist

# Environment variables
VITE_API_URL=https://your-backend.render.com/api
```

### Backend (Render/Railway)
```bash
# Build command
npm run build

# Start command
npm run start

# Environment variables
DATABASE_URL=postgresql://...
JWT_SECRET=<random_string>
JWT_REFRESH_SECRET=<random_string>
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://your-frontend.netlify.app
```

### Database (PostgreSQL)
- Use managed PostgreSQL (Render, Railway, or Neon)
- Run migrations: `npx prisma migrate deploy`
- Seed database: `npm run seed`

---

## 🧪 Testing Requirements

### Frontend
- Unit tests: Components (Vitest + React Testing Library)
- E2E tests: User flows (Playwright)
- Test cases: Login, Booking flow, Admin CRUD

### Backend
- Unit tests: Services (Jest)
- Integration tests: API endpoints (Supertest)
- Test cases: Auth, Booking validation, Admin permissions

---

## 📦 Seed Data

### Admin User
```json
{
  "email": "admin@bikerental.com",
  "password": "Admin@123",
  "firstName": "Admin",
  "lastName": "User",
  "phone": "+1234567890",
  "role": "ADMIN"
}
```

### Sample Bikes (10-15 bikes)
```json
[
  {
    "name": "Mountain Explorer 5000",
    "brand": "Trek",
    "model": "X-Caliber 9",
    "year": 2024,
    "category": "Mountain",
    "pricePerDay": 45.00,
    "description": "High-performance mountain bike with 29\" wheels...",
    "imageUrl": "https://example.com/bike1.jpg",
    "features": ["29\" wheels", "Carbon frame", "Hydraulic disc brakes"]
  },
  // ... more bikes
]
```

---

## 🎯 MVP Features (Phase 1)

### Customer Side
✅ Browse bikes with filters
✅ View bike details
✅ Create booking (select dates)
✅ View my bookings
✅ Cancel booking
✅ User authentication (register/login)

### Admin Side
✅ View dashboard with stats
✅ Manage bikes (CRUD)
✅ View all bookings
✅ Update booking status
✅ Date-wise booking report

---

## 🔮 Future Enhancements (Phase 2)
- Payment integration (Stripe/Razorpay)
- Email notifications (booking confirmation)
- Reviews & ratings
- Multi-location support
- Real-time availability calendar
- Image upload (Cloudinary)
- Advanced analytics dashboard

---

## 📚 Documentation Requirements

### README.md
- Project overview
- Tech stack
- Setup instructions (frontend + backend)
- Environment variables
- Running migrations & seeds
- Deployment guide

### API Documentation
- Swagger UI at `/api-docs`
- Auto-generated from JSDoc comments
- Include request/response examples

### Code Comments
- JSDoc for all public functions
- Complex logic explanations
- TypeScript types for all interfaces

---

## ⚠️ Critical Notes

1. **No Payment Integration**: Skip payment gateway in MVP
2. **Date Validation**: Prevent double bookings (check bike availability)
3. **Image Handling**: Use image URLs (no file upload in MVP)
4. **Security**:
    - Hash passwords (bcrypt)
    - Validate all inputs (Zod)
    - Use parameterized queries (Prisma handles this)
    - CORS configuration for frontend URL
5. **Error Handling**:
    - Consistent error responses
    - User-friendly error messages
    - Backend logs for debugging

---

## 🎨 Responsive Design Breakpoints
- Mobile: 640px
- Tablet: 768px
- Desktop: 1024px+

All pages must be fully responsive with mobile-first approach.

---

## 📝 Git Workflow
- Main branch: `main` (production)
- Development branch: `develop`
- Feature branches: `feature/bike-listing`, `feature/admin-dashboard`
- Commit convention: Conventional Commits (feat, fix, docs, etc.)

---

## 🏁 Success Criteria
- ✅ Customer can browse and book bikes without errors
- ✅ Admin can manage bikes and view bookings
- ✅ All forms have proper validation
- ✅ Responsive design works on mobile/tablet/desktop
- ✅ Authentication works correctly (JWT)
- ✅ Date-wise booking report generates correctly
- ✅ No console errors in production
- ✅ API response time < 500ms (90th percentile)

---

## END OF SDD

**This specification is complete and ready for GitHub Copilot implementation.**