import React from 'react';
import { Link, useLocation } from 'wouter';
import { useGetCart, useUpdateCartItem, useRemoveCartItem, useClearCart } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function Cart() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart({ query: { queryKey: ['/api/cart'] } });
  const { mutate: updateItem } = useUpdateCartItem();
  const { mutate: removeItem } = useRemoveCartItem();
  const { mutate: clearCart } = useClearCart();

  const invalidateCart = () => queryClient.invalidateQueries({ queryKey: ['/api/cart'] });

  const handleUpdate = (itemId: number, quantity: number) => {
    updateItem({ itemId, data: { quantity } }, { onSuccess: invalidateCart });
  };

  const handleRemove = (itemId: number) => {
    removeItem({ itemId }, {
      onSuccess: () => { invalidateCart(); toast({ title: 'Removed from cart' }); }
    });
  };

  const handleClear = () => {
    clearCart(undefined, { onSuccess: () => { invalidateCart(); toast({ title: 'Cart cleared' }); } });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Skeleton className="h-8 w-40 mb-8" />
      {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full mb-4 rounded-xl" />)}
    </div>
  );

  const items = cart?.items ?? [];

  if (items.length === 0) return (
    <div className="container mx-auto px-4 py-24 max-w-4xl text-center">
      <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
      <h1 className="text-3xl font-serif font-bold mb-3">Your cart is empty</h1>
      <p className="text-muted-foreground mb-8">Discover unique handcrafted items from Rwandan artisans.</p>
      <Button asChild size="lg"><Link href="/products">Browse Products</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-serif font-bold">Shopping Cart</h1>
        <Button variant="ghost" size="sm" onClick={handleClear} className="text-destructive hover:text-destructive">
          <Trash2 className="h-4 w-4 mr-1" /> Clear Cart
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item: any) => (
            <Card key={item.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex gap-4 items-center">
                  <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    {item.productImage && (
                      <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{item.productName}</h3>
                    <p className="text-primary font-bold mt-1">${item.price?.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleUpdate(item.id, Math.max(1, item.quantity - 1))}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleUpdate(item.id, item.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive mt-1" onClick={() => handleRemove(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div>
          <Card className="sticky top-20">
            <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                {items.map((item: any) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-muted-foreground">{item.productName} × {item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${cart?.total?.toFixed(2)}</span>
              </div>
              <Button className="w-full" size="lg" onClick={() => navigate('/checkout')}>
                Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
