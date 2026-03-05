import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';

export default function OrderConfirmation() {
    const [order, setOrder] = useState(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const orderId = params.get('orderId');
        if (orderId) {
            supabase.from('orders').select('*').eq('id', orderId).single()
                .then(({ data }) => setOrder(data));
        }
    }, []);

    return (
        <div className="max-w-sm mx-auto px-4 py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-3xl mx-auto mb-5">✅</div>
            <h1 className="text-2xl font-bold mb-2">Order Placed!</h1>
            <p className="text-muted-foreground mb-6">Your order has been received and is being processed.</p>
            {order && (
                <Card className="mb-6">
                    <CardContent className="p-4">
                        <p className="text-muted-foreground text-sm mb-1">Order Number</p>
                        <p className="font-bold text-3xl text-blue-600 mb-1">{order.order_number}</p>
                        <p className="text-muted-foreground text-sm">Total: <strong>₱{order.total_amount?.toFixed(2)}</strong></p>
                    </CardContent>
                </Card>
            )}
            <Link to="/ordering"><Button className="w-full mb-3" size="lg">Place New Order</Button></Link>
            <Link to="/account"><Button variant="outline" className="w-full" size="lg">View My Orders</Button></Link>
        </div>
    );
}