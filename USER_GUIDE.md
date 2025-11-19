# 🎯 USER GUIDE - Bike Rental System

## 🌐 Access Points

**Frontend Application:** http://localhost:5173  
**Backend API:** http://localhost:3000

---

## 👥 User Journeys

### 🛒 CUSTOMER JOURNEY (Complete Flow)

#### Step 1: Visit Homepage
1. Open http://localhost:5173
2. You'll see:
   - Hero section with "Find Your Perfect Ride"
   - Browse Bikes button
   - Featured bikes
   - Category cards (200cc, 150cc, Scooty, Electric)

#### Step 2: Browse Available Bikes
1. Click "Browse Bikes" or navigate to `/bikes`
2. You'll see 15 bikes displayed in grid layout
3. Filter options:
   - All Categories
   - Bike 200cc (3 bikes)
   - Bike 150cc (4 bikes)
   - Scooty (4 bikes)
   - Electric (2 bikes)
   - Other (2 bikes)
4. Each bike card shows:
   - Image
   - Name & Model
   - Category badge
   - Daily/Weekly/Monthly rates
   - "View Details" and "Book Now" buttons

#### Step 3: View Bike Details
1. Click "View Details" on any bike
2. See complete information:
   - Large bike image
   - Specifications (Engine, Fuel Type, Condition)
   - Registration details
   - Rental pricing breakdown
   - Availability status
3. Click "Book This Bike" button

#### Step 4: Register Account (First Time)
1. You'll be redirected to `/register`
2. Fill in the registration form:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Phone: 9876543210
   - Password: Must have:
     - 8+ characters
     - Uppercase letter
     - Lowercase letter
     - Number
     - Special character
   - Confirm Password
3. Watch the password strength meter (Weak/Medium/Strong)
4. Click "Create Account"
5. You'll be automatically logged in

#### Step 5: Create Booking
1. After login, you're on the booking page
2. Select rental period:
   - Start Date: Choose from calendar
   - End Date: Choose from calendar
3. Watch auto-calculation:
   - Total days
   - Rate type (daily/weekly/monthly)
   - Total price
4. Add special notes (optional)
5. Review booking summary
6. Click "Confirm Booking"
7. Success! Redirected to "My Bookings"

#### Step 6: Manage Your Bookings
1. Navigate to "My Bookings" from navbar
2. See all your bookings:
   - Bike details
   - Booking dates
   - Status (Pending/Confirmed/Completed)
   - Total amount
3. For pending bookings:
   - Click "Cancel Booking" if needed
   - Click "View Bike" to see details

#### Step 7: Customer Dashboard
1. Click on your name in navbar → "Dashboard"
2. View your statistics:
   - Total Bookings
   - Active Rentals
   - Completed Bookings
   - Total Spent
3. See profile information
4. Recent bookings list
5. Quick action buttons

---

### 🔧 ADMIN JOURNEY (Complete Flow)

#### Step 1: Admin Login
1. Visit http://localhost:5173/admin/login
2. Enter admin credentials:
   - Email: `admin@bikerental.com`
   - Password: `Admin@123`
3. Click "Sign in to Admin Portal"
4. Redirected to Admin Dashboard

#### Step 2: Admin Dashboard
1. View overview statistics:
   - Total Bookings: Count
   - Active Rentals: Current
   - Available Bikes: In stock
   - Total Revenue: ₹ amount
2. See recent bookings table
3. Quick action buttons:
   - Manage Bikes
   - Manage Bookings
   - View Website

#### Step 3: Manage Bikes
1. Click "Manage Bikes" or navigate to `/admin/bikes`
2. See all bikes in data table
3. **Add New Bike:**
   - Click "+ Add New Bike"
   - Fill form:
     - Name: Honda Activa 7G
     - Model: Activa 7G
     - Category: Scooty
     - Engine CC: 109.51cc
     - Registration No: DL15AB1234
     - Registration Date: 2024-01-15
     - Fuel Type: Petrol
     - Condition: Excellent
     - Daily Rent: 450
     - Weekly Rent: 2800
     - Monthly Rent: 9500
     - Image URL: (optional)
   - Click "Create"
4. **Edit Bike:**
   - Click "Edit" on any bike
   - Update fields
   - Click "Update"
5. **Delete Bike:**
   - Click "Delete"
   - Confirm deletion
   - Bike marked as unavailable

#### Step 4: Manage Bookings
1. Click "Manage Bookings" or navigate to `/admin/bookings`
2. View statistics cards:
   - All Bookings
   - Pending
   - Confirmed
   - Completed
   - Cancelled
3. **Filter bookings:**
   - Click on any stat card to filter
4. **Update booking status:**
   - For Pending → Click "Confirm"
   - For Confirmed → Click "Complete"
   - For any status → Click "Cancel"
5. **View details:**
   - Customer name and email
   - Bike details
   - Rental period
   - Total amount
   - Special notes

#### Step 5: View Reports & Analytics
1. Check summary section at bottom
2. See totals:
   - Total bookings in current filter
   - Total days booked
   - Total revenue generated

---

## 🎯 Common Tasks

### For Customers

#### Change Password
1. Login to account
2. Go to Dashboard
3. (Feature can be added: Profile → Change Password)

#### View Booking History
1. Navigate to "My Bookings"
2. See all past, current, and cancelled bookings

#### Search for Specific Bike
1. Go to Browse Bikes
2. Use search bar (future enhancement)
3. Or filter by category

#### Cancel a Booking
1. Go to "My Bookings"
2. Find the booking (must be Pending status)
3. Click "Cancel Booking"
4. Confirm cancellation

---

### For Admins

#### Check Today's Bookings
1. Go to Admin Dashboard
2. View recent bookings table
3. Or go to Bookings Management
4. Filter by date (if needed)

#### See Revenue
1. Admin Dashboard shows total revenue
2. Bookings Management shows revenue per filter

#### Mark Booking as Complete
1. Go to Bookings Management
2. Find confirmed booking with passed end date
3. Click "Complete"

#### Handle Customer Inquiry
1. View all bookings
2. Find customer's booking
3. Check notes field
4. Update status as needed

---

## 🎨 UI Features Guide

### Navigation Bar (Customer)
- **Logo** - Click to go home
- **Home** - Homepage
- **Bikes** - Browse all bikes
- **My Bookings** - View bookings (if logged in)
- **User Menu** - Dropdown with:
  - Dashboard
  - Profile (future)
  - Logout
- **Login/Sign Up** - If not logged in

### Navigation Bar (Admin)
- Separate admin interface
- Back to Dashboard
- Logout option

### Status Badges
- 🟡 **Pending** - Awaiting confirmation
- 🟢 **Confirmed** - Booking confirmed
- 🔵 **Completed** - Rental finished
- 🔴 **Cancelled** - Booking cancelled

### Price Display
- **Daily Rate**: ₹/day
- **Weekly Rate**: ₹/week (7+ days)
- **Monthly Rate**: ₹/month (30+ days)

---

## 📱 Mobile Experience

All pages are fully responsive:
- Hamburger menu on mobile
- Touch-friendly buttons
- Optimized card layouts
- Scrollable tables
- Mobile-first design

---

## 🔒 Security Notes

### Passwords
- Minimum 8 characters
- Must include: uppercase, lowercase, number, special character
- Passwords are hashed with bcrypt
- Never stored in plain text

### Sessions
- JWT tokens expire after 1 hour
- Refresh tokens expire after 7 days
- Auto-logout on token expiry
- Secure HTTP-only cookies (production)

### Authorization
- Customers can only see their own bookings
- Admins have access to all data
- Protected routes require authentication
- Role-based access control (RBAC)

---

## 🚨 Error Handling

### Common Errors & Solutions

**"Failed to fetch bikes"**
- Check backend is running (http://localhost:3000)
- Verify database connection
- Check network tab in browser

**"Authentication failed"**
- Verify email and password
- Check if user exists
- Try clearing browser cache

**"Booking creation failed"**
- Ensure dates are valid
- Check bike availability
- Verify you're logged in

**"Access denied"**
- Check if you're using correct account type
- Admin features require admin login
- Customer features require customer login

---

## 💡 Tips & Tricks

### For Best Experience

1. **Use Chrome/Firefox** for best compatibility
2. **Enable JavaScript** (required)
3. **Clear cache** if you see old data
4. **Use demo accounts** for testing
5. **Check both mobile and desktop** views

### Testing Different Scenarios

1. **Test booking flow:**
   - Register → Browse → Book → View → Cancel

2. **Test admin flow:**
   - Login → Dashboard → Manage Bikes → Manage Bookings

3. **Test filters:**
   - Filter bikes by category
   - Filter bookings by status

4. **Test validation:**
   - Try invalid email
   - Try weak password
   - Try past dates

---

## 📊 Sample Data Available

### Pre-loaded Bikes (15 total)

**Bike 200cc (3 bikes):**
- Royal Enfield Classic 350 - ₹800/day
- Bajaj Pulsar NS200 - ₹700/day
- KTM Duke 200 - ₹900/day

**Bike 150cc (4 bikes):**
- Honda CB Shine - ₹500/day
- Yamaha FZ-S FI - ₹600/day
- TVS Apache RTR 160 - ₹550/day
- Bajaj Pulsar 150 - ₹500/day

**Scooty (4 bikes):**
- Honda Activa 6G - ₹400/day
- TVS Jupiter - ₹420/day
- Suzuki Access 125 - ₹400/day
- Hero Pleasure Plus - ₹380/day

**Electric (2 bikes):**
- Ather 450X - ₹600/day
- Ola S1 Pro - ₹550/day

**Other (2 bikes):**
- Hero Splendor Plus - ₹350/day
- Bajaj CT 110 - ₹350/day

### Demo Accounts (2 users)

**Customer:**
- Name: Customer User
- Email: customer@example.com
- Password: Customer@123

**Admin:**
- Name: Admin User
- Email: admin@bikerental.com
- Password: Admin@123

---

## 🎓 Learning Resources

### Understanding the Code

**Frontend:**
- `src/pages/` - All page components
- `src/store/` - Zustand state management
- `src/api/` - API integration
- `src/components/` - Reusable components

**Backend:**
- `src/routes/` - API endpoints
- `src/controllers/` - Request handlers
- `src/services/` - Business logic
- `src/middleware/` - Auth & validation

### Key Technologies
- **React** - Frontend framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Express** - Backend framework
- **Prisma** - Database ORM
- **PostgreSQL** - Database

---

## 🎉 Enjoy Your Bike Rental System!

Everything is ready to use. Start by:
1. Opening http://localhost:5173
2. Trying the customer flow
3. Testing the admin panel
4. Exploring all features

**Happy Renting! 🚴‍♂️**

---

Last Updated: November 17, 2025  
Version: 1.0.0 - Complete

