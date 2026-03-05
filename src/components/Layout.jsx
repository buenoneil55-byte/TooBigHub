import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ShoppingCart, Shield, User, Droplets, Menu, X } from 'lucide-react';

export default function Layout({ children, session }) {
    const location = useLocation();
    const [isAdmin, setIsAdmin] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        supabase.from('profiles').select('role').eq('id', session.user.id).single()
            .then(({ data }) => { if (data?.role === 'admin') setIsAdmin(true); });
    }, [session]);

    const isActive = (path) => location.pathname === path;

    const links = [
        { path: '/ordering', label: 'Order', icon: <ShoppingCart size={15} /> },
        ...(isAdmin ? [{ path: '/admin', label: 'Admin', icon: <Shield size={15} /> }] : []),
        { path: '/account', label: 'Account', icon: <User size={15} /> },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <nav className="sticky top-0 z-50 shadow-lg" style={{ background: 'linear-gradient(90deg, #1a56db 0%, #1e7af0 100%)' }}>
                <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
                    <Link to="/ordering" className="flex items-center gap-2 text-white font-extrabold text-lg no-underline tracking-tight">
                        <Droplets size={22} className="text-blue-200" />
                        <span>TooBig Hub</span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden sm:flex gap-1 items-center">
                        {links.map(link => (
                            <Link key={link.path} to={link.path}
                                className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg no-underline transition-all ${isActive(link.path)
                                        ? 'bg-white text-blue-700 shadow'
                                        : 'text-blue-100 hover:bg-white/20 hover:text-white'
                                    }`}>
                                {link.icon}{link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Mobile hamburger */}
                    <button className="sm:hidden text-white p-1" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>

                {/* Mobile menu */}
                {menuOpen && (
                    <div className="sm:hidden bg-blue-700 px-4 pb-3 flex flex-col gap-1">
                        {links.map(link => (
                            <Link key={link.path} to={link.path}
                                onClick={() => setMenuOpen(false)}
                                className={`flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-lg no-underline transition-all ${isActive(link.path) ? 'bg-white text-blue-700' : 'text-blue-100 hover:bg-white/20 hover:text-white'
                                    }`}>
                                {link.icon}{link.label}
                            </Link>
                        ))}
                    </div>
                )}
            </nav>
            <main className="flex-1">{children}</main>
        </div>
    );
}