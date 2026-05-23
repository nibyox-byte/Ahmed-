import React from 'react';
import { useListExperiences, useDeleteExperience } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Pencil, Trash2, Plus, Clock, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminExperiences() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: experiences, isLoading } = useListExperiences({});
  const { mutate: deleteExp } = useDeleteExperience();

  const handleDelete = (id: number, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    deleteExp({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/experiences'] });
        toast({ title: 'Experience deleted' });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">Experiences</h1>
          <p className="text-muted-foreground text-sm">{experiences?.length ?? 0} total experiences</p>
        </div>
        <Button><Plus className="h-4 w-4 mr-1" /> Add Experience</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Experience</th>
                  <th className="text-left p-4 font-medium">Category</th>
                  <th className="text-left p-4 font-medium">Price</th>
                  <th className="text-left p-4 font-medium">Duration</th>
                  <th className="text-left p-4 font-medium">Guests</th>
                  <th className="text-left p-4 font-medium">Available</th>
                  <th className="text-left p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(experiences ?? []).map((exp: any) => (
                  <tr key={exp.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex gap-3 items-center">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          {exp.images?.[0] && <img src={exp.images[0]} alt="" className="object-cover w-full h-full" />}
                        </div>
                        <p className="font-medium max-w-[200px] truncate">{exp.title}</p>
                      </div>
                    </td>
                    <td className="p-4"><Badge variant="secondary">{exp.category}</Badge></td>
                    <td className="p-4 font-semibold">${exp.price?.toFixed(2)}</td>
                    <td className="p-4 text-muted-foreground">{exp.duration}</td>
                    <td className="p-4">{exp.maxGuests ?? '—'}</td>
                    <td className="p-4">
                      {exp.available ? <Badge className="bg-green-100 text-green-800">Yes</Badge> : <Badge variant="outline">No</Badge>}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(exp.id, exp.title)}>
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
