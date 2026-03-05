import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import ProductCard from '../components/ProductCard';
import { toast } from 'sonner';

const DEFAULT_PRICES = { slim_price: 30, round_price: 30, pet_price: 15, big_cups_price: 5, small_cups_price: 3 };

const getProducts = (prices) => [
    { id: 'slim', name: 'Slim', price: prices.slim_price, key: 'slim_qty', image: 'https://img.lazcdn.com/g/ff/kf/Sfbc02a93886d4a039dc2b998a4c059797.jpg_720x720q80.jpg' },
    { id: 'round', name: 'Round', price: prices.round_price, key: 'round_qty', image: 'https://sg-test-11.slatic.net/p/acb63d389b58f202323fcd2d4c1723a4.jpg' },
    { id: 'pet', name: 'Pet Bottles', price: prices.pet_price, key: 'pet_qty', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvWWDMxYexibdEW9MwaFUjpdiyP84jUgJTXw&s' },
    { id: 'bigCups', name: 'Big Cups', price: prices.big_cups_price, key: 'big_cups_qty', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZjcXM6D2S_QHLdCr-HFSrhQTEeIdIzWL9OQ&s' },
    { id: 'smallCups', name: 'Small Cups', price: prices.small_cups_price, key: 'small_cups_qty', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGzb09poC_rVZR03glxivvq4srnHk8DwUwxsp4m9cwTw&s' },
];

export default function Ordering({ session }) {
    const navigate = useNavigate();
    const [quantities, setQuantities] = useState({ slim_qty: 0, round_qty: 0, pet_qty: 0, big_cups_qty: 0, small_cups_qty: 0 });
    const [address, setAddress] = useState('');
    const [placing, setPlacing] = useState(false);
    const [prices, setPrices] = useState(DEFAULT_PRICES);

    useEffect(() => {
        supabase.from('profiles').select('default_address').eq('id', session.user.id).single()
            .then(({ data }) => { if (data?.default_address) setAddress(data.default_address); });
        supabase.from('product_prices').select('*').eq('id', 1).single()
            .then(({ data }) => { if (data) setPrices(data); });
    }, [session]);

    const PRODUCTS = getProducts(prices);
    const total = PRODUCTS.reduce((sum, p) => sum + (quantities[p.key] || 0) * p.price, 0);
    const hasItems = Object.values(quantities).some(q => q > 0);
    const updateQty = (key, delta) => setQuantities(prev => ({ ...prev, [key]: Math.max(0, (prev[key] || 0) + delta) }));

    const handlePlaceOrder = async () => {
        if (!hasItems) { toast.error('Please add at least one product.'); return; }
        setPlacing(true);
        // Generate unique order number using timestamp + random
        const now = new Date();
        const orderNumber = 'WF' + now.getFullYear().toString().slice(-2)
            + String(now.getMonth() + 1).padStart(2, '0')
            + String(now.getDate()).padStart(2, '0')
            + String(now.getHours()).padStart(2, '0')
            + String(now.getMinutes()).padStart(2, '0')
            + String(now.getSeconds()).padStart(2, '0');

        const { data: order, error } = await supabase.from('orders').insert([{
            order_number: orderNumber,
            ...quantities,
            total_amount: total,
            delivery_address: address,
            status: 'Pending',
            user_id: session.user.id,
            created_by: session.user.email,
        }]).select().single();

        setPlacing(false);
        if (error) { toast.error('Failed to place order.'); return; }
        navigate(`/order-confirmation?orderId=${order.id}`);
    };

    return (
        <div className="max-w-lg mx-auto px-4 py-5">
            <h1 className="text-2xl font-bold mb-1">Place Your Order</h1>
            <p className="text-muted-foreground text-sm mb-5">Select products and quantities below</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
                {PRODUCTS.map(p => (
                    <ProductCard key={p.id} name={p.name} price={p.price} image={p.image}
                        quantity={quantities[p.key]} onIncrement={() => updateQty(p.key, 1)} onDecrement={() => updateQty(p.key, -1)} />
                ))}
            </div>
            <div className="mb-4">
                <label className="block font-semibold mb-1.5">Delivery Address</label>
                <Textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Enter your delivery address..." rows={3} />
            </div>
            <div className="flex justify-between items-center mb-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <span className="font-semibold text-blue-900">Total</span>
                <span className="font-bold text-2xl text-blue-600">₱{total.toFixed(2)}</span>
            </div>
            <Button
                onClick={handlePlaceOrder}
                disabled={!hasItems || placing}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md"
                size="lg">
                {placing ? 'Placing Order...' : '🛒 Place Order'}
            </Button>
        </div>
    );
}