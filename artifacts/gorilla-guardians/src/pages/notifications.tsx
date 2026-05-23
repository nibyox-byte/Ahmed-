import React from 'react';
import { getListNotificationsQueryKey, useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, CheckCheck, ShoppingBag, Calendar, Package } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

const TYPE_ICONS: Record<string, React.ElementType> = {
  order: ShoppingBag,
  booking: Calendar,
  delivery: Package,
  system: Bell,
};

export default function Notifications() {
  const queryClient = useQueryClient();
  const { data: notifications, isLoading } = useListNotifications({
    query: { queryKey: getListNotificationsQueryKey() }
  });
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAllRead } = useMarkAllNotificationsRead();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });

  const unreadCount = (notifications as any[])?.filter((n: any) => !n.read).length ?? 0;

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Skeleton className="h-8 w-48 mb-8" />
      {[1,2,3,4].map(i => <Skeleton key={i} className="h-20 w-full mb-3 rounded-xl" />)}
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold">Notifications</h1>
          {unreadCount > 0 && <p className="text-muted-foreground text-sm mt-1">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllRead({ data: {} } as any, { onSuccess: invalidate })}>
            <CheckCheck className="h-4 w-4 mr-1" /> Mark all read
          </Button>
        )}
      </div>

      {(!notifications || (notifications as any[]).length === 0) ? (
        <div className="text-center py-24">
          <Bell className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No notifications yet</h2>
          <p className="text-muted-foreground">You'll see activity here when you make bookings or orders.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {(notifications as any[]).map((n: any) => {
            const Icon = TYPE_ICONS[n.type] ?? Bell;
            return (
              <Card
                key={n.id}
                className={cn('cursor-pointer transition-colors hover:bg-muted/50', !n.read && 'border-primary/30 bg-primary/5')}
                onClick={() => !n.read && markRead({ id: n.id, data: {} } as any, { onSuccess: invalidate })}
              >
                <CardContent className="p-4 flex gap-4 items-start">
                  <div className={cn('p-2 rounded-full flex-shrink-0', n.read ? 'bg-muted' : 'bg-primary/10')}>
                    <Icon className={cn('h-4 w-4', n.read ? 'text-muted-foreground' : 'text-primary')} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn('font-semibold text-sm', !n.read && 'text-foreground')}>{n.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(n.createdAt).toLocaleDateString()}</p>
                  </div>
                  {!n.read && <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-2" />}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
