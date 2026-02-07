-- =====================================================
-- Flower Bouquet Management System - Database Schema
-- Execute this in your Supabase SQL Editor
-- =====================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. PROFILES TABLE (extends auth.users) - CREATED FIRST
-- =====================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. HELPER FUNCTION: Get User Role (SECURITY DEFINER)
-- Created AFTER profiles table exists
-- =====================================================
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;

-- =====================================================
-- 3. PROFILES RLS POLICIES (using helper function)
-- =====================================================
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow insert during signup" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.get_user_role(auth.uid()) = 'admin');

-- =====================================================
-- 4. CUSTOMERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  preferences TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage customers" ON public.customers
  FOR ALL USING (auth.role() = 'authenticated');

-- =====================================================
-- 5. SUPPLIERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact TEXT,
  flower_types TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage suppliers" ON public.suppliers
  FOR ALL USING (auth.role() = 'authenticated');

-- =====================================================
-- 6. INVENTORY TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('flower', 'accessory', 'packaging')),
  quantity INTEGER DEFAULT 0,
  unit TEXT,
  min_stock INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage inventory" ON public.inventory
  FOR ALL USING (auth.role() = 'authenticated');

-- =====================================================
-- 7. BOUQUETS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.bouquets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image_url TEXT,
  components JSONB,
  is_seasonal BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bouquets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view bouquets" ON public.bouquets
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage bouquets" ON public.bouquets
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- =====================================================
-- 8. ORDERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  items JSONB NOT NULL DEFAULT '[]',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  delivery_date DATE,
  delivery_time TEXT,
  total_price DECIMAL(10,2),
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage orders" ON public.orders
  FOR ALL USING (auth.role() = 'authenticated');

-- =====================================================
-- 9. TRIGGER FUNCTION: Auto-update updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_customers_updated_at ON public.customers;
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_inventory_updated_at ON public.inventory;
CREATE TRIGGER update_inventory_updated_at
  BEFORE UPDATE ON public.inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 10. SAMPLE DATA
-- =====================================================
INSERT INTO public.bouquets (name, description, price, is_seasonal, is_active) VALUES
  ('Romantic Red Roses', 'A classic bouquet of 12 premium red roses', 1499, false, true),
  ('Spring Garden Mix', 'Fresh seasonal flowers in vibrant colors', 999, true, true),
  ('Elegant White Lilies', 'Pure white lilies symbolizing elegance', 1299, false, true),
  ('Sunflower Delight', 'Bright sunflowers for a cheerful gift', 899, true, true),
  ('Orchid Elegance', 'Exotic purple orchids in a stylish arrangement', 2499, false, true)
ON CONFLICT DO NOTHING;

INSERT INTO public.inventory (item_name, category, quantity, unit, min_stock) VALUES
  ('Red Roses', 'flower', 100, 'stems', 20),
  ('White Lilies', 'flower', 50, 'stems', 15),
  ('Sunflowers', 'flower', 40, 'stems', 10),
  ('Baby Breath', 'flower', 80, 'bunches', 15),
  ('Orchids', 'flower', 25, 'stems', 8),
  ('Tulips', 'flower', 60, 'stems', 15),
  ('Satin Ribbon', 'accessory', 200, 'meters', 50),
  ('Gift Cards', 'accessory', 100, 'pieces', 25),
  ('Decorative Pins', 'accessory', 150, 'pieces', 30),
  ('Kraft Paper Wrap', 'packaging', 80, 'sheets', 20),
  ('Clear Cellophane', 'packaging', 100, 'sheets', 25),
  ('Gift Boxes (Small)', 'packaging', 40, 'pieces', 10),
  ('Gift Boxes (Large)', 'packaging', 30, 'pieces', 8)
ON CONFLICT DO NOTHING;

-- =====================================================
-- COMPLETE! Your database is ready.
-- To make a user admin, run:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';
-- =====================================================
