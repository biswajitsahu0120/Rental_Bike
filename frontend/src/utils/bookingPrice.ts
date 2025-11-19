// bookingPrice.ts
// Shared booking price calculation for all modes

export type BookingMode = 'hourly' | 'daily' | 'weekly' | 'monthly';

export interface BookingPriceInputs {
  mode: BookingMode;
  startDate: string; // 'YYYY-MM-DD'
  startTime?: string; // 'HH:mm' (for hourly)
  endDate?: string; // 'YYYY-MM-DD'
  endTime?: string; // 'HH:mm' (for hourly)
  hourlyPrice: number;
  dailyPrice: number;
  weeklyPrice: number;
  monthlyPrice: number;
}

export function calculateBookingPrice(inputs: BookingPriceInputs): {
  finalAmount: number;
  totalHours?: number;
  totalDays?: number;
  startDate: string;
  endDate: string;
} {
  const { mode, startDate, startTime, endDate, endTime, hourlyPrice, dailyPrice, weeklyPrice, monthlyPrice } = inputs;

  let finalAmount = 0;
  let totalHours = 0;
  let totalDays = 0;
  let computedEndDate = endDate;

  if (mode === 'hourly') {
    // Calculate total hours between start and end
    if (!startDate || !startTime || !endDate || !endTime) return { finalAmount: 0, startDate, endDate };
    const start = new Date(`${startDate}T${startTime}:00`);
    const end = new Date(`${endDate}T${endTime}:00`);
    totalHours = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60)));
    finalAmount = totalHours * hourlyPrice;
    return { finalAmount, totalHours, startDate, endDate };
  }

  if (mode === 'daily') {
    // Calculate total full days (minimum 1 day)
    if (!startDate || !endDate) return { finalAmount: 0, startDate, endDate };
    const start = new Date(startDate);
    const end = new Date(endDate);
    totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    finalAmount = totalDays * dailyPrice;
    return { finalAmount, totalDays, startDate, endDate };
  }

  if (mode === 'weekly') {
    // Weekly duration is always 7 days
    if (!startDate) return { finalAmount: 0, startDate, endDate: '' };
    const start = new Date(startDate);
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    computedEndDate = end.toISOString().slice(0, 10);
    finalAmount = weeklyPrice;
    return { finalAmount, startDate, endDate: computedEndDate };
  }

  if (mode === 'monthly') {
    // Monthly duration is always 30 days
    if (!startDate) return { finalAmount: 0, startDate, endDate: '' };
    const start = new Date(startDate);
    const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
    computedEndDate = end.toISOString().slice(0, 10);
    finalAmount = monthlyPrice;
    return { finalAmount, startDate, endDate: computedEndDate };
  }

  return { finalAmount: 0, startDate, endDate: computedEndDate };
}

