import React, { useState } from 'react';
import { useGetProduct, getGetProductQueryKey, useAddCartItem, useAddToWishlist, useRemoveFromWishlist, useGetWishlist, getGetWishlistQueryKey, useListReviews, getListReviewsQueryKey, useCreateReview, useListProducts } from '@workspace/api-client-react';
import { useParams, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, Star, Palette, Heart, Minus, Plus, Package, ChevronLeft, Send, Tag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(i => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          className="focus:outline-none"
        >
          <Star className={`h-6 w-6 transition-colors ${i <= (hover || value) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
        </button>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();
  const { isLoggedIn } = useAuth();
  const queryClient = useQueryClient();

  const { data: product, isLoading, isError } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) }
  });
  const { data: allProducts } = useListProducts();
  const { data: wishlist } = useGetWishlist({ query: { queryKey: getGetWishlistQueryKey(), enabled: isLoggedIn } });
  const reviewParams = { productId: String(id) };
  const { data: reviews, isLoading: reviewsLoading } = useListReviews(reviewParams, {
    query: { queryKey: getListReviewsQueryKey(reviewParams) }
  });

  const { mutate: addToCart, isPending: cartPending } = useAddCartItem();
  const { mutate: addToWishlist, isPending: wishlistAddPending } = useAddToWishlist();
  const { mutate: removeFromWishlist, isPending: wishlistRemovePending } = useRemoveFromWishlist();
  const { mutate: createReview } = useCreateReview();

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const isInWishlist = (wishlist as any[])?.some((w: any) => w.productId === id) ?? false;
  const wishlistPending = wishlistAddPending || wishlistRemovePending;

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      toast({ title: 'Please log in to add to cart', variant: 'destructive' });
      return;
    }
    addToCart({ data: { productId: id, quantity } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
        toast({ title: `${quantity} item${quantity > 1 ? 's' : ''} added to cart!` });
      },
    });
  };

  const handleWishlist = () => {
    if (!isLoggedIn) {
      toast({ title: 'Please log in to save to wishlist', variant: 'destructive' });
      return;
    }
    if (isInWishlist) {
      removeFromWishlist({ productId: id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
          toast({ title: 'Removed from wishlist' });
        },
      });
    } else {
      addToWishlist({ data: { productId: id } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
          toast({ title: 'Saved to wishlist!' });
        },
      });
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setReviewSubmitting(true);
    createReview({ data: { productId: id, rating: reviewRating, comment: reviewComment } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey({ productId: String(id) }) });
        toast({ title: 'Review submitted!' });
        setReviewComment('');
        setReviewRating(5);
        setReviewSubmitting(false);
      },
      onError: () => {
        toast({ title: 'Failed to submit review', variant: 'destructive' });
        setReviewSubmitting(false);
      },
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="grid grid-cols-5 gap-2">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="aspect-square rounded-lg" />)}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-12 rounded-lg" />
        </div>
      </div>
    </div>
  );

  if (isError || !product) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="text-destructive text-lg">Product not found.</p>
      <Button asChild className="mt-4"><Link href="/products">Back to Shop</Link></Button>
    </div>
  );

  const displayPrice = product.discountPercent
    ? product.price * (1 - product.discountPercent / 100)
    : product.price;

  const relatedProducts = allProducts?.filter(p => p.id !== id && p.category === product.category).slice(0, 4) ?? [];

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <Button variant="ghost" asChild className="mb-6 -ml-2">
        <Link href="/products"><ChevronLeft className="h-4 w-4 mr-1" /> Back to Shop</Link>
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
            {product.images?.[activeImage] ? (
              <img src={product.images[activeImage]} alt={product.name} className="object-cover w-full h-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                <Package className="h-20 w-20" />
              </div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {product.images.slice(0, 5).map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded-lg overflow-hidden bg-muted border-2 transition-colors ${
                    activeImage === i ? 'border-primary' : 'border-transparent hover:border-primary/40'
                  }`}
                >
                  <img src={img} alt="" className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="text-xs">{product.category}</Badge>
            {product.featured && <Badge className="bg-accent/90 text-white border-0 text-xs">Featured</Badge>}
          </div>

          <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-4 leading-tight">{product.name}</h1>

          {product.artisanName && (
            <div className="flex items-center gap-2 mb-4">
              <Palette className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">by{' '}
                {product.artisanId ? (
                  <Link href={`/artisans/${product.artisanId}`} className="text-primary hover:underline font-medium">
                    {product.artisanName}
                  </Link>
                ) : <span className="font-medium">{product.artisanName}</span>}
              </span>
            </div>
          )}

          {product.rating ? (
            <div className="flex items-center gap-2 mb-5">
              {[1,2,3,4,5].map(i => (
                <Star key={i} className={`h-4 w-4 ${i <= Math.round(product.rating!) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
              ))}
              <span className="text-sm font-medium">{product.rating}</span>
              <span className="text-sm text-muted-foreground">({product.reviewCount ?? 0} reviews)</span>
            </div>
          ) : null}

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-primary">${displayPrice.toFixed(2)}</span>
            {product.discountPercent ? (
              <>
                <span className="text-lg text-muted-foreground line-through">${product.price}</span>
                <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                  <Tag className="h-3 w-3 mr-1" />{product.discountPercent}% OFF
                </Badge>
              </>
            ) : null}
          </div>

          <p className="text-muted-foreground leading-relaxed mb-8">{product.description}</p>

          {/* Stock Status */}
          <div className="flex items-center gap-2 mb-6">
            <div className={`h-2 w-2 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-destructive'}`} />
            <span className="text-sm text-muted-foreground">
              {product.stock > 10 ? 'In stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of stock'}
            </span>
          </div>

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div className="mb-6">
              <Label className="mb-2 block font-medium">Quantity</Label>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="h-10 w-10"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="text-xl font-bold w-8 text-center">{quantity}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="h-10 w-10"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mb-8">
            <Button
              size="lg"
              className="flex-1 font-semibold"
              onClick={handleAddToCart}
              disabled={cartPending || product.stock === 0}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {cartPending ? 'Adding...' : product.stock === 0 ? 'Out of Stock' : `Add to Cart — $${(displayPrice * quantity).toFixed(2)}`}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleWishlist}
              disabled={wishlistPending}
              className={isInWishlist ? 'border-rose-300 text-rose-600 hover:bg-rose-50' : ''}
            >
              <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
            </Button>
          </div>

          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag, i) => (
                <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mb-16">
          <Separator className="mb-8" />
          <h2 className="text-2xl font-serif font-bold mb-6">More from {product.category}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map(rp => (
              <Card key={rp.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
                <Link href={`/products/${rp.id}`}>
                  <div className="aspect-square bg-muted overflow-hidden">
                    {rp.images?.[0] ? (
                      <img src={rp.images[0]} alt={rp.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                        <Package className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-3">
                  <p className="text-xs font-semibold truncate">{rp.name}</p>
                  <p className="text-sm font-bold text-primary mt-1">${rp.price}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Section */}
      <div>
        <Separator className="mb-8" />
        <h2 className="text-2xl font-serif font-bold mb-6">
          Customer Reviews {reviews && reviews.length > 0 ? `(${reviews.length})` : ''}
        </h2>

        {isLoggedIn && (
          <form onSubmit={handleReviewSubmit} className="bg-muted/40 rounded-xl p-5 mb-8">
            <h3 className="font-semibold mb-4">Write a Review</h3>
            <div className="mb-3">
              <Label className="mb-2 block">Rating</Label>
              <StarPicker value={reviewRating} onChange={setReviewRating} />
            </div>
            <div className="mb-4">
              <Label className="mb-2 block">Your Review</Label>
              <Textarea
                placeholder="How was the quality? Would you recommend it?"
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                rows={3}
                required
              />
            </div>
            <Button type="submit" size="sm" disabled={reviewSubmitting || !reviewComment.trim()}>
              <Send className="h-3.5 w-3.5 mr-2" />
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        )}

        {reviewsLoading ? (
          <div className="space-y-4">{[1,2].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : !reviews || reviews.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">No reviews yet. Be the first to review this product!</p>
        ) : (
          <div className="space-y-5">
            {(reviews as any[]).map((r: any) => (
              <div key={r.id} className="flex gap-4">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {r.userName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() ?? 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-medium text-sm">{r.userName ?? 'Guest'}</span>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`h-3 w-3 ${i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
