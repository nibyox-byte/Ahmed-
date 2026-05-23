import React from 'react';
import { useListEvents } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin } from 'lucide-react';
import { format } from 'date-fns';

export default function Events() {
  const { data: events, isLoading } = useListEvents();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold mb-8">Community Events</h1>
      
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {events?.map(event => (
            <Card key={event.id} className="flex flex-col sm:flex-row overflow-hidden">
              <div className="w-full sm:w-1/3 aspect-video sm:aspect-auto bg-muted">
                {event.image && (
                  <img src={event.image} alt={event.title} className="object-cover w-full h-full" />
                )}
              </div>
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold font-serif">{event.title}</h3>
                  {event.isFree ? (
                    <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded">FREE</span>
                  ) : (
                    <span className="font-bold">${event.price}</span>
                  )}
                </div>
                
                <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(event.date), 'MMMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location}</span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-1">
                  {event.description}
                </p>
                
                <Button variant="outline" asChild className="mt-auto self-start">
                  <Link href={`/events/${event.id}`}>Event Details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
