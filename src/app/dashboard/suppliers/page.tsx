'use client'

import { useEffect, useState } from 'react'
import { supabase, Supplier } from '@/lib/supabase'
import { Plus, Search, Edit2, Trash2, X, Truck, Phone, Flower2, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        contact: '',
        flower_types: ''
    })

    useEffect(() => {
        fetchSuppliers()
    }, [])

    async function fetchSuppliers() {
        try {
            const { data, error } = await supabase
                .from('suppliers')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setSuppliers(data || [])
        } catch (error) {
            console.error('Error fetching suppliers:', error)
            toast.error('Failed to load suppliers')
        } finally {
            setLoading(false)
        }
    }

    function openModal(supplier?: Supplier) {
        if (supplier) {
            setEditingSupplier(supplier)
            setFormData({
                name: supplier.name,
                contact: supplier.contact || '',
                flower_types: supplier.flower_types?.join(', ') || ''
            })
        } else {
            setEditingSupplier(null)
            setFormData({ name: '', contact: '', flower_types: '' })
        }
        setShowModal(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)

        const flowerTypesArray = formData.flower_types
            .split(',')
            .map(t => t.trim())
            .filter(Boolean)

        try {
            if (editingSupplier) {
                const { error } = await supabase
                    .from('suppliers')
                    .update({
                        name: formData.name,
                        contact: formData.contact || null,
                        flower_types: flowerTypesArray.length > 0 ? flowerTypesArray : null
                    })
                    .eq('id', editingSupplier.id)

                if (error) throw error
                toast.success('Supplier updated successfully')
            } else {
                const { error } = await supabase
                    .from('suppliers')
                    .insert([{
                        name: formData.name,
                        contact: formData.contact || null,
                        flower_types: flowerTypesArray.length > 0 ? flowerTypesArray : null
                    }])

                if (error) throw error
                toast.success('Supplier added successfully')
            }

            setShowModal(false)
            fetchSuppliers()
        } catch (error: any) {
            toast.error(error.message || 'Something went wrong')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this supplier?')) return

        try {
            const { error } = await supabase
                .from('suppliers')
                .delete()
                .eq('id', id)

            if (error) throw error
            toast.success('Supplier deleted')
            fetchSuppliers()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete')
        }
    }

    const filteredSuppliers = suppliers.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.contact?.includes(searchQuery) ||
        s.flower_types?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Suppliers</h1>
                    <p className="text-gray-400 mt-1">Manage your flower and material suppliers</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary">
                    <Plus className="w-5 h-5" />
                    Add Supplier
                </button>
            </div>

            {/* Search */}
            <div className="glass-card p-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search suppliers by name, contact, or flower types..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="premium-input pl-12"
                    />
                </div>
            </div>

            {/* Grid View */}
            {loading ? (
                <div className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto" />
                </div>
            ) : filteredSuppliers.length === 0 ? (
                <div className="glass-card py-12 text-center">
                    <Truck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No suppliers found</p>
                    <button onClick={() => openModal()} className="btn-secondary mt-4">
                        Add your first supplier
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSuppliers.map((supplier) => (
                        <div key={supplier.id} className="glass-card p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                                    <Truck className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => openModal(supplier)}
                                        className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4 text-gray-400" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(supplier.id)}
                                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4 text-red-400" />
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-lg font-semibold mb-2">{supplier.name}</h3>

                            {supplier.contact && (
                                <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
                                    <Phone className="w-4 h-4" />
                                    {supplier.contact}
                                </div>
                            )}

                            {supplier.flower_types && supplier.flower_types.length > 0 && (
                                <div className="mt-4">
                                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                        <Flower2 className="w-3 h-3" /> Supplies
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {supplier.flower_types.map((type, i) => (
                                            <span key={i} className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-400">
                                                {type}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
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
                                {editingSupplier ? 'Edit Supplier' : 'Add Supplier'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Supplier Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="premium-input"
                                    placeholder="e.g., Fresh Blooms Ltd."
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Contact Number</label>
                                <input
                                    type="tel"
                                    value={formData.contact}
                                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                    className="premium-input"
                                    placeholder="+91 98765 43210"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Flower Types (comma separated)</label>
                                <input
                                    type="text"
                                    value={formData.flower_types}
                                    onChange={(e) => setFormData({ ...formData, flower_types: e.target.value })}
                                    className="premium-input"
                                    placeholder="Roses, Lilies, Tulips, Orchids"
                                />
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1">
                                    {saving ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        editingSupplier ? 'Update Supplier' : 'Add Supplier'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
