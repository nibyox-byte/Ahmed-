import React from 'react';
import { useListArtisans } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, MapPin, Star, Package } from 'lucide-react';
import { Link } from 'wouter';

export default function AdminArtisans() {
  const { data: artisans, isLoading } = useListArtisans();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">Artisans</h1>
          <p className="text-muted-foreground text-sm">{artisans?.length ?? 0} registered artisans</p>
        </div>
        <Button><Plus className="h-4 w-4 mr-1" /> Add Artisan</Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(artisans ?? []).map((a: any) => (
            <Card key={a.id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex gap-3 items-center mb-4">
                  <div className="h-14 w-14 rounded-full overflow-hidden bg-muted flex-shrink-0">
                    {a.avatar && <img src={a.avatar} alt={a.name} className="object-cover w-full h-full" />}
                  </div>
                  <div>
                    <h3 className="font-semibold">{a.name}</h3>
                    <p className="text-sm text-primary">{a.specialty}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {a.location && <p className="flex items-center gap-2"><MapPin className="h-3 w-3" />{a.location}</p>}
                  <p className="flex items-center gap-2"><Package className="h-3 w-3" />{a.productCount ?? 0} products</p>
                  {a.rating && <p className="flex items-center gap-2"><Star className="h-3 w-3 text-amber-500" />{a.rating} rating</p>}
                </div>
                <Button variant="outline" size="sm" className="w-full mt-4" asChild>
                  <Link href={`/artisans/${a.id}`}>View Profile</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
