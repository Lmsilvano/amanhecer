'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Calendar, Settings, LogOut, Bell, StickyNote, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

const routes = [
    {
        label: 'Plantão',
        icon: Home,
        href: '/',
        color: 'text-sky-500',
    },
    {
        label: 'Lembretes',
        icon: Bell,
        href: '/lembretes',
        color: 'text-yellow-500',
    },
    {
        label: 'Residentes',
        icon: Users,
        href: '/residentes',
        color: 'text-violet-500',
    },
    {
        label: 'Histórico',
        icon: Calendar,
        href: '/historico',
        color: 'text-pink-700',
    },
    {
        label: 'Configurações',
        icon: Settings,
        href: '/configuracoes',
        color: 'text-gray-500',
    },
];

export function SidebarNav() {
    const pathname = usePathname();

    return (
        <div className="space-y-1">
            {routes.map((route) => (
                <Link
                    key={route.href}
                    href={route.href}
                    className={cn(
                        'text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition',
                        pathname === route.href || (route.href !== '/' && pathname.startsWith(route.href))
                            ? 'text-white bg-white/10'
                            : 'text-zinc-400'
                    )}
                >
                    <div className="flex items-center flex-1">
                        <route.icon className={cn('h-5 w-5 mr-3', route.color)} />
                        {route.label}
                    </div>
                </Link>
            ))}
        </div>
    );
}
