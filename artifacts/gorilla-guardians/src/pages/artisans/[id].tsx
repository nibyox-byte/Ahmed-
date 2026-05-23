import React from 'react';
import { useParams, Link } from 'wouter';
import { useGetArtisan, getGetArtisanQueryKey, useListProducts, useAddCartItem } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Star, Package, Award, ShoppingCart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function ArtisanDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: artisan, isLoading } = useGetArtisan(id, {
    query: { enabled: !!id, queryKey: getGetArtisanQueryKey(id) }
  });
  const { data: allProducts } = useListProducts({});
  const { mutate: addToCart } = useAddCartItem();

  const artisanProducts = (allProducts as any[])?.filter((p: any) => p.artisanId === id) ?? [];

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
      <Skeleton className="h-64 w-full rounded-2xl mb-8" />
      <Skeleton className="h-8 w-64 mb-4" />
      <Skeleton className="h-24 w-full" />
    </div>
  );

  if (!artisan) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="text-destructive text-lg">Artisan not found.</p>
      <Button asChild className="mt-4"><Link href="/artisans">Back to Artisans</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="relative rounded-2xl overflow-hidden mb-10">
        {(artisan as any).coverImage ? (
          <img src={(artisan as any).coverImage} alt={artisan.name} className="w-full h-64 object-cover" />
        ) : (
          <div className="w-full h-64 bg-gradient-to-r from-primary to-accent" />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-6 left-6 text-white flex gap-4 items-end">
          <div className="h-20 w-20 rounded-full border-4 border-white overflow-hidden bg-muted">
            {(artisan as any).avatar && <img src={(artisan as any).avatar} alt={artisan.name} className="object-cover w-full h-full" />}
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold">{artisan.name}</h1>
            <p className="text-white/80">{artisan.specialty}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              {(artisan as any).location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{(artisan as any).location}</span>
                </div>
              )}
              {(artisan as any).yearsActive && (
                <div className="flex items-center gap-2 text-sm">
                  <Award className="h-4 w-4 text-primary" />
                  <span>{(artisan as any).yearsActive} years of craft</span>
                </div>
              )}
              {(artisan as any).rating && (
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span>{(artisan as any).rating} average rating</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Package className="h-4 w-4 text-primary" />
                <span>{(artisan as any).productCount ?? 0} products</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">About</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{artisan.bio}</p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-2xl font-serif font-bold mb-6">Crafts by {artisan.name}</h2>
          {artisanProducts.length === 0 ? (
            <p className="text-muted-foreground">No products listed yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {artisanProducts.map((product: any) => (
                <Card key={product.id} className="overflow-hidden group">
                  <Link href={`/products/${product.id}`}>
                    <div className="aspect-square bg-muted overflow-hidden">
                      {product.images?.[0] && (
                        <img src={product.images[0]} alt={product.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                      )}
                    </div>
                  </Link>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-1">{product.name}</h3>
                    <p className="text-primary font-bold mb-3">${product.price?.toFixed(2)}</p>
                    <Button size="sm" className="w-full" onClick={() => handleAddToCart(product.id)}>
                      <ShoppingCart className="h-3 w-3 mr-1" /> Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
