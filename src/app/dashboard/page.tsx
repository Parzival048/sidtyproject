'use client'

import { useEffect, useState } from 'react'
import { supabase, Order, InventoryItem, Customer, Bouquet } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import {
    ShoppingBag,
    Users,
    Package,
    TrendingUp,
    AlertTriangle,
    Clock,
    CheckCircle,
    Flower2
} from 'lucide-react'

interface DashboardStats {
    totalOrders: number
    pendingOrders: number
    totalCustomers: number
    lowStockItems: number
    todayRevenue: number
    deliveredToday: number
}

export default function DashboardPage() {
    const { profile } = useAuth()
    const [stats, setStats] = useState<DashboardStats>({
        totalOrders: 0,
        pendingOrders: 0,
        totalCustomers: 0,
        lowStockItems: 0,
        todayRevenue: 0,
        deliveredToday: 0
    })
    const [recentOrders, setRecentOrders] = useState<Order[]>([])
    const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
    }, [])

    async function fetchDashboardData() {
        try {
            const today = new Date().toISOString().split('T')[0]

            // Fetch orders
            const { data: orders } = await supabase
                .from('orders')
                .select('*, customer:customers(*)')
                .order('created_at', { ascending: false })
                .limit(5)

            // Fetch all orders for stats
            const { count: totalOrders } = await supabase
                .from('orders')
                .select('*', { count: 'exact', head: true })

            const { count: pendingOrders } = await supabase
                .from('orders')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'pending')

            // Fetch customers count
            const { count: totalCustomers } = await supabase
                .from('customers')
                .select('*', { count: 'exact', head: true })

            // Fetch low stock items
            const { data: inventory } = await supabase
                .from('inventory')
                .select('*')

            const lowStock = inventory?.filter(item => item.quantity <= item.min_stock) || []

            // Today's delivered orders
            const { data: todayOrders } = await supabase
                .from('orders')
                .select('total_price, status')
                .eq('delivery_date', today)

            const deliveredToday = todayOrders?.filter(o => o.status === 'delivered').length || 0
            const todayRevenue = todayOrders?.filter(o => o.status === 'delivered')
                .reduce((sum, o) => sum + (o.total_price || 0), 0) || 0

            setStats({
                totalOrders: totalOrders || 0,
                pendingOrders: pendingOrders || 0,
                totalCustomers: totalCustomers || 0,
                lowStockItems: lowStock.length,
                todayRevenue,
                deliveredToday
            })

            setRecentOrders(orders || [])
            setLowStockItems(lowStock.slice(0, 5))
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status: string) => {
        const badges: Record<string, string> = {
            pending: 'badge-pending',
            preparing: 'badge-preparing',
            out_for_delivery: 'badge-out-for-delivery',
            delivered: 'badge-delivered',
            cancelled: 'badge-cancelled'
        }
        return badges[status] || 'badge-pending'
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-pulse text-gray-400">Loading dashboard...</div>
            </div>
        )
    }

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">
                    Welcome back, <span className="gradient-text">{profile?.name || 'User'}</span> 👋
                </h1>
                <p className="text-gray-400">Here's what's happening with your flower shop today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <ShoppingBag className="w-6 h-6 text-purple-400" />
                        </div>
                        <span className="text-xs font-medium text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
                            +12%
                        </span>
                    </div>
                    <p className="text-3xl font-bold">{stats.totalOrders}</p>
                    <p className="text-gray-400 text-sm">Total Orders</p>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <Clock className="w-6 h-6 text-yellow-400" />
                        </div>
                        {stats.pendingOrders > 0 && (
                            <span className="text-xs font-medium text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">
                                Action needed
                            </span>
                        )}
                    </div>
                    <p className="text-3xl font-bold">{stats.pendingOrders}</p>
                    <p className="text-gray-400 text-sm">Pending Orders</p>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-400" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold">{stats.totalCustomers}</p>
                    <p className="text-gray-400 text-sm">Total Customers</p>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-green-400" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold">₹{stats.todayRevenue.toLocaleString()}</p>
                    <p className="text-gray-400 text-sm">Today's Revenue</p>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Orders */}
                <div className="lg:col-span-2 glass-card p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold">Recent Orders</h2>
                        <a href="/dashboard/orders" className="text-purple-400 hover:text-purple-300 text-sm font-medium">
                            View all →
                        </a>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="text-center py-12">
                            <Flower2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400">No orders yet</p>
                            <p className="text-gray-500 text-sm">Orders will appear here once created</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {recentOrders.map((order) => (
                                <div key={order.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-medium text-sm">
                                            {order.customer?.name?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <p className="font-medium">{order.customer?.name || 'Unknown Customer'}</p>
                                            <p className="text-sm text-gray-400">{order.items?.length || 0} items • ₹{order.total_price}</p>
                                        </div>
                                    </div>
                                    <span className={`badge ${getStatusBadge(order.status)}`}>
                                        {order.status.replace('_', ' ')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Low Stock Alert */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                        <h2 className="text-xl font-semibold">Low Stock Alert</h2>
                    </div>

                    {lowStockItems.length === 0 ? (
                        <div className="text-center py-8">
                            <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
                            <p className="text-gray-400">All stock levels are healthy</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {lowStockItems.map((item) => (
                                <div key={item.id} className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">{item.item_name}</p>
                                        <span className="text-red-400 font-semibold">{item.quantity} left</span>
                                    </div>
                                    <p className="text-sm text-gray-400 capitalize">{item.category}</p>
                                </div>
                            ))}
                            <a href="/dashboard/inventory" className="block text-center text-purple-400 hover:text-purple-300 text-sm font-medium mt-4">
                                Manage Inventory →
                            </a>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">Today's Summary</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-white/[0.02]">
                            <p className="text-2xl font-bold text-green-400">{stats.deliveredToday}</p>
                            <p className="text-sm text-gray-400">Delivered</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/[0.02]">
                            <p className="text-2xl font-bold text-yellow-400">{stats.pendingOrders}</p>
                            <p className="text-sm text-gray-400">To Process</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-white/[0.02]">
                            <p className="text-2xl font-bold text-purple-400">{stats.lowStockItems}</p>
                            <p className="text-sm text-gray-400">Low Stock Items</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/[0.02]">
                            <p className="text-2xl font-bold text-blue-400">{stats.totalCustomers}</p>
                            <p className="text-sm text-gray-400">Customers</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
