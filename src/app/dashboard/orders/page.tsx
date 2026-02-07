'use client'

import { useEffect, useState } from 'react'
import { supabase, Order, Customer, Bouquet } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { Plus, Search, Edit2, Trash2, X, ClipboardList, Loader2, Calendar, Clock, User } from 'lucide-react'
import toast from 'react-hot-toast'

export default function OrdersPage() {
    const { profile } = useAuth()
    const [orders, setOrders] = useState<Order[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [bouquets, setBouquets] = useState<Bouquet[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [showModal, setShowModal] = useState(false)
    const [editingOrder, setEditingOrder] = useState<Order | null>(null)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        customer_id: '',
        delivery_date: '',
        delivery_time: '',
        notes: '',
        status: 'pending' as Order['status']
    })

    const [orderItems, setOrderItems] = useState<{ bouquet_id: string; quantity: number }[]>([])

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            const [ordersRes, customersRes, bouquetsRes] = await Promise.all([
                supabase.from('orders').select('*, customer:customers(*)').order('created_at', { ascending: false }),
                supabase.from('customers').select('*').order('name'),
                supabase.from('bouquets').select('*').eq('is_active', true).order('name')
            ])

            if (ordersRes.error) throw ordersRes.error
            setOrders(ordersRes.data || [])
            setCustomers(customersRes.data || [])
            setBouquets(bouquetsRes.data || [])
        } catch (error) {
            console.error('Error:', error)
            toast.error('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    function openModal(order?: Order) {
        if (order) {
            setEditingOrder(order)
            setFormData({
                customer_id: order.customer_id,
                delivery_date: order.delivery_date || '',
                delivery_time: order.delivery_time || '',
                notes: order.notes || '',
                status: order.status
            })
            setOrderItems(order.items?.map(i => ({ bouquet_id: i.bouquet_id, quantity: i.quantity })) || [])
        } else {
            setEditingOrder(null)
            setFormData({ customer_id: '', delivery_date: '', delivery_time: '', notes: '', status: 'pending' })
            setOrderItems([{ bouquet_id: '', quantity: 1 }])
        }
        setShowModal(true)
    }

    function addOrderItem() {
        setOrderItems([...orderItems, { bouquet_id: '', quantity: 1 }])
    }

    function updateOrderItem(index: number, field: string, value: any) {
        const updated = [...orderItems]
        updated[index] = { ...updated[index], [field]: value }
        setOrderItems(updated)
    }

    function removeOrderItem(index: number) {
        if (orderItems.length > 1) {
            setOrderItems(orderItems.filter((_, i) => i !== index))
        }
    }

    function calculateTotal() {
        return orderItems.reduce((sum, item) => {
            const bouquet = bouquets.find(b => b.id === item.bouquet_id)
            return sum + (bouquet?.price || 0) * item.quantity
        }, 0)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()

        if (!formData.customer_id) {
            toast.error('Please select a customer')
            return
        }

        if (orderItems.some(i => !i.bouquet_id || i.quantity < 1)) {
            toast.error('Please complete all order items')
            return
        }

        setSaving(true)

        const items = orderItems.map(item => {
            const bouquet = bouquets.find(b => b.id === item.bouquet_id)
            return {
                bouquet_id: item.bouquet_id,
                bouquet_name: bouquet?.name || '',
                quantity: item.quantity,
                price: bouquet?.price || 0
            }
        })

        const orderData = {
            customer_id: formData.customer_id,
            items,
            status: formData.status,
            delivery_date: formData.delivery_date || null,
            delivery_time: formData.delivery_time || null,
            notes: formData.notes || null,
            total_price: calculateTotal(),
            created_by: profile?.id,
            updated_at: new Date().toISOString()
        }

        try {
            if (editingOrder) {
                const { error } = await supabase
                    .from('orders')
                    .update(orderData)
                    .eq('id', editingOrder.id)

                if (error) throw error
                toast.success('Order updated successfully')
            } else {
                const { error } = await supabase
                    .from('orders')
                    .insert([orderData])

                if (error) throw error
                toast.success('Order created successfully')
            }

            setShowModal(false)
            fetchData()
        } catch (error: any) {
            toast.error(error.message || 'Something went wrong')
        } finally {
            setSaving(false)
        }
    }

    async function updateStatus(orderId: string, newStatus: Order['status']) {
        try {
            const { error } = await supabase
                .from('orders')
                .update({ status: newStatus, updated_at: new Date().toISOString() })
                .eq('id', orderId)

            if (error) throw error
            toast.success(`Status updated to ${newStatus.replace('_', ' ')}`)
            fetchData()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this order?')) return

        try {
            const { error } = await supabase.from('orders').delete().eq('id', id)
            if (error) throw error
            toast.success('Order deleted')
            fetchData()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    const filteredOrders = orders.filter(o => {
        const matchesSearch = o.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            o.items?.some(i => i.bouquet_name?.toLowerCase().includes(searchQuery.toLowerCase()))
        const matchesStatus = statusFilter === 'all' || o.status === statusFilter
        return matchesSearch && matchesStatus
    })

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

    const statusOptions: Order['status'][] = ['pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Orders</h1>
                    <p className="text-gray-400 mt-1">Manage bouquet orders and deliveries</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary">
                    <Plus className="w-5 h-5" />
                    New Order
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by customer or bouquet..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="premium-input pl-12"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="premium-select md:w-48"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto" />
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="glass-card py-12 text-center">
                        <ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No orders found</p>
                        <button onClick={() => openModal()} className="btn-secondary mt-4">
                            Create your first order
                        </button>
                    </div>
                ) : (
                    filteredOrders.map((order) => (
                        <div key={order.id} className="glass-card p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold shrink-0">
                                        {order.customer?.name?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">{order.customer?.name || 'Unknown Customer'}</h3>
                                        <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-400">
                                            {order.delivery_date && (
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    {new Date(order.delivery_date).toLocaleDateString()}
                                                </span>
                                            )}
                                            {order.delivery_time && (
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {order.delivery_time}
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-2 text-sm">
                                            {order.items?.map((item, i) => (
                                                <span key={i} className="inline-block mr-2 px-2 py-1 rounded bg-white/5">
                                                    {item.bouquet_name} × {item.quantity}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 lg:gap-6">
                                    <div className="text-right">
                                        <p className="text-2xl font-bold">₹{order.total_price}</p>
                                        <select
                                            value={order.status}
                                            onChange={(e) => updateStatus(order.id, e.target.value as Order['status'])}
                                            className={`text-xs font-semibold mt-1 px-3 py-1 rounded-full border-none cursor-pointer ${getStatusBadge(order.status)}`}
                                        >
                                            {statusOptions.map(s => (
                                                <option key={s} value={s}>{s.replace('_', ' ')}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => openModal(order)} className="p-2 hover:bg-white/5 rounded-lg">
                                            <Edit2 className="w-4 h-4 text-gray-400" />
                                        </button>
                                        <button onClick={() => handleDelete(order.id)} className="p-2 hover:bg-red-500/10 rounded-lg">
                                            <Trash2 className="w-4 h-4 text-red-400" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold">{editingOrder ? 'Edit Order' : 'New Order'}</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="form-group col-span-2">
                                    <label className="form-label">Customer *</label>
                                    <select
                                        value={formData.customer_id}
                                        onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                                        className="premium-select"
                                        required
                                    >
                                        <option value="">Select customer</option>
                                        {customers.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Delivery Date</label>
                                    <input
                                        type="date"
                                        value={formData.delivery_date}
                                        onChange={(e) => setFormData({ ...formData, delivery_date: e.target.value })}
                                        className="premium-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Delivery Time</label>
                                    <input
                                        type="time"
                                        value={formData.delivery_time}
                                        onChange={(e) => setFormData({ ...formData, delivery_time: e.target.value })}
                                        className="premium-input"
                                    />
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="mb-4">
                                <label className="form-label">Order Items</label>
                                <div className="space-y-3">
                                    {orderItems.map((item, index) => (
                                        <div key={index} className="flex gap-3 items-center">
                                            <select
                                                value={item.bouquet_id}
                                                onChange={(e) => updateOrderItem(index, 'bouquet_id', e.target.value)}
                                                className="premium-select flex-1"
                                            >
                                                <option value="">Select bouquet</option>
                                                {bouquets.map(b => (
                                                    <option key={b.id} value={b.id}>{b.name} - ₹{b.price}</option>
                                                ))}
                                            </select>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 1)}
                                                className="premium-input w-24"
                                                min="1"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeOrderItem(index)}
                                                className="p-2 hover:bg-red-500/10 rounded-lg"
                                            >
                                                <X className="w-4 h-4 text-red-400" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button type="button" onClick={addOrderItem} className="btn-secondary mt-3 w-full">
                                    <Plus className="w-4 h-4" /> Add Item
                                </button>
                            </div>

                            {editingOrder && (
                                <div className="form-group">
                                    <label className="form-label">Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Order['status'] })}
                                        className="premium-select"
                                    >
                                        {statusOptions.map(s => (
                                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="premium-input"
                                    rows={2}
                                    placeholder="Special instructions..."
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl mt-6">
                                <span className="text-lg font-medium">Total Amount</span>
                                <span className="text-2xl font-bold gradient-text">₹{calculateTotal()}</span>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1">
                                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : editingOrder ? 'Update Order' : 'Create Order'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
