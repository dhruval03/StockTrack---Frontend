'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getAuth, logout } from '@/app/utils/auth';
import { useRouter, usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    BarChart3,
    Package,
    Wallet,
    UserCheck,
    ClipboardList,
    LogOut,
    TrendingUp,
    Store,
    Tags,
    Bell,
    ClipboardCheck
} from 'lucide-react';

const roleBasedLinks = {
    ADMIN: [
        {
            label: 'Dashboard',
            href: '/app/admin/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />
        },
        {
            label: 'Manage Users',
            href: '/app/admin/manage-user',
            icon: <Users className="w-5 h-5" />
        },
        {
            label: 'Manage Warehouse',
            href: '/app/admin/warehouses-management',
            icon: <Store className="w-5 h-5" />
        },
        {
            label: 'Manage Categories',
            href: '/app/admin/categories-management',
            icon: <Tags className="w-5 h-5" />
        },
        {
            label: 'Inventory',
            href: '/app/admin/inventory-management',
            icon: <Package className="w-5 h-5" />
        },
        {
            label: 'Stock Request',
            href: '/app/admin/stock-request',
            icon: <Bell className="w-5 h-5" />
        },
        {
            label: 'Analytics',
            href: '/app/admin/analytics',
            icon: <BarChart3 className="w-5 h-5" />
        },
        {
            label: 'Wallets',
            href: '/app/admin/wallet',
            icon: <Wallet className="w-5 h-5" />
        },
    ],
    MANAGER: [
        {
            label: 'Dashboard',
            href: '/app/manager/dashboard',
            icon: <BarChart3 className="w-5 h-5" />
        },
        {
            label: 'Team Management',
            href: '/app/manager/team',
            icon: <UserCheck className="w-5 h-5" />
        },
        {
            label: 'Inventory',
            href: '/app/manager/inventory-management',
            icon: <Package className="w-5 h-5" />
        },
    ],
    STAFF: [
        {
            label: 'Dashboard',
            href: '/app/staff/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />
        },
        // {
        //     label: 'My Tasks',
        //     href: '/app/staff/task',
        //     icon: <ClipboardList className="w-5 h-5" />
        // },
        {
            label: 'Sales',
            href: '/app/staff/sales',
            icon: <TrendingUp className='w-5 h-5'/>
        }
    ],
};

export default function Sidebar({ isMobileOpen, setIsMobileOpen }) {
    const [user, setUser] = useState(null);
    const [isHovered, setIsHovered] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const { user } = getAuth();
        if (!user) {
            logout();
            router.push('/public/login');
        } else {
            setUser(user);
        }
    }, [router]);

    useEffect(() => {
        // Close mobile menu when clicking outside
        const handleClickOutside = (event) => {
            if (isMobileOpen && !event.target.closest('.sidebar-container') && !event.target.closest('header')) {
                setIsMobileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isMobileOpen, setIsMobileOpen]);

    const handleLogout = () => {
        logout();
        setIsMobileOpen(false);
        router.push('/public/login');
    };

    // Return null if user is not loaded yet
    if (!user) return null;

    const links = roleBasedLinks[user.role] || [];
    const isExpanded = isHovered || isMobileOpen;

    return (
        <>
            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div className="fixed inset-0 bg-opacity-50 z-40 md:hidden" />
            )}

            {/* Sidebar */}
            <aside
                className={`sidebar-container h-full bg-card border-r border-border flex flex-col shadow-lg transition-all duration-300 relative z-40 ${isExpanded ? 'w-72' : 'w-20'
                    } ${isMobileOpen ? 'fixed left-0 top-0' : 'hidden md:flex'
                    }`}
                onMouseEnter={() => !isMobileOpen && setIsHovered(true)}
                onMouseLeave={() => !isMobileOpen && setIsHovered(false)}
            >

                {/* Navigation Section */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {links.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={`group w-full flex items-center space-x-3 px-3 py-3 rounded-xl font-medium transition-all duration-200 ${isActive
                                        ? 'bg-primary text-white shadow-lg'
                                        : 'text-secondary hover:text-foreground hover:bg-muted'
                                    } ${!isExpanded ? 'justify-center' : ''}`}
                                title={!isExpanded ? link.label : ''}
                            >
                                <span className={`transition-colors duration-200 flex-shrink-0 ${isActive ? 'text-white' : 'text-secondary group-hover:text-primary'
                                    }`}>
                                    {link.icon}
                                </span>
                                {isExpanded && (
                                    <>
                                        <span className="font-medium">{link.label}</span>
                                        {isActive && (
                                            <div className="ml-auto">
                                                <div className="w-2 h-2 bg-white rounded-full"></div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer Section */}
                <div className="p-1 space-y-2">
                    {/* Logout Button */}
                    <button
                        onClick={handleLogout}
                        className={`group w-full flex items-center space-x-3 px-4 py-2.5 text-secondary hover:text-error hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-medium transition-all duration-200 border border-transparent hover:border-red-200 dark:hover:border-red-800 ${!isExpanded ? 'justify-center px-3' : ''
                            }`}
                        title={!isExpanded ? 'Logout' : ''}
                    >
                        <LogOut className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                        {isExpanded && <span className="text-sm">Sign out</span>}
                    </button>

                    {/* Footer */}
                    {isExpanded && (
                        <div className="pt-2 border-t border-border">
                            <p className="text-xs text-secondary text-center">© 2024 Inventory System</p>
                        </div>
                    )}
                </div>

            </aside>
        </>
    );
}