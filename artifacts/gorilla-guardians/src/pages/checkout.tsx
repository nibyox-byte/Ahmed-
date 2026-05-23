import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useGetCart, useCreateOrder } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard, Phone, MapPin, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const PAYMENT_METHODS = [
  { id: 'mobile_money', label: 'Mobile Money (MTN / Airtel)', icon: Phone },
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'cash_on_delivery', label: 'Cash on Delivery', icon: MapPin },
];

export default function Checkout() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart({ query: { queryKey: ['/api/cart'] } });
  const { mutate: createOrder, isPending } = useCreateOrder();
  const [paymentMethod, setPaymentMethod] = useState('mobile_money');
  const [address, setAddress] = useState({ street: '', city: 'Ruhengeri', country: 'Rwanda', phone: '' });
  const [coupon, setCoupon] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.street || !address.phone) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    createOrder({
      data: {
        paymentMethod,
        shippingAddress: JSON.stringify(address),
        couponCode: coupon || undefined,
      }
    }, {
      onSuccess: (order: any) => {
        queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
        navigate(`/payment-success?orderId=${order.id}`);
      },
      onError: () => toast({ title: 'Order failed. Please try again.', variant: 'destructive' }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <Skeleton className="h-8 w-40 mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2"><Skeleton className="h-96 rounded-xl" /></div>
        <div><Skeleton className="h-64 rounded-xl" /></div>
      </div>
    </div>
  );

  const items = (cart as any)?.items ?? [];

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold mb-8">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" /> Shipping Address</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Street Address *</Label>
                  <Input placeholder="Street, district..." value={address.street} onChange={e => setAddress(a => ({...a, street: e.target.value}))} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>City</Label>
                    <Input value={address.city} onChange={e => setAddress(a => ({...a, city: e.target.value}))} />
                  </div>
                  <div>
                    <Label>Country</Label>
                    <Input value={address.country} onChange={e => setAddress(a => ({...a, country: e.target.value}))} />
                  </div>
                </div>
                <div>
                  <Label>Phone Number *</Label>
                  <Input placeholder="+250 7XX XXX XXX" value={address.phone} onChange={e => setAddress(a => ({...a, phone: e.target.value}))} required />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Payment Method</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {PAYMENT_METHODS.map(m => {
                  const Icon = m.icon;
                  return (
                    <label key={m.id} className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${paymentMethod === m.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                      <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="sr-only" />
                      <Icon className="h-5 w-5 text-primary" />
                      <span className="font-medium">{m.label}</span>
                      {paymentMethod === m.id && <CheckCircle className="h-4 w-4 text-primary ml-auto" />}
                    </label>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-3">
                  <Input placeholder="Coupon code (optional)" value={coupon} onChange={e => setCoupon(e.target.value)} />
                  <Button type="button" variant="outline">Apply</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-20">
              <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm max-h-48 overflow-y-auto">
                  {items.map((item: any) => (
                    <div key={item.id} className="flex justify-between">
                      <span className="text-muted-foreground truncate mr-2">{item.productName} × {item.quantity}</span>
                      <span className="flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>${(cart as any)?.total?.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span className="text-green-600">Free</span></div>
                <Separator />
                <div className="flex justify-between font-bold text-lg"><span>Total</span><span>${(cart as any)?.total?.toFixed(2)}</span></div>
                <Button type="submit" className="w-full" size="lg" disabled={isPending || items.length === 0}>
                  {isPending ? 'Processing...' : 'Place Order'}
                </Button>
                <p className="text-xs text-center text-muted-foreground">By placing your order, you support Rwandan conservation and artisan communities.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
