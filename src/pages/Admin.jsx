import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Select } from '../components/ui/select';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import OrderCard from '../components/OrderCard';
import { Search, DollarSign, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const STATUSES = ['All', 'Pending', 'Processing', 'Delivered', 'Cancelled'];

const PRICE_FIELDS = [
    { key: 'slim_price', label: 'Slim' },
    { key: 'round_price', label: 'Round' },
    { key: 'pet_price', label: 'Pet Bottles' },
    { key: 'big_cups_price', label: 'Big Cups' },
    { key: 'small_cups_price', label: 'Small Cups' },
];

export default function Admin() {
    const [adminTab, setAdminTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [prices, setPrices] = useState({ slim_price: 30, round_price: 30, pet_price: 15, big_cups_price: 5, small_cups_price: 3 });
    const [showPriceEditor, setShowPriceEditor] = useState(false);
    const [savingPrices, setSavingPrices] = useState(false);

    useEffect(() => {
        supabase.from('orders').select('*').order('created_at', { ascending: false })
            .then(({ data }) => setOrders(data || []));
        supabase.from('product_prices').select('*').eq('id', 1).single()
            .then(({ data }) => { if (data) setPrices(data); });
        supabase.from('feedbacks').select('*').order('created_at', { ascending: false })
            .then(({ data }) => setFeedbacks(data || []));
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    };

    const handleSavePrices = async () => {
        setSavingPrices(true);
        const { error } = await supabase.from('product_prices').upsert({ id: 1, ...prices });
        setSavingPrices(false);
        if (error) { toast.error('Failed to save prices.'); return; }
        toast.success('Prices updated!');
    };

    const filtered = orders
        .filter(o => filter === 'All' || o.status === filter)
        .filter(o => !search.trim() ||
            o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
            o.created_by?.toLowerCase().includes(search.toLowerCase()) ||
            o.full_name?.toLowerCase().includes(search.toLowerCase())
        );
    return (
        <div className="max-w-2xl mx-auto px-4 py-5">
            <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>

            {/* Admin Tabs */}
            <div className="flex gap-2 mb-5">
                {['orders', 'feedbacks'].map(t => (
                    <button key={t} onClick={() => setAdminTab(t)}
                        className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-colors ${adminTab === t ? 'bg-blue-600 text-white shadow' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                            }`}>
                        {t === 'orders' ? 'Orders (' + orders.length + ')' : 'Feedbacks (' + feedbacks.length + ')'}
                    </button>
                ))}
            </div>

            {/* Orders Tab */}
            {adminTab === 'orders' && (
                <>
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                        <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50 font-semibold text-sm flex items-center gap-1.5"
                            onClick={() => setShowPriceEditor(!showPriceEditor)}>
                            <DollarSign size={15} />
                            Edit Prices
                            {showPriceEditor ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </Button>
                    </div>

                    {showPriceEditor && (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                            <h2 className="font-bold text-blue-900 mb-3 text-sm">Product Prices (₱)</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                                {PRICE_FIELDS.map(({ key, label }) => (
                                    <div key={key}>
                                        <label className="block text-xs font-semibold text-blue-800 mb-1">{label}</label>
                                        <Input type="number" min="0" value={prices[key]}
                                            onChange={e => setPrices(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                                            className="h-9 text-sm" />
                                    </div>
                                ))}
                            </div>
                            <Button onClick={handleSavePrices} disabled={savingPrices}
                                className="w-full bg-blue-600 hover:bg-blue-700 font-bold" size="sm">
                                {savingPrices ? 'Saving...' : 'Save Prices'}
                            </Button>
                        </div>
                    )}

                    <div className="relative mb-4">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="Search by receipt # or email..." value={search}
                            onChange={e => setSearch(e.target.value)} className="pl-9" />
                    </div>

                    <div className="flex gap-2 flex-wrap mb-5">
                        {STATUSES.map(s => (
                            <button key={s} onClick={() => setFilter(s)}
                                className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors ${filter === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-muted-foreground border-border hover:border-blue-400'
                                    }`}>
                                {s} {s !== 'All' && '(' + orders.filter(o => o.status === s).length + ')'}
                            </button>
                        ))}
                    </div>

                    {filtered.length === 0
                        ? <p className="text-muted-foreground text-center py-10">No orders found</p>
                        : filtered.map(order => (
                            <div key={order.id} className="mb-4">
                                <OrderCard order={order} showEmail />
                                <div className="mt-[-4px]">
                                    <Select value={order.status} onChange={e => handleStatusChange(order.id, e.target.value)} className="w-auto text-sm">
                                        {['Pending', 'Processing', 'Delivered', 'Cancelled'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </Select>
                                </div>
                            </div>
                        ))
                    }
                </>
            )}

            {/* Feedbacks Tab */}
            {adminTab === 'feedbacks' && (
                <div>
                    {feedbacks.length === 0
                        ? <p className="text-muted-foreground text-center py-10">No feedbacks yet</p>
                        : feedbacks.map(fb => (
                            <div key={fb.id} className="bg-white border rounded-xl p-4 mb-3 shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-sm font-semibold text-blue-900">
                                        {fb.user_name || fb.user_email}
                                    </span>
                                    <span className="text-xs text-muted-foreground">{fb.user_email}</span>
                                    <div className="text-yellow-400 text-lg">
                                        {'★'.repeat(fb.rating || 0)}{'☆'.repeat(5 - (fb.rating || 0))}
                                    </div>
                                </div>
                                <p className="text-sm text-gray-700">{fb.message}</p>
                                <p className="text-xs text-muted-foreground mt-2">
                                    {new Date(fb.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        ))
                    }
                </div>
            )}
        </div>
    );
}