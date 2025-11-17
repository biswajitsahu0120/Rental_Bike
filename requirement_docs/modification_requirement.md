# Objective
Generate a complete **Bike Rental Web Application** (not cycle rental) using **Vite + React + TypeScript (frontend)** and **Express.js + Prisma + PostgreSQL (backend)**.

The application should focus on **motorbikes and scooters**, NOT bicycles.

---

## 🧠 Requirements

### 🧩 1. Categories
Display and filter bikes by these categories:
- **Bike 200cc**
- **Bike 150cc**
- **Scooty**
- **Electric**
- **Other**

Users should be able to filter and search bikes by category or name.

---

### 🧩 2. Data Schema (Backend)
Use this Prisma schema model for the `Bike` table:

```prisma
model Bike {
  id              Int      @id @default(autoincrement())
  name            String
  model           String
  category        String
  engineCC        String
  registrationNo  String   @unique
  registrationDate DateTime
  fuelType        String
  condition       String
  dailyRent       Float
  weeklyRent      Float
  monthlyRent     Float
  available       Boolean  @default(true)
  imageUrl        String?
  createdAt       DateTime @default(now())
}
