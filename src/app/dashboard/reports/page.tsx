'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { BarChart3, TrendingUp, Flower2, Package, Loader2, Calendar, DollarSign } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

interface SalesData {
    date: string
    total: number
    orders: number
}

interface PopularBouquet {
    name: string
    count: number
}

interface InventoryConsumption {
    name: string
    used: number
    category: string
}

export default function ReportsPage() {
    const [loading, setLoading] = useState(true)
    const [dateRange, setDateRange] = useState('7')
    const [salesData, setSalesData] = useState<SalesData[]>([])
    const [popularBouquets, setPopularBouquets] = useState<PopularBouquet[]>([])
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        deliveryRate: 0
    })

    useEffect(() => {
        fetchReportsData()
    }, [dateRange])

    async function fetchReportsData() {
        setLoading(true)
        try {
            const daysAgo = new Date()
            daysAgo.setDate(daysAgo.getDate() - parseInt(dateRange))

            // Fetch orders for date range
            const { data: orders } = await supabase
                .from('orders')
                .select('*')
                .gte('created_at', daysAgo.toISOString())
                .order('created_at', { ascending: true })

            if (orders) {
                // Calculate daily sales
                const dailySales: Record<string, { total: number; orders: number }> = {}

                orders.forEach(order => {
                    const date = new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    if (!dailySales[date]) {
                        dailySales[date] = { total: 0, orders: 0 }
                    }
                    dailySales[date].total += order.total_price || 0
                    dailySales[date].orders += 1
                })

                setSalesData(Object.entries(dailySales).map(([date, data]) => ({
                    date,
                    total: data.total,
                    orders: data.orders
                })))

                // Calculate popular bouquets
                const bouquetCounts: Record<string, number> = {}
                orders.forEach(order => {
                    order.items?.forEach((item: any) => {
                        const name = item.bouquet_name || 'Unknown'
                        bouquetCounts[name] = (bouquetCounts[name] || 0) + item.quantity
                    })
                })

                setPopularBouquets(
                    Object.entries(bouquetCounts)
                        .map(([name, count]) => ({ name, count }))
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 5)
                )

                // Calculate stats
                const totalRevenue = orders.reduce((sum, o) => sum + (o.total_price || 0), 0)
                const deliveredOrders = orders.filter(o => o.status === 'delivered').length

                setStats({
                    totalRevenue,
                    totalOrders: orders.length,
                    avgOrderValue: orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0,
                    deliveryRate: orders.length > 0 ? Math.round((deliveredOrders / orders.length) * 100) : 0
                })
            }
        } catch (error) {
            console.error('Error fetching reports:', error)
        } finally {
            setLoading(false)
        }
    }

    const COLORS = ['#d946ef', '#a855f7', '#8b5cf6', '#6366f1', '#3b82f6']

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Reports & Analytics</h1>
                    <p className="text-gray-400 mt-1">Track your business performance</p>
                </div>
                <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="premium-select w-48"
                >
                    <option value="7">Last 7 days</option>
                    <option value="14">Last 14 days</option>
                    <option value="30">Last 30 days</option>
                    <option value="90">Last 90 days</option>
                </select>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                </div>
            ) : (
                <>
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="stat-card">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                                    <DollarSign className="w-5 h-5 text-green-400" />
                                </div>
                                <span className="text-gray-400 text-sm">Total Revenue</span>
                            </div>
                            <p className="text-3xl font-bold">₹{stats.totalRevenue.toLocaleString()}</p>
                        </div>

                        <div className="stat-card">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                    <Package className="w-5 h-5 text-purple-400" />
                                </div>
                                <span className="text-gray-400 text-sm">Total Orders</span>
                            </div>
                            <p className="text-3xl font-bold">{stats.totalOrders}</p>
                        </div>

                        <div className="stat-card">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                    <TrendingUp className="w-5 h-5 text-blue-400" />
                                </div>
                                <span className="text-gray-400 text-sm">Avg Order Value</span>
                            </div>
                            <p className="text-3xl font-bold">₹{stats.avgOrderValue}</p>
                        </div>

                        <div className="stat-card">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center">
                                    <Flower2 className="w-5 h-5 text-pink-400" />
                                </div>
                                <span className="text-gray-400 text-sm">Delivery Rate</span>
                            </div>
                            <p className="text-3xl font-bold">{stats.deliveryRate}%</p>
                        </div>
                    </div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Sales Chart */}
                        <div className="glass-card p-6">
                            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <BarChart3 className="w-5 h-5 text-purple-400" />
                                Daily Sales
                            </h3>

                            {salesData.length === 0 ? (
                                <div className="h-64 flex items-center justify-center text-gray-400">
                                    No sales data for this period
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={salesData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                        <XAxis dataKey="date" stroke="#888" fontSize={12} />
                                        <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => `₹${v}`} />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#1a1a24',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '12px'
                                            }}
                                            formatter={(value: any) => [`₹${value}`, 'Revenue']}
                                        />
                                        <Bar dataKey="total" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
                                        <defs>
                                            <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#d946ef" />
                                                <stop offset="100%" stopColor="#8b5cf6" />
                                            </linearGradient>
                                        </defs>
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Popular Bouquets */}
                        <div className="glass-card p-6">
                            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <Flower2 className="w-5 h-5 text-pink-400" />
                                Popular Bouquets
                            </h3>

                            {popularBouquets.length === 0 ? (
                                <div className="h-64 flex items-center justify-center text-gray-400">
                                    No bouquet data available
                                </div>
                            ) : (
                                <div className="flex items-center gap-6">
                                    <ResponsiveContainer width="50%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={popularBouquets}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="count"
                                            >
                                                {popularBouquets.map((_, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{
                                                    background: '#1a1a24',
                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                    borderRadius: '12px'
                                                }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="flex-1 space-y-3">
                                        {popularBouquets.map((bouquet, index) => (
                                            <div key={bouquet.name} className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ background: COLORS[index % COLORS.length] }}
                                                    />
                                                    <span className="text-sm truncate max-w-[120px]">{bouquet.name}</span>
                                                </div>
                                                <span className="text-sm font-semibold">{bouquet.count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Orders Trend */}
                        <div className="glass-card p-6 lg:col-span-2">
                            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-green-400" />
                                Orders Trend
                            </h3>

                            {salesData.length === 0 ? (
                                <div className="h-48 flex items-center justify-center text-gray-400">
                                    No order data for this period
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={200}>
                                    <LineChart data={salesData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                        <XAxis dataKey="date" stroke="#888" fontSize={12} />
                                        <YAxis stroke="#888" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#1a1a24',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '12px'
                                            }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="orders"
                                            stroke="#22c55e"
                                            strokeWidth={3}
                                            dot={{ fill: '#22c55e', strokeWidth: 2 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
