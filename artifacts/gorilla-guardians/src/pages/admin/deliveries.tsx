import React from 'react';
import { useListOrders } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Truck } from 'lucide-react';
import { Link } from 'wouter';

export default function AdminDeliveries() {
  const { data: orders, isLoading } = useListOrders({});
  const shippedOrders = orders?.filter((o: any) => ['processing','shipped','delivered'].includes(o.status)) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">Deliveries</h1>
        <p className="text-muted-foreground text-sm">{shippedOrders.length} active deliveries</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Order ID</th>
                  <th className="text-left p-4 font-medium">Tracking</th>
                  <th className="text-left p-4 font-medium">Total</th>
                  <th className="text-left p-4 font-medium">Order Status</th>
                  <th className="text-left p-4 font-medium">Address</th>
                  <th className="text-left p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(orders ?? []).map((o: any) => (
                  <tr key={o.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono text-xs">#{o.id}</td>
                    <td className="p-4 font-mono text-xs text-primary">{o.trackingNumber ?? '—'}</td>
                    <td className="p-4 font-semibold">${o.total?.toFixed(2)}</td>
                    <td className="p-4">
                      <Badge variant="outline" className="capitalize">{o.status}</Badge>
                    </td>
                    <td className="p-4 text-muted-foreground max-w-[200px] truncate">
                      {o.shippingAddress ? `${o.shippingAddress.city}, ${o.shippingAddress.country}` : '—'}
                    </td>
                    <td className="p-4">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/orders/${o.id}`}><Truck className="h-3 w-3 mr-1" /> Track</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
