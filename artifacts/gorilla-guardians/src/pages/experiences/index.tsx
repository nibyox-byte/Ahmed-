import React from 'react';
import { useListExperiences } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Clock } from 'lucide-react';

export default function Experiences() {
  const { data: experiences, isLoading } = useListExperiences();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-bold mb-8">Experiences</h1>
      
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {experiences?.map(exp => (
            <Card key={exp.id} className="overflow-hidden">
              <div className="aspect-[4/3] bg-muted relative">
                {exp.images?.[0] && (
                  <img src={exp.images[0]} alt={exp.title} className="object-cover w-full h-full" />
                )}
              </div>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-primary mb-2">{exp.category}</div>
                <h3 className="text-xl font-bold font-serif mb-2">{exp.title}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {exp.duration}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {exp.location}</span>
                </div>
                <div className="flex items-center justify-between mt-6">
                  <span className="text-lg font-bold">${exp.price}</span>
                  <Button asChild>
                    <Link href={`/experiences/${exp.id}`}>View Details</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
