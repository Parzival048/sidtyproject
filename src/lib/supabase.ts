import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// Types for our database
export interface Profile {
    id: string
    name: string
    email: string
    role: 'admin' | 'employee'
    created_at: string
}

export interface Customer {
    id: string
    name: string
    phone: string | null
    address: string | null
    preferences: string | null
    created_at: string
    updated_at: string
}

export interface Supplier {
    id: string
    name: string
    contact: string | null
    flower_types: string[] | null
    created_at: string
}

export interface InventoryItem {
    id: string
    item_name: string
    category: 'flower' | 'accessory' | 'packaging'
    quantity: number
    unit: string | null
    min_stock: number
    created_at: string
    updated_at: string
}

export interface Bouquet {
    id: string
    name: string
    description: string | null
    price: number
    image_url: string | null
    components: { item_id: string; quantity: number }[] | null
    is_seasonal: boolean
    is_active: boolean
    created_at: string
}

export interface Order {
    id: string
    customer_id: string
    customer?: Customer
    items: { bouquet_id: string; bouquet_name: string; quantity: number; price: number }[]
    status: 'pending' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'
    delivery_date: string | null
    delivery_time: string | null
    total_price: number
    notes: string | null
    created_by: string
    created_at: string
    updated_at: string
}
