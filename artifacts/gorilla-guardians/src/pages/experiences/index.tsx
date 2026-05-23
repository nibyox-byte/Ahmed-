import React, { useState, useMemo } from 'react';
import { useListExperiences } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Clock, Users, Star, Search, SlidersHorizontal, TreePine } from 'lucide-react';

const CATEGORIES = ['All', 'Gorilla Trekking', 'Cultural Experience', 'Homestay', 'Village Walk', 'Dance & Music', 'Craft Workshop', 'Nature & Wildlife', 'Community'];

function ExperienceCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <CardContent className="p-5 space-y-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <div className="flex justify-between items-center pt-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-9 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Experiences() {
  const { data: experiences, isLoading } = useListExperiences();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rating' | 'default'>('default');

  const filtered = useMemo(() => {
    if (!experiences) return [];
    let list = [...experiences];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        (e.location ?? '').toLowerCase().includes(q)
      );
    }
    if (activeCategory !== 'All') {
      list = list.filter(e => e.category === activeCategory);
    }
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return list;
  }, [experiences, search, activeCategory, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-primary text-primary-foreground py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-10 select-none pointer-events-none">
          <div className="absolute top-4 right-8 text-9xl">🦍</div>
          <div className="absolute bottom-4 left-8 text-7xl">🌿</div>
        </div>
        <div className="container mx-auto px-4 text-center relative">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <TreePine className="h-6 w-6" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3">Authentic Experiences</h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto">
            Immerse yourself in Rwandan culture, nature, and community. Every experience funds gorilla conservation.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search experiences by name or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="default">Sort: Default</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-muted-foreground hover:border-primary/60 hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {!isLoading && (
          <p className="text-sm text-muted-foreground mb-6">
            {filtered.length} experience{filtered.length !== 1 ? 's' : ''} found
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1,2,3,4,5,6].map(i => <ExperienceCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <TreePine className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
            <h2 className="text-2xl font-serif font-bold mb-2">No experiences found</h2>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filters.</p>
            <Button variant="outline" onClick={() => { setSearch(''); setActiveCategory('All'); }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(exp => (
              <Card key={exp.id} className="overflow-hidden group hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                  {exp.images?.[0] ? (
                    <img
                      src={exp.images[0]}
                      alt={exp.title}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
                      <TreePine className="h-12 w-12 text-primary/40" />
                    </div>
                  )}
                  <Badge className="absolute top-3 left-3 bg-primary/90 text-white border-0 text-xs">
                    {exp.category}
                  </Badge>
                  {exp.available === false && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm bg-black/70 px-3 py-1 rounded-full">Unavailable</span>
                    </div>
                  )}
                </div>
                <CardContent className="p-5 flex flex-col flex-1">
                  <h3 className="text-xl font-bold font-serif mb-2 leading-tight group-hover:text-primary transition-colors">
                    {exp.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{exp.description}</p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {exp.duration}</span>
                    {exp.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {exp.location}</span>}
                    {exp.maxGuests && <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Up to {exp.maxGuests}</span>}
                  </div>

                  {exp.rating ? (
                    <div className="flex items-center gap-1 mb-3">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i <= Math.round(exp.rating!) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                      ))}
                      <span className="text-xs text-muted-foreground ml-1">({exp.reviewCount ?? 0})</span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between mt-auto pt-3 border-t">
                    <div>
                      <span className="text-xl font-bold text-primary">${exp.price}</span>
                      <span className="text-xs text-muted-foreground ml-1">/ person</span>
                    </div>
                    <Button asChild size="sm" className="font-medium" disabled={exp.available === false}>
                      <Link href={`/experiences/${exp.id}`}>Book Now</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
