import React from 'react';
import { Link } from 'wouter';
import { useGetWishlist, useRemoveFromWishlist, useAddCartItem } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function Wishlist() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: items, isLoading } = useGetWishlist();
  const { mutate: removeFromWishlist } = useRemoveFromWishlist();
  const { mutate: addToCart } = useAddCartItem();

  const handleRemove = (productId: number) => {
    removeFromWishlist({ productId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
        toast({ title: 'Removed from wishlist' });
      }
    });
  };

  const handleAddToCart = (productId: number) => {
    addToCart({ data: { productId, quantity: 1 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
        toast({ title: 'Added to cart!' });
      }
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <Skeleton className="h-8 w-40 mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
      </div>
    </div>
  );

  if (!items || items.length === 0) return (
    <div className="container mx-auto px-4 py-24 max-w-5xl text-center">
      <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
      <h1 className="text-3xl font-serif font-bold mb-3">Your wishlist is empty</h1>
      <p className="text-muted-foreground mb-8">Save items you love to your wishlist.</p>
      <Button asChild size="lg"><Link href="/products">Browse Products</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold mb-8">My Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item: any) => (
          <Card key={item.id} className="overflow-hidden group">
            <Link href={`/products/${item.productId}`}>
              <div className="aspect-square bg-muted overflow-hidden">
                {item.productImage ? (
                  <img src={item.productImage} alt={item.productName ?? ''} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
                )}
              </div>
            </Link>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-1">{item.productName}</h3>
              <p className="text-primary font-bold mb-3">${item.productPrice?.toFixed(2)}</p>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => handleAddToCart(item.productId)}>
                  <ShoppingCart className="h-3 w-3 mr-1" /> Add to Cart
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleRemove(item.productId)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
