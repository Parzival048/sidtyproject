'use client'

import { useEffect, useState } from 'react'
import { supabase, Bouquet } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { Plus, Search, Edit2, Trash2, X, Flower2, DollarSign, Loader2, Star, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BouquetsPage() {
    const { isAdmin } = useAuth()
    const [bouquets, setBouquets] = useState<Bouquet[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [editingBouquet, setEditingBouquet] = useState<Bouquet | null>(null)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: 0,
        image_url: '',
        is_seasonal: false,
        is_active: true
    })

    useEffect(() => {
        fetchBouquets()
    }, [])

    async function fetchBouquets() {
        try {
            const { data, error } = await supabase
                .from('bouquets')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                // Check if this is a "relation does not exist" error (table missing)
                if (error.code === '42P01' || error.message?.includes('does not exist')) {
                    console.error('Database table "bouquets" not found. Please run the schema.sql in Supabase.')
                    toast.error('Database not initialized. Run schema.sql in Supabase SQL Editor.')
                } else {
                    throw error
                }
                return
            }
            setBouquets(data || [])
        } catch (error: any) {
            console.error('Error fetching bouquets:', error?.message || error)
            toast.error(error?.message || 'Failed to load bouquets')
        } finally {
            setLoading(false)
        }
    }

    function openModal(bouquet?: Bouquet) {
        if (bouquet) {
            setEditingBouquet(bouquet)
            setFormData({
                name: bouquet.name,
                description: bouquet.description || '',
                price: bouquet.price,
                image_url: bouquet.image_url || '',
                is_seasonal: bouquet.is_seasonal,
                is_active: bouquet.is_active
            })
        } else {
            setEditingBouquet(null)
            setFormData({ name: '', description: '', price: 0, image_url: '', is_seasonal: false, is_active: true })
        }
        setShowModal(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()

        if (!isAdmin) {
            toast.error('Only admins can modify bouquet prices')
            return
        }

        setSaving(true)

        try {
            if (editingBouquet) {
                const { error } = await supabase
                    .from('bouquets')
                    .update(formData)
                    .eq('id', editingBouquet.id)

                if (error) throw error
                toast.success('Bouquet updated successfully')
            } else {
                const { error } = await supabase
                    .from('bouquets')
                    .insert([formData])

                if (error) throw error
                toast.success('Bouquet added successfully')
            }

            setShowModal(false)
            fetchBouquets()
        } catch (error: any) {
            toast.error(error.message || 'Something went wrong')
        } finally {
            setSaving(false)
        }
    }

    async function toggleActive(bouquet: Bouquet) {
        if (!isAdmin) {
            toast.error('Only admins can modify bouquets')
            return
        }

        try {
            const { error } = await supabase
                .from('bouquets')
                .update({ is_active: !bouquet.is_active })
                .eq('id', bouquet.id)

            if (error) throw error
            toast.success(bouquet.is_active ? 'Bouquet hidden' : 'Bouquet activated')
            fetchBouquets()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    async function handleDelete(id: string) {
        if (!isAdmin) {
            toast.error('Only admins can delete bouquets')
            return
        }

        if (!confirm('Are you sure you want to delete this bouquet?')) return

        try {
            const { error } = await supabase
                .from('bouquets')
                .delete()
                .eq('id', id)

            if (error) throw error
            toast.success('Bouquet deleted')
            fetchBouquets()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete')
        }
    }

    const filteredBouquets = bouquets.filter(b =>
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Bouquets</h1>
                    <p className="text-gray-400 mt-1">Manage your bouquet catalog</p>
                </div>
                {isAdmin && (
                    <button onClick={() => openModal()} className="btn-primary">
                        <Plus className="w-5 h-5" />
                        Add Bouquet
                    </button>
                )}
            </div>

            {/* Search */}
            <div className="glass-card p-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search bouquets..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="premium-input pl-12"
                    />
                </div>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto" />
                </div>
            ) : filteredBouquets.length === 0 ? (
                <div className="glass-card py-12 text-center">
                    <Flower2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No bouquets found</p>
                    {isAdmin && (
                        <button onClick={() => openModal()} className="btn-secondary mt-4">
                            Add your first bouquet
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredBouquets.map((bouquet) => (
                        <div
                            key={bouquet.id}
                            className={`glass-card overflow-hidden ${!bouquet.is_active ? 'opacity-60' : ''}`}
                        >
                            {/* Image */}
                            <div className="relative h-48 bg-gradient-to-br from-purple-900/50 to-pink-900/50 flex items-center justify-center">
                                {bouquet.image_url ? (
                                    <img
                                        src={bouquet.image_url}
                                        alt={bouquet.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Flower2 className="w-16 h-16 text-purple-400/50" />
                                )}
                                {bouquet.is_seasonal && (
                                    <span className="absolute top-3 left-3 badge bg-amber-500/20 text-amber-400">
                                        <Star className="w-3 h-3 mr-1" /> Seasonal
                                    </span>
                                )}
                                {!bouquet.is_active && (
                                    <span className="absolute top-3 right-3 badge bg-gray-500/20 text-gray-400">
                                        Hidden
                                    </span>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-5">
                                <h3 className="text-lg font-semibold mb-2">{bouquet.name}</h3>
                                {bouquet.description && (
                                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">{bouquet.description}</p>
                                )}

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1">
                                        <DollarSign className="w-5 h-5 text-green-400" />
                                        <span className="text-2xl font-bold">₹{bouquet.price}</span>
                                    </div>

                                    {isAdmin && (
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => toggleActive(bouquet)}
                                                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                                                title={bouquet.is_active ? 'Hide' : 'Show'}
                                            >
                                                {bouquet.is_active ? (
                                                    <EyeOff className="w-4 h-4 text-gray-400" />
                                                ) : (
                                                    <Eye className="w-4 h-4 text-green-400" />
                                                )}
                                            </button>
                                            <button
                                                onClick={() => openModal(bouquet)}
                                                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4 text-gray-400" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(bouquet.id)}
                                                className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4 text-red-400" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold">
                                {editingBouquet ? 'Edit Bouquet' : 'Add Bouquet'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Bouquet Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="premium-input"
                                    placeholder="e.g., Romantic Red Roses"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="premium-input"
                                    rows={3}
                                    placeholder="Describe this beautiful bouquet..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="form-group">
                                    <label className="form-label">Price (₹) *</label>
                                    <input
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                        className="premium-input"
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Image URL</label>
                                    <input
                                        type="url"
                                        value={formData.image_url}
                                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                        className="premium-input"
                                        placeholder="https://..."
                                    />
                                </div>
                            </div>

                            <div className="flex gap-6 mt-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_seasonal}
                                        onChange={(e) => setFormData({ ...formData, is_seasonal: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-600 bg-white/5 text-purple-500 focus:ring-purple-500"
                                    />
                                    <span className="text-sm">Seasonal Bouquet</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-600 bg-white/5 text-purple-500 focus:ring-purple-500"
                                    />
                                    <span className="text-sm">Active (visible to orders)</span>
                                </label>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1">
                                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : editingBouquet ? 'Update' : 'Add Bouquet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
