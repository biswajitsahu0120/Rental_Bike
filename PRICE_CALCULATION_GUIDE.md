# Price Calculation Reference Guide

## Overview
The booking system uses 4 pricing modes. All calculations are centralized in `/src/utils/bookingPrice.ts` and used by both the BookingPage and MyBookingsPage.

---

## Mode Details

### 1. HOURLY Mode
**When to use:** Short-term rentals (few hours)

**Required inputs:**
- startDate (YYYY-MM-DD)
- startTime (HH:mm)
- endDate (YYYY-MM-DD)
- endTime (HH:mm)
- hourlyPrice (₹/hour)

**Calculation:**
```
hours = round((endDateTime - startDateTime) / (1000 * 60 * 60))
price = hours × hourlyPrice (minimum 1 hour)
```

**Example:**
- Start: 2025-11-20 09:00
- End: 2025-11-20 12:30
- Duration: 3.5 hours → rounds to 4 hours
- Price: 4 × 200 = ₹800

**Display on UI:**
- Duration: "4 hours"
- Rate: "₹200/hour"
- Total: ₹800

---

### 2. DAILY Mode
**When to use:** Day trips or a few days

**Required inputs:**
- startDate (YYYY-MM-DD)
- endDate (YYYY-MM-DD)
- dailyPrice (₹/day)

**Calculation:**
```
days = ceil((endDate - startDate) / (24 * 60 * 60 * 1000))
price = days × dailyPrice (minimum 1 day)
```

**Examples:**
- Start: 2025-11-20, End: 2025-11-20
  - Duration: 1 day
  - Price: 1 × 500 = ₹500

- Start: 2025-11-20, End: 2025-11-23
  - Duration: 4 days
  - Price: 4 × 500 = ₹2000

**Display on UI:**
- Duration: "1 day" or "4 days"
- Rate: "₹500/day"
- Total: ₹500 or ₹2000

---

### 3. WEEKLY Mode
**When to use:** Week-long rentals

**Required inputs:**
- startDate (YYYY-MM-DD)
- weeklyPrice (₹/week)

**Auto-calculated:**
- endDate = startDate + 7 days
- startTime = 09:00
- endTime = 09:00

**Calculation:**
```
Fixed: 7 days, 1 week
price = weeklyPrice
```

**Example:**
- Start: 2025-11-20
- Auto End: 2025-11-27
- Duration: 7 days (1 week)
- Price: ₹3000

**Display on UI:**
- Duration: "7 days"
- Rate: N/A (weekly pricing is a single fixed price)
- Total: ₹3000

---

### 4. MONTHLY Mode
**When to use:** Month-long rentals

**Required inputs:**
- startDate (YYYY-MM-DD)
- monthlyPrice (₹/month)

**Auto-calculated:**
- endDate = startDate + 30 days
- startTime = 09:00
- endTime = 09:00

**Calculation:**
```
Fixed: 30 days, 1 month
price = monthlyPrice
```

**Example:**
- Start: 2025-11-20
- Auto End: 2025-12-20
- Duration: 30 days (1 month)
- Price: ₹9000

**Display on UI:**
- Duration: "30 days"
- Rate: N/A (monthly pricing is a single fixed price)
- Total: ₹9000

---

## AUTO Mode (Intelligent Selection)

When user selects "Auto (Best Rate)", system automatically chooses the best mode based on duration:

```
if duration >= 30 days → MONTHLY mode
else if duration >= 7 days → WEEKLY mode
else → DAILY mode
```

**Example:**
- Select dates: 2025-11-20 to 2025-12-25 (36 days)
- Auto selects: MONTHLY
- Price: monthlyPrice

---

## Return Object Format

```typescript
{
  finalAmount: number;        // Total price in ₹
  totalHours?: number;        // For hourly mode
  totalDays?: number;         // For daily/weekly/monthly
  totalWeeks?: number;        // For weekly mode (always 1)
  totalMonths?: number;       // For monthly mode (always 1)
  startDate: string;          // YYYY-MM-DD
  endDate: string;            // YYYY-MM-DD (auto-calculated for weekly/monthly)
}
```

---

## Booking Page Implementation

### Flow:
1. User selects rental type (auto/hourly/daily/weekly/monthly)
2. User selects start date and time
3. User selects end date and time
4. On every change, `calculatePrice()` is triggered
5. `determineBokingMode()` decides the actual mode
6. `adjustDatesForMode()` auto-calculates end dates for weekly/monthly
7. `calculateBookingPrice()` computes the final amount
8. UI updates with "Booking Summary"

### Key Functions:
```typescript
// Determine which mode to use
determineBokingMode(): BookingMode

// Adjust dates if weekly/monthly
adjustDatesForMode(mode, startDate, endDate, ...): {...}

// Generate UI text for duration
getDurationText(mode, result): string

// Main calculation
calculatePrice(): void
```

---

## My Bookings Page Implementation

### Flow:
1. Component mounts
2. Fetch bookings from `/api/bookings/my`
3. For each booking, display:
   - Bike image
   - Bike name & model
   - Booking status (with color badge)
   - Start & end dates (formatted)
   - Total amount (₹ formatted)

### API Response Expected:
```typescript
[
  {
    id: string,
    status: 'confirmed' | 'cancelled' | 'completed' | 'pending',
    startDate: ISO8601 string,
    endDate: ISO8601 string,
    totalAmount: number,
    bike: {
      id: string,
      name: string,
      model: string,
      imageUrl: string,
    }
  },
  ...
]
```

---

## Testing Checklist

### Price Calculations:
- [ ] Hourly: 2 hours = 2 × hourlyRate
- [ ] Hourly: 2.5 hours = 3 × hourlyRate (rounds to 3)
- [ ] Daily: same day = 1 day
- [ ] Daily: 2 days = 2 × dailyRate
- [ ] Weekly: always 7 days, weeklyPrice
- [ ] Monthly: always 30 days, monthlyPrice
- [ ] Auto with 5 days: uses daily mode
- [ ] Auto with 7 days: uses weekly mode
- [ ] Auto with 30 days: uses monthly mode

### UI:
- [ ] Duration text matches calculation
- [ ] Total price displays correctly
- [ ] Booking Summary appears only when price calculated
- [ ] Booking page loads bike details
- [ ] MyBookings page shows empty state correctly
- [ ] MyBookings page displays bookings when data exists
- [ ] Status badges show correct colors

---

## Important Notes

⚠️ **Critical Points:**
1. Hourly mode ONLY works when both start AND end times are specified
2. Daily mode can use any times, defaults don't matter
3. Weekly mode auto-sets end date to +7 days, time to 09:00
4. Monthly mode auto-sets end date to +30 days, time to 09:00
5. All dates use YYYY-MM-DD format
6. All prices are in Indian Rupees (₹)
7. Minimum rental is always 1 unit (hour/day)

---

## Files Reference

- **Calculation Logic:** `/frontend/src/utils/bookingPrice.ts`
- **Booking Page:** `/frontend/src/pages/customer/BookingPage.tsx`
- **My Bookings Page:** `/frontend/src/pages/customer/MyBookingsPage.tsx`
- **Documentation:** `/BOOKING_FIXES_COMPLETE.md` (this file)

