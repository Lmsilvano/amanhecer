
import Link from 'next/link';
import { auth, signOut } from '@/auth';
import { LogOut, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarNav } from './sidebar-nav';

export async function Sidebar() {
    const session = await auth();

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-slate-900 text-white">
            <div className="px-3 py-2 flex-1">
                <Link href="/" className="flex items-center pl-3 mb-14">
                    <div className="relative w-8 h-8 mr-4">
                        {/* Logo placeholder */}
                        <div className="w-8 h-8 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-full" />
                    </div>
                    <h1 className="text-2xl font-bold">Amanhecer</h1>
                </Link>
                <SidebarNav />
            </div>
            <div className="px-3 py-2 border-t border-slate-800 pt-4">
                <div className="flex items-center px-4 mb-4 text-sm font-medium text-slate-400">
                    <UserIcon className="h-4 w-4 mr-2" />
                    <span>{session?.user?.name || 'Educador'}</span>
                </div>
                <form
                    action={async () => {
                        'use server';
                        await signOut();
                    }}
                >
                    <Button variant="ghost" className="w-full justify-start text-zinc-400 hover:text-white hover:bg-white/10">
                        <LogOut className="h-5 w-5 mr-3" />
                        Sair
                    </Button>
                </form>
            </div>
        </div>
    );
}
