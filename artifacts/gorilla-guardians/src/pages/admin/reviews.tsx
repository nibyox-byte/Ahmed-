import React from 'react';
import { useListReviews } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Star } from 'lucide-react';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`h-3 w-3 ${i <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
      ))}
    </div>
  );
}

export default function AdminReviews() {
  const { data: reviews, isLoading } = useListReviews({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">Reviews</h1>
        <p className="text-muted-foreground text-sm">{reviews?.length ?? 0} total reviews</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">User</th>
                  <th className="text-left p-4 font-medium">Type</th>
                  <th className="text-left p-4 font-medium">Rating</th>
                  <th className="text-left p-4 font-medium">Comment</th>
                  <th className="text-left p-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {(reviews ?? []).map((r: any) => {
                  const initials = r.userName?.split(' ').map((n: string) => n[0]).join('').toUpperCase();
                  return (
                    <tr key={r.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex gap-2 items-center">
                          <Avatar className="h-7 w-7">
                            <AvatarImage src={r.userAvatar ?? undefined} />
                            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{r.userName ?? 'Anonymous'}</span>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground capitalize">{r.productId ? 'Product' : 'Experience'}</td>
                      <td className="p-4"><StarRating rating={r.rating} /></td>
                      <td className="p-4 max-w-[240px]"><p className="truncate text-muted-foreground">{r.comment}</p></td>
                      <td className="p-4 text-muted-foreground whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
