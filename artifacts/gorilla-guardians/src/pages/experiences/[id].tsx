import React from 'react';
import { useGetExperience, getGetExperienceQueryKey } from '@workspace/api-client-react';
import { useParams, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, Users, Star, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ExperienceDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { data: exp, isLoading, isError } = useGetExperience(id, {
    query: {
      enabled: !!id,
      queryKey: getGetExperienceQueryKey(id)
    }
  });

  if (isLoading) return <div className="container mx-auto px-4 py-12"><Skeleton className="h-[400px] w-full rounded-xl" /></div>;
  if (isError || !exp) return <div className="container mx-auto px-4 py-12 text-center text-destructive">Experience not found</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
            {exp.images?.[0] && (
              <img src={exp.images[0]} alt={exp.title} className="object-cover w-full h-full" />
            )}
          </div>
          {exp.images && exp.images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {exp.images.slice(1, 5).map((img, i) => (
                <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted">
                  <img src={img} alt="" className="object-cover w-full h-full" />
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <div className="text-primary font-medium mb-2">{exp.category}</div>
          <h1 className="text-4xl font-serif font-bold mb-4">{exp.title}</h1>
          
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {exp.duration}</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {exp.location}</span>
            {exp.maxGuests && <span className="flex items-center gap-1"><Users className="w-4 h-4" /> Max {exp.maxGuests} guests</span>}
            {exp.rating && <span className="flex items-center gap-1"><Star className="w-4 h-4 text-accent fill-accent" /> {exp.rating} ({exp.reviewCount} reviews)</span>}
          </div>

          <div className="bg-card border p-6 rounded-xl mb-8">
            <div className="text-3xl font-bold mb-2">${exp.price} <span className="text-base font-normal text-muted-foreground">/ person</span></div>
            <p className="text-sm text-muted-foreground mb-6">Available year-round. Advanced booking recommended.</p>
            <Button size="lg" className="w-full">Book Experience</Button>
          </div>

          <div className="prose prose-neutral dark:prose-invert mb-8">
            <h3 className="font-serif text-xl font-bold">About this experience</h3>
            <p>{exp.description}</p>
          </div>

          {exp.included && exp.included.length > 0 && (
            <div className="mb-8">
              <h3 className="font-serif text-xl font-bold mb-4">What's included</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {exp.included.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {exp.guideInfo && (
            <div>
              <h3 className="font-serif text-xl font-bold mb-2">Your Guide</h3>
              <p className="text-muted-foreground">{exp.guideInfo}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
