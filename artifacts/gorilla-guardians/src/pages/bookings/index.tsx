import React from 'react';
import { Link } from 'wouter';
import { useListBookings } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};

export default function Bookings() {
  const { data: bookings, isLoading } = useListBookings({});

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Skeleton className="h-8 w-40 mb-8" />
      {[1,2,3].map(i => <Skeleton key={i} className="h-40 w-full mb-4 rounded-xl" />)}
    </div>
  );

  if (!bookings || bookings.length === 0) return (
    <div className="container mx-auto px-4 py-24 max-w-3xl text-center">
      <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
      <h1 className="text-3xl font-serif font-bold mb-3">No bookings yet</h1>
      <p className="text-muted-foreground mb-8">Book an experience and it will appear here.</p>
      <Button asChild size="lg"><Link href="/experiences">Explore Experiences</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-serif font-bold mb-8">My Bookings</h1>
      <div className="space-y-4">
        {bookings.map((booking: any) => (
          <Card key={booking.id} className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex gap-4 items-start mb-4">
                {booking.experienceImage && (
                  <div className="h-20 w-20 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                    <img src={booking.experienceImage} alt={booking.experienceTitle ?? ''} className="object-cover w-full h-full" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold">{booking.experienceTitle}</h3>
                    <Badge className={STATUS_COLORS[booking.status] ?? ''}>{booking.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(booking.date).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{booking.guests} guest{booking.guests !== 1 ? 's' : ''}</span>
                  </div>
                  {booking.confirmationCode && (
                    <p className="text-xs font-mono mt-1 text-primary">Code: {booking.confirmationCode}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-bold">${booking.totalPrice?.toFixed(2)}</p>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/bookings/${booking.id}`}>Details <ArrowRight className="h-3 w-3 ml-1" /></Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
