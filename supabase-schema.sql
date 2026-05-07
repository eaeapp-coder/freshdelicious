-- Run this in your Supabase SQL Editor to create the necessary tables and allow anonymous access for development.

-- 1. Create 'products' table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" BIGINT NOT NULL,
  "updatedAt" BIGINT NOT NULL
);

-- 2. Create 'gallery' table
CREATE TABLE IF NOT EXISTS gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "imageUrl" TEXT NOT NULL,
  "createdAt" BIGINT NOT NULL
);

-- 3. Create 'settings' table
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY,
  "whatsappNumber" TEXT,
  "doorDashUrl" TEXT,
  "uberEatsUrl" TEXT,
  "openingHours" TEXT,
  "updatedAt" BIGINT
);

-- Enable Realtime for all tables safely
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'products') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE products;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'gallery') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE gallery;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'settings') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE settings;
  END IF;
END $$;

-- Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any to avoid errors when re-running
DROP POLICY IF EXISTS "Allow public access on products" ON products;
DROP POLICY IF EXISTS "Allow public access on gallery" ON gallery;
DROP POLICY IF EXISTS "Allow public access on settings" ON settings;

-- Create policies to allow all operations for development
CREATE POLICY "Allow public access on products" ON products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access on gallery" ON gallery FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access on settings" ON settings FOR ALL USING (true) WITH CHECK (true);
