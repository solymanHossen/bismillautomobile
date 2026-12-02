# Bismillah Automobile & Sky Net Rent A Car — Business Automation, POS, Stock & Profit/Loss Roadmap

> **Codebase Analysis & Phase-by-Phase Implementation Plan**
> Based on the existing Laravel 12 + Inertia React + Tailwind/shadcn architecture.

---

## 1. Current System Analysis (যা অলরেডি ইমপ্লিমেন্ট করা আছে)

| Module | Existing Models & Tables | Current Capabilities |
| :--- | :--- | :--- |
| **Workshop Services** | `WorkshopService`, `Booking` | Dynamic service showcase, public booking hub, customer `/my-account` tracking. |
| **Rent A Car** | `RentCar`, `RentCarRoute`, `RentCarBooking` | Dedicated pages for Cars, Bookings & Routes/Fares, bulk status/payment updates. |
| **Products, Orders & Stock** | `Product`, `ProductOrder`, `StockMovement` | Dedicated pages for Products, Orders & Stock; auto stock deduction on order, auto restore on cancel, stock movement ledger, online COD/bKash/Nagad checkout. |
| **Customer Experience** | `CustomerReview`, `SiteSettings` | Customer portal `/my-account`, customer-submitted reviews with Super Admin approval, dynamic FAQs, dynamic Footer & Social links. |
| **Security & Governance** | `User`, `RolePermission`, `AuditLog` | Super Admin / Staff / Customer roles, granular permission matrix, critical-only Audit Report with retention pruning. |

### Key Gaps Identified in Codebase for Full Automation
1. **No `cost_price` (কেনা দাম) on `products` / `product_orders`:** Currently `products.price` stores selling price only, so automatic per-item Profit/Loss (`selling_price - cost_price`) cannot be calculated yet.
2. **Single-item `ProductOrder` vs Multi-item POS:** Counter sales currently record 1 product per order instead of a fast **POS Cart** (multiple parts + discount + paid/due + printable receipt).
3. **No `expenses` / `purchases` ledger:** Workshop/shop daily expenses (electricity, rent, tea/snacks, staff salary, supplier purchases) and Rent Car trip expenses (fuel, toll, driver allowance) are not yet tracked for true Net Profit & Loss.
4. **No Workshop Job Card (`job_cards`):** Mechanics/staff working on car repairs don't have a dedicated Job Card linking `Vehicle Number Plate`, `Assigned Mechanic`, `Parts Used (auto stock deduct)`, and `Service Charge`.

---

## 2. Phase-by-Phase Implementation Plan

### Phase 1 — Simple POS, Cost Price & Auto Profit/Loss (লাভ-ক্ষতি + কাউন্টার POS)
**Goal:** Turn the existing `Products`, `ProductOrder`, and `StockMovement` system into a fast counter POS + instant Profit & Loss calculator.

- **Database Updates:**
  - Add `cost_price` (integer, default `0`) to `products` table (editable in `admin/product-form.tsx` & `admin/stock.tsx`).
  - Add `cost_price` and `discount` to `product_orders` (or introduce `pos_invoices` + `pos_invoice_items` for multi-item cart bills).
  - Create `expenses` table (`title`, `category`: `shop_rent` | `utility` | `salary` | `parts_purchase` | `maintenance` | `other`, `amount`, `expense_date`, `notes`, `actor_name`).
- **New Dedicated Admin Pages (Separate Sidebar Pages):**
  - **POS / Counter Sale (`/admin/pos`):**
    - Fast product search / SKU lookup, add multiple parts/fluids to cart, adjust qty, apply discount, select payment (`Cash` / `bKash` / `Nagad` / `Due`), auto-deduct from `StockMovement`, and **1-Click Print Receipt (A4 / 80mm Thermal)**.
  - **Profit & Loss (`/admin/profit-loss`):**
    - Ultra-simple date-range view (`Today`, `This Week`, `This Month`, `Custom Date`):
      - **Parts & Car Sales Revenue** vs **Parts Cost** = **Gross Product Profit**
      - **Workshop Service Income** + **Rent A Car Paid Revenue**
      - Minus **Daily Expenses**
      - = **Net Profit / Loss (নিট লাভ-ক্ষতি)** + **Total Market Due (বাকি)** in 1 clean dashboard!

---

### Phase 2 — Digital Workshop Job Cards & Mechanic Workflow (গাড়ি মেরামত অটোমেশন)
**Goal:** Track every car entering the workshop with assigned mechanics, auto parts deduction, and live customer status.

- **Database Tables:**
  - `job_cards`: `job_code` (`JC-XXXXXX`), `booking_id` (nullable), `vehicle_number` (e.g. `Dhaka Metro-Ga-...`), `vehicle_model`, `customer_name`, `customer_phone`, `assigned_mechanic_id` (FK `users`), `stage` (`inspection` | `working` | `painting` | `ready` | `delivered`), `service_charge`, `parts_total`, `discount`, `total_amount`, `paid_amount`, `payment_status` (`unpaid` | `partial` | `paid`), `estimated_delivery_at`, `notes`.
  - `job_card_items`: `job_card_id`, `product_id` (nullable), `item_name`, `quantity`, `unit_cost`, `unit_price`.
- **Automation Rules:**
  - Adding a `Product` to a Job Card automatically calls `Product::adjustStock(-qty, "Job Card {$jobCode}", ...)` and records cost for Profit & Loss.
  - Removing an item or cancelling a Job Card automatically restores stock.
  - **Vehicle History Lookup:** Searching any `vehicle_number` shows all past Job Cards & parts replaced on that car.
  - **Customer Live Tracking:** Customers see their active Job Card stage (`Working` → `Painting` → `Ready`) inside `/my-account`.

---

### Phase 3 — Supplier Purchases & Stock Alerts (পার্টস কেনা ও লো-স্টক অ্যালার্ট)
**Goal:** Never run out of fast-moving parts and track supplier dues cleanly.

- **Database Tables:**
  - `suppliers`: `name`, `phone`, `company`, `address`.
  - `stock_purchases`: `purchase_code`, `supplier_id`, `total_amount`, `paid_amount`, `payment_status`, `purchase_date`, `notes` (+ `stock_purchase_items`).
- **Automation Rules:**
  - Recording a Supplier Purchase automatically increases `products.stock_qty`, updates `cost_price` if changed, and logs a `StockMovement` (`type: 'in'`).
  - **Low-Stock Alert Banner:** Dashboard & `/admin/stock` highlight items with `stock_qty <= 5` with a 1-click `"Restock from Supplier"` action.

---

### Phase 4 — Sky Net Rent A Car: Schedule, Trip Expenses & Document Alerts
**Goal:** Prevent double bookings, track per-trip net profit, and never miss fitness/tax token renewals.

- **Database Updates:**
  - Add `driver_name`, `driver_phone`, `fitness_expiry`, `tax_token_expiry`, `insurance_expiry` to `rent_cars`.
  - Add `fuel_cost`, `toll_cost`, `driver_allowance` to `rent_car_bookings` (Net Trip Profit = `fare_amount - (fuel_cost + toll_cost + driver_allowance)`).
- **Features:**
  - **Car & Driver Schedule View:** Visual daily/weekly timeline of which car is booked on which date.
  - **Expiry Alert Strip:** Automatic warning on Dashboard when any rental car's Fitness / Tax Token / Insurance expires within 15 days.

---

### Phase 5 — Staff Attendance, Commissions & 1-Click WhatsApp Automation
**Goal:** Simplify mechanic/driver payroll and automate customer communication.

- **Features:**
  - **Staff Attendance & Commission:** Daily check-in for mechanics/staff + optional % commission per completed Job Card or Trip.
  - **1-Click WhatsApp Notification Buttons:** Pre-filled WhatsApp message links when:
    - Job Card stage becomes `Ready` ("আপনার গাড়ি ডেলিভারির জন্য প্রস্তুত, মোট বিল ৳...")
    - Product Order is `Confirmed` / `Delivered`
    - 90-day Engine Oil / Periodic Service Reminder is due.

---

## 3. Recommended Build Order (সহজভাবে শুরু করার ধাপ)
1. **Start with Phase 1 (`Cost Price` + `POS` + `Expenses` + `Simple Profit & Loss`)** — Immediate daily financial clarity with zero complexity.
2. **Next: Phase 2 (`Digital Job Cards`)** — Organizes all mechanics, car repairs, and parts usage in one place.
3. **Then: Phase 3, 4 & 5** — Supplier ledger, Rent Car expiry/trip profit, and WhatsApp/staff automation.
