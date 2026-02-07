'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import {
    Flower2,
    LayoutDashboard,
    Users,
    Truck,
    Package,
    ShoppingBag,
    ClipboardList,
    BarChart3,
    Settings,
    LogOut,
    Crown
} from 'lucide-react'

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/customers', label: 'Customers', icon: Users },
    { href: '/dashboard/suppliers', label: 'Suppliers', icon: Truck },
    { href: '/dashboard/inventory', label: 'Inventory', icon: Package },
    { href: '/dashboard/bouquets', label: 'Bouquets', icon: Flower2 },
    { href: '/dashboard/orders', label: 'Orders', icon: ClipboardList },
    { href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
]

export default function Sidebar() {
    const pathname = usePathname()
    const { profile, signOut, isAdmin } = useAuth()

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10 px-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                    <Flower2 className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold">Bloom & Petal</h1>
                    <p className="text-xs text-gray-400">Management System</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">Menu</p>
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-link ${isActive ? 'active' : ''}`}
                        >
                            <Icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    )
                })}

                {isAdmin && (
                    <>
                        <div className="h-px bg-white/5 my-4" />
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">Admin</p>
                        <Link
                            href="/dashboard/settings"
                            className={`sidebar-link ${pathname === '/dashboard/settings' ? 'active' : ''}`}
                        >
                            <Settings className="w-5 h-5" />
                            Settings
                        </Link>
                    </>
                )}
            </nav>

            {/* User Section */}
            <div className="mt-auto pt-4 border-t border-white/5">
                <div className="glass-card p-4 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold">
                            {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{profile?.name || 'User'}</p>
                            <div className="flex items-center gap-1">
                                {isAdmin && <Crown className="w-3 h-3 text-yellow-500" />}
                                <p className="text-xs text-gray-400 capitalize">{profile?.role || 'Employee'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => signOut()}
                    className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </button>
            </div>
        </aside>
    )
}
