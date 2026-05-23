import React from 'react';
import { useParams, Link } from 'wouter';
import { useGetEvent, getGetEventQueryKey } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Ticket, ArrowLeft } from 'lucide-react';

export default function EventDetail() {
  const params = useParams();
  const id = Number(params.id);

  const { data: event, isLoading } = useGetEvent(id, {
    query: { enabled: !!id, queryKey: getGetEventQueryKey(id) }
  });

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Skeleton className="h-64 w-full rounded-2xl mb-8" />
      <Skeleton className="h-8 w-64 mb-4" />
      <Skeleton className="h-32 w-full" />
    </div>
  );

  if (!event) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="text-destructive text-lg">Event not found.</p>
      <Button asChild className="mt-4"><Link href="/events">Back to Events</Link></Button>
    </div>
  );

  const e = event as any;
  const eventDate = new Date(e.date);
  const endDate = e.endDate ? new Date(e.endDate) : null;
  const isMultiDay = endDate && endDate.toDateString() !== eventDate.toDateString();

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/events"><ArrowLeft className="h-4 w-4 mr-2" /> All Events</Link>
      </Button>

      <div className="relative rounded-2xl overflow-hidden mb-8">
        {e.image ? (
          <img src={e.image} alt={e.title} className="w-full h-72 object-cover" />
        ) : (
          <div className="w-full h-72 bg-gradient-to-r from-primary to-accent" />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-6 left-6 right-6 text-white">
          {e.category && <Badge className="mb-2">{e.category}</Badge>}
          <h1 className="text-3xl font-serif font-bold">{e.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <p className="text-muted-foreground leading-relaxed text-lg">{e.description}</p>
        </div>

        <div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg">Event Details</h3>

              <div className="flex gap-3 items-start text-sm">
                <Calendar className="h-4 w-4 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">{eventDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-muted-foreground">{eventDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                  {isMultiDay && <p className="text-muted-foreground">to {endDate!.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>}
                </div>
              </div>

              <div className="flex gap-3 items-center text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{e.location}</span>
              </div>

              {e.capacity && (
                <div className="flex gap-3 items-center text-sm">
                  <Users className="h-4 w-4 text-primary" />
                  <span>Capacity: {e.capacity} people</span>
                </div>
              )}

              <div className="flex gap-3 items-center text-sm">
                <Ticket className="h-4 w-4 text-primary" />
                <span className={e.isFree ? 'text-green-600 font-semibold' : 'font-semibold text-primary'}>
                  {e.isFree ? 'Free Entry' : `$${e.price?.toFixed(2)} per person`}
                </span>
              </div>

              <Button className="w-full mt-2" size="lg">
                {e.isFree ? 'Register Free' : `Book – $${e.price?.toFixed(2)}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
