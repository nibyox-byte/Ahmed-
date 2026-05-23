import React, { useState } from 'react';
import { useListBookings, useUpdateBooking } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};

export default function AdminBookings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: bookings, isLoading } = useListBookings({});
  const { mutate: updateBooking } = useUpdateBooking();

  const handleStatus = (id: number, status: string) => {
    updateBooking({ id, data: { status } } as any, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
        toast({ title: 'Status updated' });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">Bookings</h1>
        <p className="text-muted-foreground text-sm">{bookings?.length ?? 0} total bookings</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">ID</th>
                  <th className="text-left p-4 font-medium">Experience</th>
                  <th className="text-left p-4 font-medium">Date</th>
                  <th className="text-left p-4 font-medium">Guests</th>
                  <th className="text-left p-4 font-medium">Total</th>
                  <th className="text-left p-4 font-medium">Payment</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-left p-4 font-medium">Code</th>
                </tr>
              </thead>
              <tbody>
                {(bookings ?? []).map((b: any) => (
                  <tr key={b.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono text-xs">#{b.id}</td>
                    <td className="p-4 max-w-[180px]"><p className="truncate font-medium">{b.experienceTitle ?? 'Unknown'}</p></td>
                    <td className="p-4 whitespace-nowrap">{new Date(b.date).toLocaleDateString()}</td>
                    <td className="p-4">{b.guests}</td>
                    <td className="p-4 font-semibold">${b.totalPrice?.toFixed(2)}</td>
                    <td className="p-4"><Badge variant="outline">{b.paymentStatus}</Badge></td>
                    <td className="p-4">
                      <Select value={b.status} onValueChange={(v) => handleStatus(b.id, v)}>
                        <SelectTrigger className="h-7 w-28 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {['pending','confirmed','completed','cancelled'].map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-4 font-mono text-xs">{b.confirmationCode ?? '—'}</td>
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
