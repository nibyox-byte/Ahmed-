import React from 'react';
import { useParams, Link } from 'wouter';
import { useGetBooking, getGetBookingQueryKey, useCancelBooking } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Users, DollarSign, ArrowLeft, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};

export default function BookingDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: booking, isLoading } = useGetBooking(id, {
    query: { enabled: !!id, queryKey: getGetBookingQueryKey(id) }
  });
  const { mutate: cancelBooking, isPending } = useCancelBooking();

  const handleCancel = () => {
    cancelBooking({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
        toast({ title: 'Booking cancelled successfully' });
      },
      onError: () => toast({ title: 'Failed to cancel booking', variant: 'destructive' }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Skeleton className="h-8 w-40 mb-8" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );

  if (!booking) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="text-destructive">Booking not found.</p>
      <Button asChild className="mt-4"><Link href="/bookings">Back to Bookings</Link></Button>
    </div>
  );

  const b = booking as any;
  const canCancel = b.status === 'pending' || b.status === 'confirmed';

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/bookings"><ArrowLeft className="h-4 w-4 mr-2" /> My Bookings</Link>
      </Button>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold">Booking #{b.id}</h1>
        <Badge className={STATUS_COLORS[b.status] ?? ''}>{b.status}</Badge>
      </div>

      <div className="space-y-6">
        {b.experienceImage && (
          <div className="rounded-2xl overflow-hidden">
            <img src={b.experienceImage} alt={b.experienceTitle ?? ''} className="w-full h-48 object-cover" />
          </div>
        )}

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="text-xl font-serif font-semibold">{b.experienceTitle}</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-muted-foreground text-xs">Date</p>
                  <p className="font-medium">{new Date(b.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-muted-foreground text-xs">Guests</p>
                  <p className="font-medium">{b.guests} person{b.guests !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-muted-foreground text-xs">Total Price</p>
                  <p className="font-bold text-lg">${b.totalPrice?.toFixed(2)}</p>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Payment Status</p>
                <p className="font-medium capitalize">{b.paymentStatus}</p>
              </div>
            </div>

            {b.confirmationCode && (
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-center">
                <p className="text-xs text-muted-foreground mb-1">Confirmation Code</p>
                <p className="font-mono font-bold text-primary text-xl">{b.confirmationCode}</p>
              </div>
            )}

            {b.notes && (
              <div>
                <p className="text-sm font-medium mb-1">Notes</p>
                <p className="text-sm text-muted-foreground">{b.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {canCancel && (
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-sm">Cancel this booking</p>
                  <p className="text-xs text-muted-foreground mt-1">Cancellations made at least 48 hours before are eligible for a full refund.</p>
                </div>
                <Button variant="destructive" size="sm" onClick={handleCancel} disabled={isPending}>
                  {isPending ? 'Cancelling...' : 'Cancel'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
