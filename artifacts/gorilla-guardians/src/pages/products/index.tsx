import React, { useState, useMemo } from 'react';
import { useListProducts, useAddCartItem, useAddToWishlist } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, Heart, Star, Search, SlidersHorizontal, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';

const CATEGORIES = ['All', 'Handicrafts', 'Textiles', 'Jewelry', 'Ceramics', 'Paintings', 'Woodwork', 'Food & Spices'];

function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-square w-full" />
      <CardContent className="p-4 space-y-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-20" />
        <div className="flex justify-between items-center pt-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Products() {
  const { toast } = useToast();
  const { isLoggedIn } = useAuth();
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useListProducts();
  const { mutate: addToCart } = useAddCartItem();
  const { mutate: addToWishlist } = useAddToWishlist();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rating' | 'newest'>('newest');
  const [wishlistPending, setWishlistPending] = useState<number | null>(null);
  const [cartPending, setCartPending] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (!products) return [];
    let list = [...products];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.artisanName ?? '').toLowerCase().includes(q)
      );
    }
    if (activeCategory !== 'All') {
      list = list.filter(p => p.category === activeCategory);
    }
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    else list.sort((a, b) => b.id - a.id);
    return list;
  }, [products, search, activeCategory, sortBy]);

  const handleAddToCart = (e: React.MouseEvent, productId: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      toast({ title: 'Please log in to add items to cart', variant: 'destructive' });
      return;
    }
    setCartPending(productId);
    addToCart({ data: { productId, quantity: 1 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
        toast({ title: 'Added to cart!' });
        setCartPending(null);
      },
      onError: () => { setCartPending(null); },
    });
  };

  const handleWishlist = (e: React.MouseEvent, productId: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      toast({ title: 'Please log in to save to wishlist', variant: 'destructive' });
      return;
    }
    setWishlistPending(productId);
    addToWishlist({ data: { productId } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
        toast({ title: 'Saved to wishlist!' });
        setWishlistPending(null);
      },
      onError: () => { setWishlistPending(null); },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-white py-14 overflow-hidden">
        <div className="absolute inset-0 opacity-10 select-none pointer-events-none">
          <div className="absolute top-2 right-8 text-8xl">🎨</div>
          <div className="absolute bottom-2 left-8 text-6xl">🧶</div>
        </div>
        <div className="container mx-auto px-4 text-center relative">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3">Artisan Shop</h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto">
            Handcrafted treasures made by Rwandan artisans. Each purchase directly supports conservation.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products or artisans..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-muted-foreground hover:border-primary/60 hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {!isLoading && (
          <p className="text-sm text-muted-foreground mb-6">
            {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1,2,3,4,5,6,7,8].map(i => <ProductCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Package className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
            <h2 className="text-2xl font-serif font-bold mb-2">No products found</h2>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filters.</p>
            <Button variant="outline" onClick={() => { setSearch(''); setActiveCategory('All'); }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered.map(product => (
              <Card key={product.id} className="overflow-hidden group hover:shadow-lg transition-shadow flex flex-col">
                <div className="relative">
                  <Link href={`/products/${product.id}`}>
                    <div className="aspect-square bg-muted overflow-hidden">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                          <Package className="h-12 w-12" />
                        </div>
                      )}
                    </div>
                  </Link>
                  <button
                    onClick={e => handleWishlist(e, product.id)}
                    disabled={wishlistPending === product.id}
                    className="absolute top-2 right-2 h-8 w-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow hover:bg-white transition-colors"
                  >
                    <Heart className="h-4 w-4 text-rose-500" />
                  </button>
                  {product.featured && (
                    <Badge className="absolute top-2 left-2 bg-accent/90 text-white border-0 text-xs">Featured</Badge>
                  )}
                  {product.stock === 0 && (
                    <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                      <span className="font-semibold text-sm bg-white px-3 py-1 rounded-full shadow text-muted-foreground">Out of Stock</span>
                    </div>
                  )}
                </div>

                <CardContent className="p-4 flex flex-col flex-1">
                  <div className="text-xs font-medium text-muted-foreground mb-1">{product.category}</div>
                  <Link href={`/products/${product.id}`}>
                    <h3 className="font-bold mb-1 truncate group-hover:text-primary transition-colors leading-tight">
                      {product.name}
                    </h3>
                  </Link>
                  {product.artisanName && (
                    <p className="text-xs text-muted-foreground mb-2">by {product.artisanName}</p>
                  )}
                  {product.rating ? (
                    <div className="flex items-center gap-1 mb-2">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`h-3 w-3 ${i <= Math.round(product.rating!) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                      ))}
                      <span className="text-xs text-muted-foreground">({product.reviewCount ?? 0})</span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div>
                      <span className="font-bold text-primary">
                        ${product.discountPercent
                          ? (product.price * (1 - product.discountPercent / 100)).toFixed(2)
                          : product.price}
                      </span>
                      {product.discountPercent ? (
                        <span className="text-xs text-muted-foreground line-through ml-2">${product.price}</span>
                      ) : null}
                    </div>
                    <Button
                      size="icon"
                      variant="secondary"
                      onClick={e => handleAddToCart(e, product.id)}
                      disabled={cartPending === product.id || product.stock === 0}
                      className="h-8 w-8"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
