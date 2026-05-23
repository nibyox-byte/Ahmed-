import React from 'react';
import { Link } from 'wouter';
import { useListOrders } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingBag, Package, ArrowRight } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  processing: 'bg-blue-100 text-blue-800 border-blue-200',
  shipped: 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
};

export default function Orders() {
  const { data: orders, isLoading } = useListOrders({});

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Skeleton className="h-8 w-40 mb-8" />
      {[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full mb-4 rounded-xl" />)}
    </div>
  );

  if (!orders || orders.length === 0) return (
    <div className="container mx-auto px-4 py-24 max-w-3xl text-center">
      <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
      <h1 className="text-3xl font-serif font-bold mb-3">No orders yet</h1>
      <p className="text-muted-foreground mb-8">Your order history will appear here.</p>
      <Button asChild size="lg"><Link href="/products">Start Shopping</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-serif font-bold mb-8">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order: any) => (
          <Card key={order.id} className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge className={STATUS_COLORS[order.status] ?? ''}>{order.status}</Badge>
                  <Badge variant="outline">{order.paymentStatus}</Badge>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-4 overflow-x-auto pb-2">
                {(order.items ?? []).slice(0, 3).map((item: any, i: number) => (
                  <div key={i} className="h-14 w-14 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    {item.productImage && <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />}
                  </div>
                ))}
                {(order.items ?? []).length > 3 && (
                  <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center text-sm text-muted-foreground flex-shrink-0">
                    +{order.items.length - 3}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{(order.items ?? []).length} item{order.items?.length !== 1 ? 's' : ''}</p>
                  <p className="font-bold text-lg">${order.total?.toFixed(2)}</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/orders/${order.id}`}>
                    View Details <ArrowRight className="h-3 w-3 ml-1" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
