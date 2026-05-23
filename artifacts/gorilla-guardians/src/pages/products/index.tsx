import React from 'react';
import { useListProducts } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';

export default function Products() {
  const { data: products, isLoading } = useListProducts();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold mb-8">Artisan Shop</h1>
      
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products?.map(product => (
            <Card key={product.id} className="overflow-hidden group">
              <Link href={`/products/${product.id}`}>
                <div className="aspect-square bg-muted relative overflow-hidden">
                  {product.images?.[0] && (
                    <img 
                      src={product.images[0]} 
                      alt={product.name} 
                      className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105" 
                    />
                  )}
                </div>
              </Link>
              <CardContent className="p-4">
                <div className="text-xs font-medium text-muted-foreground mb-1">{product.category}</div>
                <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors">
                  <h3 className="font-bold mb-1 truncate">{product.name}</h3>
                </Link>
                {product.artisanName && (
                  <div className="text-sm text-muted-foreground mb-3">by {product.artisanName}</div>
                )}
                <div className="flex items-center justify-between mt-4">
                  <span className="font-bold text-lg">${product.price}</span>
                  <Button size="icon" variant="secondary">
                    <ShoppingCart className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
