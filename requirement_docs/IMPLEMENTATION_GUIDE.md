## Role & Context
You are a senior full-stack developer building a **production-ready Bike Rental System** from scratch. Follow the Specification-Driven Design (SDD) document exactly as provided.

---
Replica of the web side url: https://trials.vevs.website/web-demo/1/bike-atv-rental-website/account.html

Note: don't use any payment integration

## 🎯 Project Goal
Build a complete bike rental web application with:
1. **Customer Interface**: Browse bikes, create bookings, manage account
2. **Admin Interface**: Manage bikes, view all bookings, generate date-wise reports
3. **No payment integration** (as per requirements)
4. **Modern tech stack** with TypeScript, React, and PostgreSQL

---

## 📋 Implementation Instructions

### Phase 1: Backend Setup (Do This First)

#### Step 1.1: Initialize Backend Project
```bash
mkdir bike-rental-backend && cd bike-rental-backend
npm init -y
npm install express prisma @prisma/client cors dotenv bcryptjs jsonwebtoken zod
npm install -D typescript @types/node @types/express @types/bcryptjs @types/jsonwebtoken ts-node-dev
npx tsc --init
```

**Generate:**
- `tsconfig.json` with strict mode enabled
- `package.json` with scripts: `dev`, `build`, `start`, `migrate`, `seed`
- `.env.example` with all required environment variables

#### Step 1.2: Setup Prisma
```bash
npx prisma init
```

**Tasks:**
1. Copy the exact Prisma schema from the SDD document
2. Configure PostgreSQL connection string in `.env`
3. Generate Prisma Client: `npx prisma generate`
4. Create initial migration: `npx prisma migrate dev --name init`
5. Create `prisma/seed.ts` with:
    - 1 admin user (credentials from SDD)
    - 15 sample bikes with realistic data

#### Step 1.3: Build Backend Architecture
Create the following structure **exactly as shown in SDD**:

```
src/
├── config/
│   ├── database.ts          # Export Prisma client singleton
│   └── swagger.ts           # Swagger/OpenAPI setup
├── controllers/             # Request handlers
├── middleware/              # Auth, validation, error handling
├── routes/                  # Express routes
├── services/                # Business logic
├── types/                   # TypeScript interfaces
├── utils/                   # Helpers (JWT, password hashing, validators)
├── app.ts                   # Express app configuration
└── server.ts                # Server entry point
```

**Critical Implementation Details:**

**JWT Authentication:**
- Access token: 15 minutes expiry
- Refresh token: 7 days expiry, stored in httpOnly cookie
- Implement token refresh endpoint
- Middleware: `authMiddleware.ts` to verify JWT
- Middleware: `adminMiddleware.ts` to check admin role

**Password Security:**
- Use bcrypt with salt rounds = 10
- Never store plain passwords

**Validation:**
- Use Zod schemas from SDD document
- Validate all request bodies/params
- Return 400 with clear error messages

**Error Handling:**
- Global error handler middleware
- Consistent error response format:
  ```json
  {
    "success": false,
    "error": "Error message",
    "details": [] // Optional validation errors
  }
  ```

#### Step 1.4: Implement All API Endpoints
Implement **every endpoint** listed in the SDD document:

**Authentication APIs** (`/api/auth/*`):
- POST `/register` - Hash password, create user, return tokens
- POST `/login` - Verify credentials, return tokens
- POST `/refresh` - Validate refresh token, issue new access token
- POST `/logout` - Invalidate refresh token
- GET `/me` - Return current user (requires auth)

**Bikes APIs** (`/api/bikes/*`):
- GET `/` - List all bikes (public, filter by status=AVAILABLE)
- GET `/:id` - Get single bike details
- POST `/` - Create bike (admin only)
- PUT `/:id` - Update bike (admin only)
- DELETE `/:id` - Soft delete bike (set status=MAINTENANCE)
- GET `/search?q=term` - Search bikes by name/brand/model

**Bookings APIs** (`/api/bookings/*`):
- POST `/` - Create booking with validation:
    - Check bike availability
    - Validate dates (no overlap with existing bookings)
    - Calculate totalDays and totalPrice
- GET `/my` - Get logged-in customer's bookings
- GET `/:id` - Get single booking
- PATCH `/:id/cancel` - Cancel booking (customer only, if status=PENDING)
- GET `/` - Get all bookings (admin only, with filters)
- PATCH `/:id/status` - Update booking status (admin only)
- GET `/date/:date` - Get bookings for specific date (admin)
- GET `/report?start=...&end=...` - Date range report (admin)

**Admin APIs** (`/api/admin/*`):
- GET `/stats` - Dashboard statistics:
    - Total bookings count
    - Active rentals (status=CONFIRMED, endDate >= today)
    - Available bikes count
    - Revenue this month
- GET `/revenue` - Revenue analytics (optional for MVP)

**Important Business Logic:**
1. **Booking Validation:**
   ```typescript
   // Check for date conflicts
   const conflictingBookings = await prisma.booking.findMany({
     where: {
       bikeId,
       status: { in: ['PENDING', 'CONFIRMED'] },
       OR: [
         { startDate: { lte: endDate }, endDate: { gte: startDate } }
       ]
     }
   });
   if (conflictingBookings.length > 0) throw new Error('Bike not available');
   ```

2. **Total Price Calculation:**
   ```typescript
   const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
   const totalPrice = bike.pricePerDay * totalDays;
   ```

#### Step 1.5: Add Swagger Documentation
- Install `swagger-ui-express` and `swagger-jsdoc`
- Create OpenAPI specification
- Serve at `/api-docs`
- Document all endpoints with examples

#### Step 1.6: CORS Configuration
```typescript
// Allow frontend origin
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
```

---

### Phase 2: Frontend Setup

#### Step 2.1: Initialize Frontend Project
```bash
npm create vite@latest bike-rental-frontend -- --template react-ts
cd bike-rental-frontend
npm install
npm install react-router-dom@7 zustand react-hook-form zod @hookform/resolvers axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Configure Tailwind** with custom theme from SDD (primary colors, fonts)

#### Step 2.2: Setup Project Structure
Create **exact folder structure** from SDD:
```
src/
├── api/                 # API calls
├── components/          # Reusable components
│   ├── common/
│   ├── customer/
│   └── admin/
├── pages/              # Page components
│   ├── customer/
│   └── admin/
├── store/              # Zustand stores
├── types/              # TypeScript types
├── utils/              # Helpers
├── hooks/              # Custom hooks
├── layouts/            # Layout wrappers
├── App.tsx
└── main.tsx
```

#### Step 2.3: Setup Axios Configuration
```typescript
// api/axios.config.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true, // For cookies
});

// Request interceptor - Add access token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      try {
        await refreshAccessToken();
        return api(error.config);
      } catch {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

#### Step 2.4: Setup Zustand Stores

**Auth Store:**
```typescript
// store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        set({ user: data.user, accessToken: data.accessToken });
      },
      logout: async () => {
        await api.post('/auth/logout');
        set({ user: null, accessToken: null });
      },
      refreshToken: async () => {
        const { data } = await api.post('/auth/refresh');
        set({ accessToken: data.accessToken });
      },
    }),
    { name: 'auth-storage' }
  )
);
```

**Bike Store** and **Booking Store** - Similar pattern for state management

#### Step 2.5: Implement React Router v7
```typescript
// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Routes */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="bikes" element={<BikesPage />} />
          <Route path="bikes/:id" element={<BikeDetailPage />} />
          <Route path="booking/:bikeId" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
          <Route path="account" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="account/bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="login" element={<AdminLogin />} />
          <Route path="dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="bikes" element={<AdminRoute><BikesManagement /></AdminRoute>} />
          <Route path="bookings" element={<AdminRoute><BookingsManagement /></AdminRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### Step 2.6: Build All Pages & Components

**Key Components to Build:**

1. **Navbar** (Customer)
    - Responsive design
    - Logo on left
    - Navigation links: Home, Bikes, My Bookings
    - User menu: Login button OR user dropdown (Profile, Logout)
    - Mobile hamburger menu

2. **BikeCard**
    - Image with aspect-ratio-video class
    - Bike name, brand, model
    - Price badge: `₹{price}/day`
    - Category badge with color coding
    - Status indicator (Available/Rented)
    - "View Details" button

3. **BikeFilters**
    - Search input (debounced)
    - Category dropdown
    - Price range slider (use HTML range input)
    - Sort dropdown

4. **BookingForm**
    - React Hook Form with Zod validation
    - Date inputs (startDate, endDate)
    - Auto-calculate totalDays when dates change
    - Display totalPrice
    - Notes textarea
    - Submit button with loading state

5. **Admin Dashboard**
    - 4 stats cards in grid
    - Recent bookings table
    - Charts (optional for MVP, use recharts if implementing)

6. **Admin Bookings Table**
    - Data table with pagination
    - Filters: Status dropdown, date range picker
    - Actions column: View, Update Status, Cancel
    - Search bar

**Form Validation Examples:**
```typescript
// Registration form schema
const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[0-9]/, 'Must contain number'),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number'),
});
```

#### Step 2.7: Responsive Design
**Mobile-first approach:**
- Use Tailwind responsive classes: `sm:`, `md:`, `lg:`
- Stack cards vertically on mobile
- Collapsible filters on mobile
- Hamburger menu for navigation
- Full-width forms on mobile

---

### Phase 3: Integration & Testing

#### Step 3.1: Connect Frontend to Backend
1. Set `VITE_API_URL` in `.env`
2. Test all API calls
3. Handle loading states (spinners)
4. Handle error states (error messages)
5. Add success notifications (toast library optional)

#### Step 3.2: End-to-End Testing
Test these user flows:
1. **Registration → Login → Browse Bikes → Book Bike**
2. **View My Bookings → Cancel Booking**
3. **Admin Login → Add Bike → View Bookings → Update Status**
4. **Admin Date-wise Report**

#### Step 3.3: Error Handling
- Network errors: Show "Unable to connect" message
- 401 errors: Redirect to login
- 403 errors: Show "Access denied"
- 400 errors: Display validation errors
- 500 errors: Show "Something went wrong"

---

### Phase 4: Deployment

#### Step 4.1: Backend Deployment (Render/Railway)
1. Create PostgreSQL database
2. Set environment variables
3. Deploy backend
4. Run migrations: `npx prisma migrate deploy`
5. Seed database: `npm run seed`
6. Test API endpoints

#### Step 4.2: Frontend Deployment (Netlify)
1. Build: `npm run build`
2. Set `VITE_API_URL` to production backend URL
3. Deploy `dist` folder
4. Configure redirects for React Router:
   ```toml
   # netlify.toml
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

---

## 🎯 Implementation Checklist

### Backend ✅
- [ ] Prisma schema setup with all models
- [ ] Database migrations created
- [ ] Seed script with admin + 15 bikes
- [ ] All auth endpoints working (register, login, refresh, logout)
- [ ] All bike endpoints (CRUD + search)
- [ ] All booking endpoints with validation
- [ ] Admin endpoints (stats, date-wise reports)
- [ ] JWT authentication middleware
- [ ] Admin role middleware
- [ ] Zod validation middleware
- [ ] Global error handler
- [ ] CORS configuration
- [ ] Swagger documentation
- [ ] Environment variables documented

### Frontend ✅
- [ ] Vite + React + TypeScript setup
- [ ] Tailwind CSS configured
- [ ] React Router v7 setup
- [ ] Zustand stores (auth, bikes, bookings)
- [ ] Axios configuration with interceptors
- [ ] All customer pages (Home, Bikes, Booking, Account)
- [ ] All admin pages (Dashboard, Bikes, Bookings)
- [ ] Protected routes (customer + admin)
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Form validation with React Hook Form + Zod
- [ ] Loading states for all API calls
- [ ] Error handling for all API calls
- [ ] Customer navbar with user menu
- [ ] Admin navbar
- [ ] BikeCard component
- [ ] BikeFilters component
- [ ] BookingForm component
- [ ] Admin stats cards
- [ ] Admin bookings table with filters

### Testing ✅
- [ ] Can register new customer
- [ ] Can login as customer
- [ ] Can browse and filter bikes
- [ ] Can create booking
- [ ] Can view my bookings
- [ ] Can cancel booking
- [ ] Can login as admin
- [ ] Admin can add/edit/delete bikes
- [ ] Admin can view all bookings
- [ ] Admin can filter bookings by date
- [ ] Admin can update booking status
- [ ] JWT refresh works automatically
- [ ] Logout works correctly

### Deployment ✅
- [ ] PostgreSQL database created
- [ ] Backend deployed and accessible
- [ ] Migrations run successfully
- [ ] Seed data populated
- [ ] Frontend deployed
- [ ] Frontend can connect to backend
- [ ] CORS configured correctly
- [ ] Environment variables set

---

## 💡 Critical Implementation Tips

### 1. Date Handling
```typescript
// Always use ISO strings for dates
const startDate = new Date(formData.startDate).toISOString();

// Calculate days difference
const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
```

### 2. Protected Routes
```typescript
// ProtectedRoute.tsx
const ProtectedRoute = ({ children }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" />;
  return children;
};

// AdminRoute.tsx
const AdminRoute = ({ children }) => {
  const { user } = useAuthStore();
  if (!user || user.role !== 'ADMIN') return <Navigate to="/" />;
  return children;
};
```

### 3. Booking Availability Check
```typescript
// Backend service
async checkAvailability(bikeId: string, startDate: Date, endDate: Date) {
  const conflicts = await prisma.booking.findMany({
    where: {
      bikeId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      OR: [
        {
          AND: [
            { startDate: { lte: endDate } },
            { endDate: { gte: startDate } }
          ]
        }
      ]
    }
  });
  return conflicts.length === 0;
}
```

### 4. Image Handling (MVP)
```typescript
// Use placeholder images or external URLs
const defaultBikeImage = 'https://images.unsplash.com/photo-bike-mountain';

// Or use CDN links
imageUrl: 'https://cdn.example.com/bikes/bike-1.jpg'
```

### 5. Admin Stats Calculation
```typescript
// Get revenue for current month
const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

const bookings = await prisma.booking.findMany({
  where: {
    createdAt: { gte: startOfMonth, lte: endOfMonth },
    status: 'COMPLETED'
  }
});

const revenue = bookings.reduce((sum, b) => sum + Number(b.totalPrice), 0);
```

---

## 🚨 Common Pitfalls to Avoid

1. **❌ Don't store JWT in localStorage** → Use httpOnly cookies for refresh tokens
2. **❌ Don't skip validation** → Validate all inputs on both frontend and backend
3. **❌ Don't allow double bookings** → Check availability before confirming
4. **❌ Don't expose admin routes** → Always check user role in middleware
5. **❌ Don't forget error handling** → Wrap all API calls in try-catch
6. **❌ Don't hardcode URLs** → Use environment variables
7. **❌ Don't commit `.env` files** → Use `.env.example` instead
8. **❌ Don't skip seed data** → Populate database for testing

---

## 📚 Documentation Requirements

1. **README.md** for both frontend and backend:
    - Project description
    - Setup instructions
    - Environment variables
    - Running the app
    - Deployment guide

2. **API Documentation**:
    - Use Swagger UI
    - Document all endpoints
    - Include request/response examples

3. **Code Comments**:
    - Add JSDoc for complex functions
    - Explain business logic
    - Document validation rules

---

## 🎬 Final Instructions

1. **Start with backend** - Get API working first
2. **Test each feature** - Don't move forward without testing
3. **Follow SDD exactly** - Don't skip any endpoints or features
4. **Use TypeScript strictly** - No `any` types
5. **Make it responsive** - Test on mobile/tablet/desktop
6. **Handle errors gracefully** - Show user-friendly messages
7. **Optimize performance** - Use debouncing, pagination
8. **Keep it simple** - MVP first, enhancements later

**When complete, the application should:**
✅ Allow customers to browse and book bikes
✅ Allow admins to manage bikes and bookings
✅ Have proper authentication and authorization
✅ Work on all devices (responsive)
✅ Have no console errors
✅ Be ready for production deployment

---

## 🆘 Need Help?
Refer back to the SDD document for:
- Exact database schema
- API endpoint specifications
- Validation rules
- Component requirements
- Styling guidelines

---


**END OF PROMPT - Ready for GitHub Copilot Implementation**

