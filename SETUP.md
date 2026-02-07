# 🌸 Bloom & Petal - Final Setup Guide

Follow these steps to get your Flower Bouquet Management System fully operational.

## 1. Database Initialization
1.  Open your **Supabase Dashboard**.
2.  Go to the **SQL Editor**.
3.  Copy and paste the entire content of `database/schema.sql` from this project into a new query.
4.  Run the query. This will create all necessary tables, policies, and initial sample data.

## 2. Admin User Setup
To access administrative features (Settings, Advanced Reports, Inventory Management):
1.  Start the app (`npm run dev`).
2.  Navigate to the **Register** page in your browser.
3.  Sign up with your preferred admin email.
4.  Once registered, go back to your **Supabase SQL Editor** and run:
    ```sql
    UPDATE public.profiles SET role = 'admin' WHERE email = 'YOUR_EMAIL@HERE.com';
    ```
5.  Log out and log back in. You now have full Admin access!

## 3. Core Modules Ready
- **Landing Page**: Stunning overview of the business.
- **Dashboard**: Real-time business intelligence.
- **Inventory**: Complete flower and accessory tracking.
- **Orders**: Full lifecycle from bouquet creation to delivery.
- **Reports**: Deep dive into sales and popular items.

---
*Thank you for choosing Bloom & Petal!*
"Parzival"
