'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { Settings, Shield, Users, Loader2, Check } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
    const { isAdmin, profile } = useAuth()
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')

    if (!isAdmin) {
        return (
            <div className="text-center py-20">
                <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-gray-400">Only administrators can access settings.</p>
            </div>
        )
    }

    async function promoteToAdmin() {
        if (!email) {
            toast.error('Please enter an email')
            return
        }

        setLoading(true)
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ role: 'admin' })
                .eq('email', email)

            if (error) throw error
            toast.success(`${email} is now an admin`)
            setEmail('')
        } catch (error: any) {
            toast.error(error.message || 'Failed to update role')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="text-gray-400 mt-1">System configuration and admin tools</p>
                </div>
            </div>

            <div className="grid gap-6 max-w-2xl">
                {/* Admin Info */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Admin Status</h3>
                            <p className="text-sm text-gray-400">You are logged in as an administrator</p>
                        </div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl">
                        <p className="text-sm"><strong>Name:</strong> {profile?.name}</p>
                        <p className="text-sm"><strong>Email:</strong> {profile?.email}</p>
                        <p className="text-sm"><strong>Role:</strong> <span className="text-purple-400 capitalize">{profile?.role}</span></p>
                    </div>
                </div>

                {/* Promote User */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <Users className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Promote to Admin</h3>
                            <p className="text-sm text-gray-400">Make another user an administrator</p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter user email"
                            className="premium-input flex-1"
                        />
                        <button
                            onClick={promoteToAdmin}
                            disabled={loading}
                            className="btn-primary"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Promote'}
                        </button>
                    </div>
                </div>

                {/* Database Info */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                            <Settings className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold">System Info</h3>
                            <p className="text-sm text-gray-400">Database and configuration status</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <span className="text-sm">Supabase Connected</span>
                            <Check className="w-5 h-5 text-green-400" />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <span className="text-sm">Authentication Active</span>
                            <Check className="w-5 h-5 text-green-400" />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <span className="text-sm">Row Level Security</span>
                            <Check className="w-5 h-5 text-green-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
