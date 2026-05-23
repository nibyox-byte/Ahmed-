import React from 'react';
import { useParams, Link } from 'wouter';
import { useGetOrder, getGetOrderQueryKey, useGetDelivery, getGetDeliveryQueryKey } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Package, MapPin, Truck, ArrowLeft, CheckCircle, Clock } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrderDetail() {
  const params = useParams();
  const id = Number(params.id);

  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) }
  });
  const { data: delivery } = useGetDelivery(id, {
    query: { enabled: !!id, queryKey: getGetDeliveryQueryKey(id) }
  });

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Skeleton className="h-8 w-40 mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><Skeleton className="h-64 rounded-xl" /></div>
        <div><Skeleton className="h-48 rounded-xl" /></div>
      </div>
    </div>
  );

  if (!order) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="text-destructive">Order not found.</p>
      <Button asChild className="mt-4"><Link href="/orders">Back to Orders</Link></Button>
    </div>
  );

  const o = order as any;
  const d = delivery as any;

  // shippingAddress may be a JSON string or object
  let addr: any = o.shippingAddress;
  if (typeof addr === 'string') {
    try { addr = JSON.parse(addr); } catch { addr = { street: addr }; }
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/orders"><ArrowLeft className="h-4 w-4 mr-2" /> My Orders</Link>
      </Button>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold">Order #{o.id}</h1>
        <div className="flex gap-2">
          <Badge className={STATUS_COLORS[o.status] ?? ''}>{o.status}</Badge>
          <Badge variant="outline">{o.paymentStatus}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" /> Order Items</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {(o.items ?? []).map((item: any, i: number) => (
                <div key={i} className="flex gap-4 items-center">
                  <div className="h-16 w-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    {item.productImage && <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-sm text-muted-foreground">Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                  </div>
                  <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${o.total?.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {d && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" /> Delivery Tracking</CardTitle>
                {d.trackingNumber && <p className="text-sm text-muted-foreground">#{d.trackingNumber}</p>}
              </CardHeader>
              <CardContent>
                {d.estimatedDelivery && (
                  <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Estimated delivery: {d.estimatedDelivery}
                  </p>
                )}
                <div className="space-y-4">
                  {(d.timeline ?? []).map((event: any, i: number) => (
                    <div key={i} className="flex gap-4 items-start">
                      <div className={`p-1.5 rounded-full flex-shrink-0 mt-0.5 ${i === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <CheckCircle className="h-3 w-3" />
                      </div>
                      <div>
                        <p className="font-medium text-sm capitalize">{event.status}</p>
                        <p className="text-xs text-muted-foreground">{event.description}</p>
                        {event.location && <p className="text-xs text-muted-foreground">{event.location}</p>}
                        <p className="text-xs text-muted-foreground">{new Date(event.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold">Shipping Address</h3>
              {addr ? (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{addr.street ?? addr}</p>
                  {addr.city && <p className="pl-6">{addr.city}, {addr.country}</p>}
                  {addr.phone && <p className="pl-6">{addr.phone}</p>}
                </div>
              ) : <p className="text-sm text-muted-foreground">No address provided</p>}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-3 text-sm">
              <h3 className="font-semibold">Payment</h3>
              <div className="flex justify-between"><span className="text-muted-foreground">Method</span><span className="capitalize">{o.paymentMethod?.replace(/_/g, ' ')}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="capitalize">{o.paymentStatus}</span></div>
              <div className="flex justify-between font-semibold"><span>Total</span><span>${o.total?.toFixed(2)}</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
