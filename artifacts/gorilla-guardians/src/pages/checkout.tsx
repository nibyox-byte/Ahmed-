import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useGetCart, useCreateOrder } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Phone, MapPin, CheckCircle, Lock, Tag, ShoppingBag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';

type PaymentMethodId = 'mobile_money' | 'visa' | 'mastercard' | 'paypal' | 'stripe' | 'cash_on_delivery';

const PAYMENT_METHODS: { id: PaymentMethodId; label: string; subtitle: string; icon: React.ReactNode }[] = [
  {
    id: 'mobile_money',
    label: 'Mobile Money',
    subtitle: 'MTN Rwanda / Airtel Money',
    icon: <Phone className="h-5 w-5" />,
  },
  {
    id: 'visa',
    label: 'Visa',
    subtitle: 'Credit or debit card',
    icon: (
      <div className="flex items-center justify-center w-8 h-5 bg-blue-700 rounded text-white text-xs font-bold leading-none tracking-tight">
        VISA
      </div>
    ),
  },
  {
    id: 'mastercard',
    label: 'Mastercard',
    subtitle: 'Credit or debit card',
    icon: (
      <div className="flex">
        <div className="w-5 h-5 rounded-full bg-red-500 opacity-90" />
        <div className="w-5 h-5 rounded-full bg-amber-400 -ml-2.5 opacity-90" />
      </div>
    ),
  },
  {
    id: 'paypal',
    label: 'PayPal',
    subtitle: 'Pay securely with PayPal',
    icon: (
      <div className="flex items-center justify-center w-8 h-5 text-[#003087] font-black text-xs tracking-tight">
        <span className="text-[#009cde]">Pay</span><span>Pal</span>
      </div>
    ),
  },
  {
    id: 'stripe',
    label: 'Stripe',
    subtitle: 'Cards, wallets & more',
    icon: (
      <div className="flex items-center justify-center w-8 h-5 bg-[#635bff] rounded text-white text-xs font-bold tracking-wide">
        S
      </div>
    ),
  },
  {
    id: 'cash_on_delivery',
    label: 'Cash on Delivery',
    subtitle: 'Pay when you receive',
    icon: <MapPin className="h-5 w-5" />,
  },
];

function CardDetailsFields() {
  return (
    <div className="mt-4 space-y-3 border-t pt-4">
      <div>
        <Label className="text-sm">Card Number</Label>
        <Input placeholder="1234 5678 9012 3456" className="font-mono mt-1" maxLength={19} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-sm">Expiry Date</Label>
          <Input placeholder="MM / YY" className="font-mono mt-1" maxLength={7} />
        </div>
        <div>
          <Label className="text-sm">CVV</Label>
          <Input placeholder="•••" type="password" className="font-mono mt-1" maxLength={4} />
        </div>
      </div>
      <div>
        <Label className="text-sm">Cardholder Name</Label>
        <Input placeholder="Name as on card" className="mt-1" />
      </div>
    </div>
  );
}

function MobileMoneyFields() {
  return (
    <div className="mt-4 border-t pt-4">
      <Label className="text-sm">Mobile Money Number</Label>
      <Input placeholder="+250 7XX XXX XXX" className="mt-1" />
      <p className="text-xs text-muted-foreground mt-1.5">You will receive a payment prompt on your phone.</p>
    </div>
  );
}

function PayPalNotice() {
  return (
    <div className="mt-4 border-t pt-4">
      <p className="text-sm text-muted-foreground">
        You will be redirected to PayPal to complete your payment securely after placing the order.
      </p>
    </div>
  );
}

export default function Checkout() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart({ query: { queryKey: ['/api/cart'] } });
  const { mutate: createOrder, isPending } = useCreateOrder();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('mobile_money');
  const [address, setAddress] = useState({ street: '', city: 'Ruhengeri', country: 'Rwanda', phone: '' });
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const handleApplyCoupon = () => {
    if (!coupon.trim()) return;
    toast({ title: 'Coupon applied!', description: `Code "${coupon}" accepted.` });
    setCouponApplied(true);
  };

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
      onError: () => {
        toast({ title: 'Order failed. Please try again.', variant: 'destructive' });
        navigate('/payment-failed');
      },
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
  const subtotal: number = (cart as any)?.total ?? 0;
  const discount = couponApplied ? subtotal * 0.1 : 0;
  const total = subtotal - discount;

  if (items.length === 0) return (
    <div className="container mx-auto px-4 py-24 max-w-3xl text-center">
      <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
      <h1 className="text-3xl font-serif font-bold mb-3">Your cart is empty</h1>
      <p className="text-muted-foreground mb-8">Add items to your cart before checking out.</p>
      <Button asChild size="lg"><Link href="/products">Browse Products</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-3xl font-serif font-bold">Secure Checkout</h1>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full ml-auto">
          <Lock className="h-3 w-3" /> SSL Encrypted
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" /> Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Street Address *</Label>
                  <Input
                    placeholder="Street address, district..."
                    value={address.street}
                    onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                    className="mt-1"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>City</Label>
                    <Input
                      value={address.city}
                      onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Country</Label>
                    <Input
                      value={address.country}
                      onChange={e => setAddress(a => ({ ...a, country: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Phone Number *</Label>
                  <Input
                    placeholder="+250 7XX XXX XXX"
                    value={address.phone}
                    onChange={e => setAddress(a => ({ ...a, phone: e.target.value }))}
                    className="mt-1"
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" /> Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map(m => (
                    <label
                      key={m.id}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        paymentMethod === m.id
                          ? 'border-primary bg-primary/5 shadow-sm'
                          : 'border-border hover:border-primary/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={() => setPaymentMethod(m.id)}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-center w-8 shrink-0 text-primary">
                        {m.icon}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{m.label}</p>
                        <p className="text-xs text-muted-foreground">{m.subtitle}</p>
                      </div>
                      {paymentMethod === m.id && (
                        <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                      )}
                    </label>
                  ))}
                </div>

                {(paymentMethod === 'visa' || paymentMethod === 'mastercard' || paymentMethod === 'stripe') && (
                  <CardDetailsFields />
                )}
                {paymentMethod === 'mobile_money' && <MobileMoneyFields />}
                {paymentMethod === 'paypal' && <PayPalNotice />}
              </CardContent>
            </Card>

            {/* Coupon */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Label className="flex items-center gap-1.5 mb-2">
                      <Tag className="h-3.5 w-3.5" /> Coupon Code
                    </Label>
                    <Input
                      placeholder="Enter coupon code (optional)"
                      value={coupon}
                      onChange={e => { setCoupon(e.target.value); setCouponApplied(false); }}
                      disabled={couponApplied}
                    />
                  </div>
                  <Button
                    type="button"
                    variant={couponApplied ? 'secondary' : 'outline'}
                    onClick={handleApplyCoupon}
                    disabled={!coupon.trim() || couponApplied}
                  >
                    {couponApplied ? '✓ Applied' : 'Apply'}
                  </Button>
                </div>
                {couponApplied && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> 10% discount applied
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-20">
              <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm max-h-56 overflow-y-auto pr-1">
                  {items.map((item: any) => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <div className="h-10 w-10 rounded-md overflow-hidden bg-muted shrink-0">
                        {item.productImage && (
                          <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-xs font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                      </div>
                      <span className="text-xs font-medium shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-green-600 font-medium">Free</span>
                  </div>
                  {couponApplied && discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount (10%)</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>

                <Button type="submit" className="w-full font-semibold" size="lg" disabled={isPending}>
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Lock className="h-4 w-4" /> Place Order — ${total.toFixed(2)}
                    </span>
                  )}
                </Button>

                <div className="text-center space-y-2">
                  <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                    <Lock className="h-3 w-3" /> Your payment info is secure and encrypted
                  </p>
                  <p className="text-xs text-muted-foreground">
                    By placing your order, you support Rwandan conservation.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
