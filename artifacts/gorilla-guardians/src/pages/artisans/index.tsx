import React from 'react';
import { useListArtisans } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Artisans() {
  const { data: artisans, isLoading } = useListArtisans();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-serif font-bold mb-4">Our Artisans</h1>
        <p className="text-muted-foreground text-lg">Meet the talented creators keeping Rwandan traditions alive.</p>
      </div>
      
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {artisans?.map(artisan => (
            <Link key={artisan.id} href={`/artisans/${artisan.id}`}>
              <Card className="hover:border-primary/50 transition-colors h-full">
                <CardContent className="p-6 text-center">
                  <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-primary/20">
                    <AvatarImage src={artisan.avatar || undefined} alt={artisan.name} />
                    <AvatarFallback className="text-2xl">{artisan.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold font-serif mb-1">{artisan.name}</h3>
                  <div className="text-primary font-medium text-sm mb-4">{artisan.specialty}</div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{artisan.bio}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
