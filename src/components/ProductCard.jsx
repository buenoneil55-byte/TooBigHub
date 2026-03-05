import React from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';

export default function ProductCard({ name, price, image, quantity, onIncrement, onDecrement }) {
    return (
        <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="w-full h-28 bg-gray-100 overflow-hidden">
                <img src={image} alt={name} className="w-full h-full object-cover" />
            </div>
            <CardContent className="p-3">
                <div className="font-semibold text-sm truncate">{name}</div>
                <div className="text-blue-600 font-bold text-sm mb-2">₱{price}</div>
                <div className="flex items-center justify-between gap-1">
                    <Button variant="outline" size="icon"
                        className="h-7 w-7 rounded-full border-blue-300 text-blue-600 hover:bg-blue-50 flex-shrink-0"
                        onClick={onDecrement} disabled={quantity === 0}>−</Button>
                    <span className="font-bold text-base w-6 text-center">{quantity}</span>
                    <Button size="icon"
                        className="h-7 w-7 rounded-full bg-blue-600 hover:bg-blue-700 flex-shrink-0"
                        onClick={onIncrement}>+</Button>
                </div>
            </CardContent>
        </Card>
    );
}