import React from 'react';
import { useListOrders, useUpdateOrderStatus } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminOrders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: orders, isLoading } = useListOrders({});
  const { mutate: updateOrder } = useUpdateOrderStatus();

  const handleStatus = (id: number, status: string) => {
    updateOrder({ id, data: { status } } as any, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
        toast({ title: 'Status updated' });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">Orders</h1>
        <p className="text-muted-foreground text-sm">{orders?.length ?? 0} total orders</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Order ID</th>
                  <th className="text-left p-4 font-medium">Items</th>
                  <th className="text-left p-4 font-medium">Total</th>
                  <th className="text-left p-4 font-medium">Payment</th>
                  <th className="text-left p-4 font-medium">Method</th>
                  <th className="text-left p-4 font-medium">Date</th>
                  <th className="text-left p-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {(orders ?? []).map((o: any) => (
                  <tr key={o.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono text-xs">#{o.id}</td>
                    <td className="p-4 text-muted-foreground">{o.items?.length ?? 0} item{o.items?.length !== 1 ? 's' : ''}</td>
                    <td className="p-4 font-bold">${o.total?.toFixed(2)}</td>
                    <td className="p-4"><Badge variant="outline">{o.paymentStatus}</Badge></td>
                    <td className="p-4 capitalize text-muted-foreground">{o.paymentMethod?.replace(/_/g, ' ')}</td>
                    <td className="p-4 text-muted-foreground whitespace-nowrap">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <Select value={o.status} onValueChange={(v) => handleStatus(o.id, v)}>
                        <SelectTrigger className="h-7 w-28 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {['pending','processing','shipped','delivered','cancelled'].map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
