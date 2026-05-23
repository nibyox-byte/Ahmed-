import React from 'react';
import { useListEvents, useDeleteEvent } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Trash2, Pencil, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminEvents() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: events, isLoading } = useListEvents();
  const { mutate: deleteEvent } = useDeleteEvent();

  const handleDelete = (id: number, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    deleteEvent({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/events'] });
        toast({ title: 'Event deleted' });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">Events</h1>
          <p className="text-muted-foreground text-sm">{events?.length ?? 0} total events</p>
        </div>
        <Button><Plus className="h-4 w-4 mr-1" /> Add Event</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Event</th>
                  <th className="text-left p-4 font-medium">Date</th>
                  <th className="text-left p-4 font-medium">Location</th>
                  <th className="text-left p-4 font-medium">Price</th>
                  <th className="text-left p-4 font-medium">Category</th>
                  <th className="text-left p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(events ?? []).map((e: any) => (
                  <tr key={e.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <p className="font-medium max-w-[200px] truncate">{e.title}</p>
                    </td>
                    <td className="p-4 whitespace-nowrap">{new Date(e.date).toLocaleDateString()}</td>
                    <td className="p-4 text-muted-foreground max-w-[160px] truncate">{e.location}</td>
                    <td className="p-4">
                      {e.isFree ? <Badge className="bg-green-100 text-green-800">Free</Badge> : <span className="font-semibold">${e.price?.toFixed(2)}</span>}
                    </td>
                    <td className="p-4">{e.category ? <Badge variant="secondary">{e.category}</Badge> : '—'}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(e.id, e.title)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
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
