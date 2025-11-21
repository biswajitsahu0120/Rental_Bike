# 📋 STRICT PRICING REFERENCE CARD

## 4 RENTAL MODES - EXACT SPECIFICATIONS

### 1️⃣ HOURLY MODE
```
INPUTS:    startDate + startTime + endDate + endTime
LOGIC:     totalHours × hourlyPrice
MIN:       1 hour
RULE:      User enters all 4 fields
           End must be after start
           If < 1 hour → ERROR
EXAMPLE:   09:00 to 14:30 = 6 hours → 6 × ₹200 = ₹1,200
```

### 2️⃣ DAILY MODE
```
INPUTS:    startDate + endDate
           (Times are IGNORED)
LOGIC:     totalDays × dailyPrice
MIN:       1 day
RULE:      User enters only 2 fields
           Times do NOT affect pricing
           No time input fields shown
EXAMPLE:   Nov 20 to Nov 23 = 3 days → 3 × ₹500 = ₹1,500
```

### 3️⃣ WEEKLY MODE
```
INPUTS:    startDate + numberOfWeeks (dropdown 1-10)
           (User CANNOT edit endDate)
LOGIC:     weeklyPrice × numberOfWeeks
AUTO-CALC: endDate = startDate + (7 × numberOfWeeks) days
RULE:      Only numberOfWeeks dropdown is editable
           End date is read-only/disabled
           Show auto-calculated end date to user
EXAMPLE:   Start Nov 20, 2 weeks → End Dec 4 → 2 × ₹3,000 = ₹6,000
```

### 4️⃣ MONTHLY MODE
```
INPUTS:    startDate + numberOfMonths (dropdown 1-10)
           (User CANNOT edit endDate)
LOGIC:     monthlyPrice × numberOfMonths
AUTO-CALC: endDate = startDate + (30 × numberOfMonths) days
RULE:      Only numberOfMonths dropdown is editable
           End date is read-only/disabled
           Show auto-calculated end date to user
EXAMPLE:   Start Nov 20, 3 months → End Dec 20 → 3 × ₹9,000 = ₹27,000
```

---

## ✅ MUST DO

| Mode | Actions |
|------|---------|
| Hourly | Show: startDate, startTime, endDate, endTime |
| | Allow user to edit all 4 fields |
| | Calculate: ceil(hours) × hourlyPrice |
| | Error if hours < 1 |
| Daily | Show: startDate, endDate |
| | Allow user to edit both dates |
| | Calculate: ceil(days) × dailyPrice |
| | Minimum 1 day |
| Weekly | Show: startDate, numberOfWeeks dropdown |
| | Show: endDate (read-only, auto-calculated) |
| | Only weeks dropdown is editable |
| | Calculate: weeklyPrice × numberOfWeeks |
| Monthly | Show: startDate, numberOfMonths dropdown |
| | Show: endDate (read-only, auto-calculated) |
| | Only months dropdown is editable |
| | Calculate: monthlyPrice × numberOfMonths |

---

## 🚫 MUST NOT DO

- ❌ Allow manual end date selection in Weekly/Monthly
- ❌ Use times in Daily/Weekly/Monthly modes
- ❌ Show time fields in Daily/Weekly/Monthly modes
- ❌ Auto-adjust duration in Hourly/Daily modes
- ❌ Use any time data for Daily/Weekly/Monthly pricing
- ❌ Apply pro-rated calculations anywhere
- ❌ Reduce/increase price automatically
- ❌ Use any logic other than: quantity × price

---

## PRICING FORMULA (All Modes)

```
HOURLY:   finalAmount = ceil(hours) × hourlyPrice
DAILY:    finalAmount = ceil(days) × dailyPrice
WEEKLY:   finalAmount = weeklyPrice × numberOfWeeks
MONTHLY:  finalAmount = monthlyPrice × numberOfMonths
```

---

## DATE CALCULATIONS

```
HOURLY:   endDate = User Input (not auto)
DAILY:    endDate = User Input (not auto)
WEEKLY:   endDate = startDate + (7 × numberOfWeeks) days
MONTHLY:  endDate = startDate + (30 × numberOfMonths) days
```

---

## VALIDATION

| Input | Validation |
|-------|-----------|
| Start Date | Required, today or later |
| End Date (H/D) | Required, after start |
| Start Time (H) | Required |
| End Time (H) | Required, after start time |
| Weeks | 1-10, integer |
| Months | 1-10, integer |

---

## UI STATE BY MODE

### HOURLY
```
✓ Start Date      [Editable]
✓ Start Time      [Editable]
✓ End Date        [Editable]
✓ End Time        [Editable]
✗ Weeks dropdown  [Hidden]
✗ Months dropdown [Hidden]
```

### DAILY
```
✓ Start Date      [Editable]
✓ End Date        [Editable]
✗ Start Time      [Hidden]
✗ End Time        [Hidden]
✗ Weeks dropdown  [Hidden]
✗ Months dropdown [Hidden]
```

### WEEKLY
```
✓ Start Date      [Editable]
✓ Weeks dropdown  [Editable] 1-10
✓ End Date        [Display Only, Auto-Calculated]
✗ End Date field  [Disabled/Read-only]
✗ Times           [Hidden]
✗ Months dropdown [Hidden]
```

### MONTHLY
```
✓ Start Date        [Editable]
✓ Months dropdown   [Editable] 1-10
✓ End Date          [Display Only, Auto-Calculated]
✗ End Date field    [Disabled/Read-only]
✗ Times             [Hidden]
✗ Weeks dropdown    [Hidden]
```

---

## QUICK TEST CASES

### Test Hourly
```
Input:  Sept 1, 09:00 → Sept 1, 14:30 (₹200/hr)
Calc:   5.5 hours → ceil = 6 hours
Price:  6 × 200 = ₹1,200 ✓
```

### Test Daily
```
Input:  Sept 1 → Sept 4 (₹500/day)
Calc:   3 days
Price:  3 × 500 = ₹1,500 ✓
```

### Test Weekly
```
Input:  Sept 1, 2 weeks (₹3,000/week)
Calc:   End = Sept 1 + 14 days = Sept 15
Price:  3,000 × 2 = ₹6,000 ✓
```

### Test Monthly
```
Input:  Sept 1, 3 months (₹9,000/month)
Calc:   End = Sept 1 + 90 days = Nov 30
Price:  9,000 × 3 = ₹27,000 ✓
```

---

## CODE CHECKLIST

- [x] bookingPrice.ts has all 4 modes
- [x] Each mode validates inputs
- [x] Each mode returns error if invalid
- [x] Hourly: ceil(hours) × price
- [x] Daily: ceil(days) × price
- [x] Weekly: price × weeks (auto end date)
- [x] Monthly: price × months (auto end date)
- [x] BookingPage shows mode-specific UI
- [x] Weekly/Monthly end dates are read-only
- [x] Prices display in summary
- [x] Submit button disabled on error
- [x] MyBookings shows matching prices

---

## STATUS: ✅ READY

All 4 modes implemented exactly as specified.
No deviations. No assumptions.
Strict logic enforced.

**Test and deploy with confidence.**

