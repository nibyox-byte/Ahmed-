import React from 'react';
import { useGetProduct, getGetProductQueryKey, useAddCartItem } from '@workspace/api-client-react';
import { useParams, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Star, Palette } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

export default function ProductDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();
  const { isLoggedIn } = useAuth();
  
  const { data: product, isLoading, isError } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id)
    }
  });

  const { mutate: addToCart, isPending } = useAddCartItem();

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      toast({ title: 'Please login to add to cart', variant: 'destructive' });
      return;
    }
    addToCart({ data: { productId: id, quantity: 1 } }, {
      onSuccess: () => {
        toast({ title: 'Added to cart!' });
      }
    });
  };

  if (isLoading) return <div className="container mx-auto px-4 py-12"><Skeleton className="h-[400px] w-full rounded-xl" /></div>;
  if (isError || !product) return <div className="container mx-auto px-4 py-12 text-center text-destructive">Product not found</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
            {product.images?.[0] && (
              <img src={product.images[0]} alt={product.name} className="object-cover w-full h-full" />
            )}
          </div>
        </div>
        
        <div>
          <div className="text-sm font-medium text-muted-foreground mb-2">{product.category}</div>
          <h1 className="text-4xl font-serif font-bold mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl font-bold">${product.price}</span>
            {product.rating && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground border-l pl-4">
                <Star className="w-4 h-4 text-accent fill-accent" /> {product.rating} ({product.reviewCount} reviews)
              </span>
            )}
          </div>

          <div className="prose prose-neutral dark:prose-invert mb-8">
            <p>{product.description}</p>
          </div>

          <div className="mb-8">
            <Button size="lg" className="w-full sm:w-auto px-8" onClick={handleAddToCart} disabled={isPending}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              {isPending ? 'Adding...' : 'Add to Cart'}
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </p>
          </div>

          {product.artisanId && (
            <div className="border-t pt-8">
              <h3 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                <Palette className="h-5 w-5 text-primary" /> Meet the Artisan
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{product.artisanName}</div>
                  <Link href={`/artisans/${product.artisanId}`} className="text-sm text-primary hover:underline">
                    View Profile
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
