# Booking System Test Cases

## Test Environment Setup

```bash
# Backend running on: http://localhost:5000
# Frontend running on: http://localhost:5173

# Required:
1. Backend server running
2. Frontend dev server running
3. Logged in as customer
4. Sample bike with prices available
```

---

## Test Case 1: Hourly Mode Calculation

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Hourly"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start: 2025-11-20, Time: 09:00 | Start date/time set |
| 2 | Set End: 2025-11-20, Time: 11:00 | End date/time set |
| 3 | Check Booking Summary | Duration: "2 hours", Price: 2 × hourlyRate |
| 4 | Change End Time: 11:45 | Duration: "3 hours" (rounds 2.75 to 3) |
| 5 | Submit booking | Booking created successfully |

### Expected Output:
```
Duration: 2 hours or 3 hours (based on times)
Rate: ₹{hourlyRate}/hour
Total: ₹{2 × hourlyRate} or ₹{3 × hourlyRate}
```

---

## Test Case 2: Daily Mode Calculation

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Daily"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start Date: 2025-11-20 | Start date set |
| 2 | Set End Date: 2025-11-20 (same day) | End date set |
| 3 | Check Booking Summary | Duration: "1 day", Price: 1 × dailyRate |
| 4 | Change End Date: 2025-11-23 | Duration: "4 days", Price: 4 × dailyRate |
| 5 | Submit booking | Booking created successfully |

### Expected Output:
```
Same day booking:
  Duration: 1 day
  Price: 1 × ₹{dailyRate}

Multi-day booking:
  Duration: 4 days
  Price: 4 × ₹{dailyRate}
```

---

## Test Case 3: Weekly Mode Calculation

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Weekly"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start Date: 2025-11-20 | Start date set |
| 2 | Check End Date field | End date auto-filled: 2025-11-27 |
| 3 | Check Booking Summary | Duration: "7 days", Price: weeklyPrice |
| 4 | Change Start: 2025-12-01 | Auto End Date: 2025-12-08 |
| 5 | Submit booking | Booking created successfully |

### Expected Output:
```
Start: 2025-11-20
Auto End: 2025-11-27 (exactly 7 days later)
Duration: 7 days
Time: 09:00 (auto-set)
Price: ₹{weeklyPrice}
```

---

## Test Case 4: Monthly Mode Calculation

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Monthly"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start Date: 2025-11-20 | Start date set |
| 2 | Check End Date field | End date auto-filled: 2025-12-20 |
| 3 | Check Booking Summary | Duration: "30 days", Price: monthlyPrice |
| 4 | Change Start: 2025-12-01 | Auto End Date: 2025-12-31 |
| 5 | Submit booking | Booking created successfully |

### Expected Output:
```
Start: 2025-11-20
Auto End: 2025-12-20 (exactly 30 days later)
Duration: 30 days
Time: 09:00 (auto-set)
Price: ₹{monthlyPrice}
```

---

## Test Case 5: Auto Mode - Daily Selection

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Auto (Best Rate)"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start: 2025-11-20 | Start date set |
| 2 | Set End: 2025-11-24 (4 days) | End date set |
| 3 | Check Booking Summary | Rental Type: "Daily", Duration: "4 days" |
| 4 | Price should be | 4 × dailyRate (not weekly) |
| 5 | Submit booking | Booking created successfully |

### Expected Output:
```
System selects: DAILY mode
Duration: 4 days
Price: 4 × ₹{dailyRate}
```

---

## Test Case 6: Auto Mode - Weekly Selection

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Auto (Best Rate)"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start: 2025-11-20 | Start date set |
| 2 | Set End: 2025-11-26 (6 days) | End date set |
| 3 | Check Booking Summary | Rental Type: "Daily", Duration: "6 days" |
| 4 | Change End: 2025-11-27 (7 days) | Rental Type: "Weekly", Duration: "7 days" |
| 5 | Price should be | weeklyPrice (not daily) |
| 6 | Submit booking | Booking created successfully |

### Expected Output:
```
At 6 days: DAILY mode, 6 × dailyRate
At 7 days: WEEKLY mode, weeklyPrice
Price at 7 days = weeklyPrice
```

---

## Test Case 7: Auto Mode - Monthly Selection

### Setup:
- Navigate to bike detail page
- Click "Book Now"
- Rental Type: "Auto (Best Rate)"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start: 2025-11-20 | Start date set |
| 2 | Set End: 2025-12-19 (29 days) | End date set |
| 3 | Check Booking Summary | Rental Type: "Weekly", Duration: "7 days" |
| 4 | Change End: 2025-12-20 (30 days) | Rental Type: "Monthly", Duration: "30 days" |
| 5 | Price should be | monthlyPrice (not weekly) |
| 6 | Submit booking | Booking created successfully |

### Expected Output:
```
At 29 days: WEEKLY mode, weeklyPrice
At 30 days: MONTHLY mode, monthlyPrice
Price at 30 days = monthlyPrice
```

---

## Test Case 8: My Bookings Page - Display

### Setup:
- Create at least 1 booking from Test Cases above
- Navigate to `/account/bookings`

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Load page | Loading spinner appears briefly |
| 2 | Wait for data | Bookings load and display |
| 3 | Verify bike image | Image displayed for each booking |
| 4 | Verify bike name | Name shows correctly |
| 5 | Verify dates | Start & end dates formatted correctly |
| 6 | Verify status | Status badge with color (green/yellow/red) |
| 7 | Verify total | Total amount in ₹ displayed |

### Expected Output:
```
Card displays:
- Bike image (if available)
- Bike name (e.g., "Royal Enfield Classic 350")
- Bike model (e.g., "Classic 350")
- Status: "confirmed" (green badge)
- Start Date: 20/11/2025
- End Date: 23/11/2025
- Total Amount: ₹2,000
```

---

## Test Case 9: My Bookings Page - No Data

### Setup:
- Login as new customer with no bookings
- Navigate to `/account/bookings`

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Load page | Loading spinner appears |
| 2 | Wait for data | Empty state message displays |
| 3 | Check message | "No bookings found" |
| 4 | Check subtext | "Start by booking a bike..." |

### Expected Output:
```
Message displayed:
"No bookings found"
"Start by booking a bike to see your reservations here"
```

---

## Test Case 10: Validation Errors

### Setup:
- Navigate to booking page
- Rental Type: "Daily"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Leave all fields empty | "Confirm Booking" button disabled |
| 2 | Click Confirm anyway | Error message shown |
| 3 | Set Start Date | Error clears |
| 4 | Set End Date | Pricing calculates |
| 5 | Set End before Start | Error: "End must be after Start" |
| 6 | Set past date | Error: "Cannot book in past" |

### Expected Output:
```
- Required fields show red border
- Error messages display below fields
- Confirm button disabled until valid
- All validations trigger on change
```

---

## Test Case 11: Price Matching Between Pages

### Setup:
- Create a booking on BookingPage
- Note the price shown in "Booking Summary"
- Complete the booking
- Go to MyBookingsPage

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | See price on BookingPage | Price: ₹X.XX |
| 2 | Submit booking | Booking created |
| 3 | Go to MyBookingsPage | Same booking appears |
| 4 | Check total amount | Total matches BookingPage price |

### Expected Output:
```
BookingPage Booking Summary: ₹{amount}
MyBookingsPage Card Total: ₹{amount}
Both amounts MUST match exactly
```

---

## Test Case 12: Time Display for Hourly Mode

### Setup:
- Navigate to booking page
- Rental Type: "Hourly"

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Set Start: 2025-11-20 09:00 | Time field visible & editable |
| 2 | Set End: 2025-11-20 11:30 | End time field visible & editable |
| 3 | Change times | Price recalculates on each change |
| 4 | Set times as 00:00 - 23:59 | Still calculates correctly |

### Expected Output:
```
- Start Time input visible
- End Time input visible
- Time inputs are interactive
- Prices update in real-time
```

---

## Test Case 13: Time Hidden for Other Modes

### Setup:
- Navigate to booking page

### Test Steps:
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Rental Type: "Daily" | Time inputs visible but not essential |
| 2 | Rental Type: "Weekly" | Times set to 09:00 automatically |
| 3 | Rental Type: "Monthly" | Times set to 09:00 automatically |
| 4 | Rental Type: "Auto" | Times set to 09:00 for weekly/monthly |

### Expected Output:
```
- Daily: Times visible but not required
- Weekly: Times hidden or auto-set to 09:00
- Monthly: Times hidden or auto-set to 09:00
- Auto: Times handled based on selected mode
```

---

## Regression Testing Checklist

Before declaring "Ready for Production", verify:

- [ ] MyBookingsPage loads without errors
- [ ] Hourly calculation matches expected ±0 rupees
- [ ] Daily calculation matches expected ±0 rupees
- [ ] Weekly calculation = weeklyPrice exactly
- [ ] Monthly calculation = monthlyPrice exactly
- [ ] Auto mode selects correct pricing tier
- [ ] Booking page shows summary only when calculated
- [ ] My Bookings page fetches and displays bookings
- [ ] No bookings message shows when empty
- [ ] Error handling works (invalid dates, etc.)
- [ ] Price matches between BookingPage and MyBookingsPage
- [ ] All dates format correctly (DD/MM/YYYY)
- [ ] Status badges display with correct colors
- [ ] Loading states work properly
- [ ] API calls include auth token
- [ ] No console errors in browser DevTools

---

## Common Issues & Fixes

### Issue: Price not calculating
**Solution:** Ensure both start and end dates are set

### Issue: Booking page shows blank
**Solution:** Check network tab for API errors, verify bike data loading

### Issue: My Bookings page shows blank
**Solution:** Check browser console for errors, verify auth token is present

### Issue: Times not showing for hourly
**Solution:** Make sure hourly is selected, clear browser cache if needed

### Issue: End date auto-calculating incorrectly
**Solution:** Verify timezone settings, check browser console for date calculation logs

---

## Test Data Examples

```javascript
// Sample Bike Prices (for reference)
{
  hourlyRent: 200,      // ₹200/hour
  dailyRent: 500,       // ₹500/day
  weeklyRent: 3000,     // ₹3000/week
  monthlyRent: 9000     // ₹9000/month
}

// Expected Test Results:
// 1 hour = ₹200
// 2 hours = ₹400
// 1 day = ₹500
// 3 days = ₹1500
// 1 week (7 days) = ₹3000 (NOT 7 × 500 = ₹3500)
// 1 month (30 days) = ₹9000 (NOT 30 × 500 = ₹15000)
```

---

## Success Criteria

✅ **All test cases MUST pass:**
1. No JavaScript errors in console
2. All prices calculate correctly
3. Both pages display correctly
4. No broken links or missing data
5. Auth tokens work properly
6. API calls successful

Once all tests pass, system is **PRODUCTION READY** ✅

