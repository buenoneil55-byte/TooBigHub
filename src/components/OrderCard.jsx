import React from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

const statusVariant = {
    Pending: 'outline',
    Processing: 'default',
    Delivered: 'secondary',
    Cancelled: 'destructive',
};

const LABELS = {
    slim_qty: 'Slim', round_qty: 'Round', pet_qty: 'Pet Bottles',
    big_cups_qty: 'Big Cups', small_cups_qty: 'Small Cups',
};

export default function OrderCard({ order, onCancel, showEmail }) {
    const items = Object.entries(LABELS)
        .filter(([key]) => order[key] > 0)
        .map(([key, label]) => `${label} x${order[key]}`).join(', ');

    return (
        <Card className="mb-3">
            <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-base">{order.order_number}</span>
                    <Badge variant={statusVariant[order.status] || 'outline'}>{order.status}</Badge>
                </div>
                {showEmail && <p className="text-xs text-muted-foreground mb-1">{order.created_by}</p>}
                <p className="text-sm text-muted-foreground mb-1">{items}</p>
                {order.delivery_address && <p className="text-xs text-muted-foreground mb-1">📍 {order.delivery_address}</p>}
                <p className="font-bold text-blue-600 mb-2">₱{order.total_amount?.toFixed(2)}</p>
                {order.status === 'Pending' && onCancel && (
                    <Button variant="outline" size="sm" className="text-destructive border-destructive/50 hover:bg-destructive/10"
                        onClick={() => onCancel(order)}>
                        Cancel Order
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}