'use client'

import { useEffect, useState } from 'react'
import { supabase, InventoryItem } from '@/lib/supabase'
import { Plus, Search, Edit2, Trash2, X, Package, Minus, PlusCircle, Loader2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function InventoryPage() {
    const [inventory, setInventory] = useState<InventoryItem[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [showModal, setShowModal] = useState(false)
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
    const [showStockModal, setShowStockModal] = useState(false)
    const [stockAction, setStockAction] = useState<{ item: InventoryItem; type: 'add' | 'reduce' } | null>(null)
    const [stockAmount, setStockAmount] = useState('')
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        item_name: '',
        category: 'flower' as 'flower' | 'accessory' | 'packaging',
        quantity: 0,
        unit: '',
        min_stock: 10
    })

    useEffect(() => {
        fetchInventory()
    }, [])

    async function fetchInventory() {
        try {
            const { data, error } = await supabase
                .from('inventory')
                .select('*')
                .order('item_name', { ascending: true })

            if (error) throw error
            setInventory(data || [])
        } catch (error) {
            console.error('Error fetching inventory:', error)
            toast.error('Failed to load inventory')
        } finally {
            setLoading(false)
        }
    }

    function openModal(item?: InventoryItem) {
        if (item) {
            setEditingItem(item)
            setFormData({
                item_name: item.item_name,
                category: item.category,
                quantity: item.quantity,
                unit: item.unit || '',
                min_stock: item.min_stock
            })
        } else {
            setEditingItem(null)
            setFormData({ item_name: '', category: 'flower', quantity: 0, unit: '', min_stock: 10 })
        }
        setShowModal(true)
    }

    function openStockModal(item: InventoryItem, type: 'add' | 'reduce') {
        setStockAction({ item, type })
        setStockAmount('')
        setShowStockModal(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)

        try {
            if (editingItem) {
                const { error } = await supabase
                    .from('inventory')
                    .update({
                        ...formData,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', editingItem.id)

                if (error) throw error
                toast.success('Item updated successfully')
            } else {
                const { error } = await supabase
                    .from('inventory')
                    .insert([formData])

                if (error) throw error
                toast.success('Item added successfully')
            }

            setShowModal(false)
            fetchInventory()
        } catch (error: any) {
            toast.error(error.message || 'Something went wrong')
        } finally {
            setSaving(false)
        }
    }

    async function handleStockUpdate() {
        if (!stockAction || !stockAmount) return

        const amount = parseInt(stockAmount)
        if (isNaN(amount) || amount <= 0) {
            toast.error('Please enter a valid amount')
            return
        }

        const newQuantity = stockAction.type === 'add'
            ? stockAction.item.quantity + amount
            : Math.max(0, stockAction.item.quantity - amount)

        try {
            const { error } = await supabase
                .from('inventory')
                .update({ quantity: newQuantity, updated_at: new Date().toISOString() })
                .eq('id', stockAction.item.id)

            if (error) throw error
            toast.success(`Stock ${stockAction.type === 'add' ? 'added' : 'reduced'} successfully`)
            setShowStockModal(false)
            fetchInventory()
        } catch (error: any) {
            toast.error(error.message || 'Failed to update stock')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this item?')) return

        try {
            const { error } = await supabase
                .from('inventory')
                .delete()
                .eq('id', id)

            if (error) throw error
            toast.success('Item deleted')
            fetchInventory()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete')
        }
    }

    const filteredInventory = inventory.filter(item => {
        const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
        return matchesSearch && matchesCategory
    })

    const lowStockCount = inventory.filter(i => i.quantity <= i.min_stock).length

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'flower': return 'text-pink-400 bg-pink-500/10'
            case 'accessory': return 'text-blue-400 bg-blue-500/10'
            case 'packaging': return 'text-amber-400 bg-amber-500/10'
            default: return 'text-gray-400 bg-gray-500/10'
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Inventory</h1>
                    <p className="text-gray-400 mt-1">Track flowers, accessories, and packaging materials</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary">
                    <Plus className="w-5 h-5" />
                    Add Item
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
                        <Package className="w-6 h-6 text-pink-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{inventory.filter(i => i.category === 'flower').length}</p>
                        <p className="text-sm text-gray-400">Flowers</p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <Package className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{inventory.filter(i => i.category === 'accessory').length}</p>
                        <p className="text-sm text-gray-400">Accessories</p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                        <Package className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{inventory.filter(i => i.category === 'packaging').length}</p>
                        <p className="text-sm text-gray-400">Packaging</p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{lowStockCount}</p>
                        <p className="text-sm text-gray-400">Low Stock</p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="premium-input pl-12"
                        />
                    </div>
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="premium-select md:w-48"
                    >
                        <option value="all">All Categories</option>
                        <option value="flower">Flowers</option>
                        <option value="accessory">Accessories</option>
                        <option value="packaging">Packaging</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                {loading ? (
                    <div className="text-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto" />
                    </div>
                ) : filteredInventory.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No inventory items found</p>
                        <button onClick={() => openModal()} className="btn-secondary mt-4">
                            Add your first item
                        </button>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Item Name</th>
                                <th>Category</th>
                                <th>Quantity</th>
                                <th>Min Stock</th>
                                <th>Status</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInventory.map((item) => (
                                <tr key={item.id} className={item.quantity <= item.min_stock ? 'low-stock' : ''}>
                                    <td className="font-medium">{item.item_name}</td>
                                    <td>
                                        <span className={`badge ${getCategoryColor(item.category)}`}>
                                            {item.category}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="font-semibold">{item.quantity}</span>
                                        {item.unit && <span className="text-gray-400 ml-1">{item.unit}</span>}
                                    </td>
                                    <td className="text-gray-400">{item.min_stock}</td>
                                    <td>
                                        {item.quantity <= item.min_stock ? (
                                            <span className="badge badge-cancelled">Low Stock</span>
                                        ) : (
                                            <span className="badge badge-delivered">In Stock</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => openStockModal(item, 'add')}
                                                className="p-2 hover:bg-green-500/10 rounded-lg transition-colors"
                                                title="Add Stock"
                                            >
                                                <PlusCircle className="w-4 h-4 text-green-400" />
                                            </button>
                                            <button
                                                onClick={() => openStockModal(item, 'reduce')}
                                                className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors"
                                                title="Reduce Stock"
                                            >
                                                <Minus className="w-4 h-4 text-yellow-400" />
                                            </button>
                                            <button
                                                onClick={() => openModal(item)}
                                                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4 text-gray-400" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4 text-red-400" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold">
                                {editingItem ? 'Edit Item' : 'Add Item'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Item Name *</label>
                                <input
                                    type="text"
                                    value={formData.item_name}
                                    onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                                    className="premium-input"
                                    placeholder="e.g., Red Roses"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="form-group">
                                    <label className="form-label">Category *</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                                        className="premium-select"
                                    >
                                        <option value="flower">Flower</option>
                                        <option value="accessory">Accessory</option>
                                        <option value="packaging">Packaging</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Unit</label>
                                    <input
                                        type="text"
                                        value={formData.unit}
                                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                        className="premium-input"
                                        placeholder="e.g., stems, pieces"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="form-group">
                                    <label className="form-label">Initial Quantity</label>
                                    <input
                                        type="number"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                                        className="premium-input"
                                        min="0"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Min Stock Alert</label>
                                    <input
                                        type="number"
                                        value={formData.min_stock}
                                        onChange={(e) => setFormData({ ...formData, min_stock: parseInt(e.target.value) || 10 })}
                                        className="premium-input"
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1">
                                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : editingItem ? 'Update' : 'Add Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Stock Update Modal */}
            {showStockModal && stockAction && (
                <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold">
                                {stockAction.type === 'add' ? 'Add Stock' : 'Reduce Stock'}
                            </h2>
                            <button onClick={() => setShowStockModal(false)} className="p-2 hover:bg-white/5 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-gray-400 mb-4">
                            Current stock for <strong className="text-white">{stockAction.item.item_name}</strong>: {stockAction.item.quantity} {stockAction.item.unit}
                        </p>

                        <div className="form-group">
                            <label className="form-label">Amount to {stockAction.type}</label>
                            <input
                                type="number"
                                value={stockAmount}
                                onChange={(e) => setStockAmount(e.target.value)}
                                className="premium-input"
                                placeholder="Enter quantity"
                                min="1"
                                autoFocus
                            />
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setShowStockModal(false)} className="btn-secondary flex-1">
                                Cancel
                            </button>
                            <button
                                onClick={handleStockUpdate}
                                className={stockAction.type === 'add' ? 'btn-primary flex-1' : 'btn-danger flex-1'}
                            >
                                {stockAction.type === 'add' ? 'Add Stock' : 'Reduce Stock'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
