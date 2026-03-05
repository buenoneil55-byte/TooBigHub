import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Eye, EyeOff } from 'lucide-react';

const LOGO = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699edff6006c00ddd2e3821f/744a89284_image.png';

export default function Login() {
    const [tab, setTab] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message);
        setLoading(false);
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
        setLoading(true);
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) { setError(error.message); }
        else { setSuccess('Account created! Check your email to confirm, then log in.'); setTab('login'); }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4"
            style={{ background: 'linear-gradient(160deg, #1a6fc4 0%, #5ba8f5 50%, #a8d4ff 100%)' }}>
            <div className="w-full max-w-sm bg-white/95 rounded-2xl shadow-2xl overflow-hidden">

                {/* Logo */}
                <div className="text-center py-7 px-6" style={{ background: 'linear-gradient(135deg, #1a6fc4, #3b9eff)' }}>
                    <img src={LOGO} alt="Too Big" className="w-28 h-28 rounded-full object-cover mx-auto border-4 border-white/80 shadow-lg" />
                    <h1 className="text-white font-bold text-xl mt-3">TooBig Hub</h1>
                    <p className="text-white/80 text-xs mt-1 tracking-wide">"YOUR WATER EXPERIENCE, IS OUR EXCELLENCE!"</p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-border">
                    {['login', 'signup'].map(t => (
                        <button key={t} onClick={() => { setTab(t); setError(''); setSuccess(''); }}
                            className={`flex-1 py-3 text-sm font-bold uppercase tracking-wide transition-colors border-b-2 ${tab === t ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-muted-foreground bg-muted/50'
                                }`}>
                            {t === 'login' ? 'Login' : 'Sign Up'}
                        </button>
                    ))}
                </div>

                {/* Form */}
                <div className="p-6">
                    {success && <div className="bg-green-50 text-green-800 text-sm p-3 rounded-lg mb-4">{success}</div>}
                    {error && <div className="bg-red-50 text-red-800 text-sm p-3 rounded-lg mb-4">{error}</div>}
                    <form onSubmit={tab === 'login' ? handleLogin : handleSignup} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-blue-900 mb-1.5">Email Address</label>
                            <Input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="you@email.com" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-blue-900 mb-1.5">Password</label>
                            <div className="relative">
                                <Input
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="••••••••"
                                    className="pr-10"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        {tab === 'signup' && (
                            <div>
                                <label className="block text-xs font-semibold text-blue-900 mb-1.5">Confirm Password</label>
                                <div className="relative">
                                    <Input
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        required
                                        placeholder="••••••••"
                                        className="pr-10"
                                    />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                        )}
                        <Button type="submit" disabled={loading} className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md" size="lg">
                            {loading ? 'Please wait...' : tab === 'login' ? '🔑 Login' : '✨ Create Account'}
                        </Button>
                    </form>
                    <p className="text-center text-xs text-muted-foreground mt-5">💧 Too Big Water Station - Luwasan, Sulucan, Angat, Bulacan</p>
                </div>
            </div>
        </div>
    );
}