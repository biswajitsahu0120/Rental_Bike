/**
 * STRICT PRICING CALCULATION LOGIC
 * DO NOT DEVIATE FROM THESE RULES
 */

export type BookingMode = 'hourly' | 'daily' | 'weekly' | 'monthly';

export interface BookingPriceInputs {
  mode: BookingMode;
  startDate: string; // 'YYYY-MM-DD'
  startTime?: string; // 'HH:mm' - ONLY for hourly
  endDate?: string; // 'YYYY-MM-DD' - Required for hourly/daily, auto for weekly/monthly
  endTime?: string; // 'HH:mm' - ONLY for hourly
  numberOfWeeks?: number; // 1-10, only for weekly mode
  numberOfMonths?: number; // 1-10, only for monthly mode
  hourlyPrice: number;
  dailyPrice: number;
  weeklyPrice: number;
  monthlyPrice: number;
}

export function calculateBookingPrice(inputs: BookingPriceInputs): {
  finalAmount: number;
  totalHours?: number;
  totalDays?: number;
  totalWeeks?: number;
  totalMonths?: number;
  startDate: string;
  endDate: string;
  error?: string;
} {
  const { mode, startDate, startTime, endDate, endTime, numberOfWeeks, numberOfMonths, hourlyPrice, dailyPrice, weeklyPrice, monthlyPrice } = inputs;

  // ====================================================================
  // ✅ MODE 1: HOURLY - Manual selection, all inputs required
  // ====================================================================
  if (mode === 'hourly') {
    // Validation
    if (!startDate || !startTime || !endDate || !endTime) {
      return {
        finalAmount: 0,
        startDate,
        endDate: endDate || '',
        error: 'Hourly mode requires: startDate, startTime, endDate, endTime',
      };
    }

    try {
      const start = new Date(`${startDate}T${startTime}:00`);
      const end = new Date(`${endDate}T${endTime}:00`);

      // Validate dates
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return {
          finalAmount: 0,
          startDate,
          endDate,
          error: 'Invalid date/time format',
        };
      }

      // Check end is after start
      if (end <= start) {
        return {
          finalAmount: 0,
          startDate,
          endDate,
          error: 'End time must be after start time',
        };
      }

      // Calculate total hours
      const diffMs = end.getTime() - start.getTime();
      const totalHours = Math.ceil(diffMs / (1000 * 60 * 60));

      // Rule: If hours < 1 → error
      if (totalHours < 1) {
        return {
          finalAmount: 0,
          startDate,
          endDate,
          error: 'Minimum 1 hour required',
        };
      }

      // Rule: finalAmount = totalHours × hourlyPrice
      const finalAmount = totalHours * hourlyPrice;

      return {
        finalAmount,
        totalHours,
        startDate,
        endDate,
      };
    } catch (err: any) {
      return {
        finalAmount: 0,
        startDate,
        endDate,
        error: err.message,
      };
    }
  }

  // ====================================================================
  // ✅ MODE 2: DAILY - Manual selection, times are IGNORED
  // ====================================================================
  if (mode === 'daily') {
    // Validation
    if (!startDate || !endDate) {
      return {
        finalAmount: 0,
        startDate,
        endDate: endDate || '',
        error: 'Daily mode requires: startDate, endDate (times are ignored)',
      };
    }

    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      // Validate dates
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return {
          finalAmount: 0,
          startDate,
          endDate,
          error: 'Invalid date format',
        };
      }

      // Check end is after or equal to start
      if (end < start) {
        return {
          finalAmount: 0,
          startDate,
          endDate,
          error: 'End date must be after or equal to start date',
        };
      }

      // Calculate total days (minimum 1 day)
      const diffTime = end.getTime() - start.getTime();
      const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

      // Rule: finalAmount = totalDays × dailyPrice
      const finalAmount = totalDays * dailyPrice;

      return {
        finalAmount,
        totalDays,
        startDate,
        endDate,
      };
    } catch (err: any) {
      return {
        finalAmount: 0,
        startDate,
        endDate,
        error: err.message,
      };
    }
  }

  // ====================================================================
  // ✅ MODE 3: WEEKLY - Auto end date, numberOfWeeks dropdown (1-10)
  // ====================================================================
  if (mode === 'weekly') {
    // Validation
    if (!startDate || numberOfWeeks === undefined || numberOfWeeks === null) {
      return {
        finalAmount: 0,
        startDate,
        endDate: '',
        error: 'Weekly mode requires: startDate, numberOfWeeks (1-10)',
      };
    }

    // Validate numberOfWeeks range
    if (numberOfWeeks < 1 || numberOfWeeks > 10 || !Number.isInteger(numberOfWeeks)) {
      return {
        finalAmount: 0,
        startDate,
        endDate: '',
        error: 'numberOfWeeks must be between 1 and 10',
      };
    }

    try {
      const start = new Date(startDate);

      // Validate date
      if (isNaN(start.getTime())) {
        return {
          finalAmount: 0,
          startDate,
          endDate: '',
          error: 'Invalid start date format',
        };
      }

      // Rule: Auto-calculate endDate = startDate + (7 × numberOfWeeks) days
      const daysToAdd = 7 * numberOfWeeks;
      const end = new Date(start.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
      const computedEndDate = end.toISOString().split('T')[0];

      // Rule: finalAmount = weeklyPrice × numberOfWeeks
      const finalAmount = weeklyPrice * numberOfWeeks;

      return {
        finalAmount,
        totalWeeks: numberOfWeeks,
        totalDays: daysToAdd,
        startDate,
        endDate: computedEndDate,
      };
    } catch (err: any) {
      return {
        finalAmount: 0,
        startDate,
        endDate: '',
        error: err.message,
      };
    }
  }

  // ====================================================================
  // ✅ MODE 4: MONTHLY - Auto end date, numberOfMonths dropdown (1-10)
  // ====================================================================
  if (mode === 'monthly') {
    // Validation
    if (!startDate || numberOfMonths === undefined || numberOfMonths === null) {
      return {
        finalAmount: 0,
        startDate,
        endDate: '',
        error: 'Monthly mode requires: startDate, numberOfMonths (1-10)',
      };
    }

    // Validate numberOfMonths range
    if (numberOfMonths < 1 || numberOfMonths > 10 || !Number.isInteger(numberOfMonths)) {
      return {
        finalAmount: 0,
        startDate,
        endDate: '',
        error: 'numberOfMonths must be between 1 and 10',
      };
    }

    try {
      const start = new Date(startDate);

      // Validate date
      if (isNaN(start.getTime())) {
        return {
          finalAmount: 0,
          startDate,
          endDate: '',
          error: 'Invalid start date format',
        };
      }

      // Rule: Auto-calculate endDate = startDate + (30 × numberOfMonths) days
      const daysToAdd = 30 * numberOfMonths;
      const end = new Date(start.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
      const computedEndDate = end.toISOString().split('T')[0];

      // Rule: finalAmount = monthlyPrice × numberOfMonths
      const finalAmount = monthlyPrice * numberOfMonths;

      return {
        finalAmount,
        totalMonths: numberOfMonths,
        totalDays: daysToAdd,
        startDate,
        endDate: computedEndDate,
      };
    } catch (err: any) {
      return {
        finalAmount: 0,
        startDate,
        endDate: '',
        error: err.message,
      };
    }
  }

  // Invalid mode
  return {
    finalAmount: 0,
    startDate,
    endDate: '',
    error: 'Invalid booking mode',
  };
}

