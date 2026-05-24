import React, { useState } from 'react';
import { useListExperiences, useDeleteExperience, useCreateExperience, useUpdateExperience } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { ImageManager } from '@/components/ui/image-manager';
import { Pencil, Trash2, Plus, Search, Clock, Users, Loader2, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const CATEGORIES = ['Gorilla Trekking', 'Cultural', 'Craft Workshop', 'Homestay', 'Community', 'Safari', 'Guided Tour', 'Bird Watching', 'Cooking Class', 'Adventure'];
const DURATIONS = ['1 hour', '2 hours', '3 hours', 'Half day', 'Full day', '2 days', '3 days', 'Week-long'];

interface ExperienceForm {
  title: string;
  description: string;
  price: string;
  duration: string;
  category: string;
  maxGuests: string;
  location: string;
  guideInfo: string;
  included: string;
  available: boolean;
  images: string[];
}

const EMPTY_FORM: ExperienceForm = {
  title: '', description: '', price: '', duration: '', category: '',
  maxGuests: '', location: '', guideInfo: '', included: '', available: true, images: [],
};

function expToForm(e: any): ExperienceForm {
  return {
    title: e.title ?? '',
    description: e.description ?? '',
    price: e.price?.toString() ?? '',
    duration: e.duration ?? '',
    category: e.category ?? '',
    maxGuests: e.maxGuests?.toString() ?? '',
    location: e.location ?? '',
    guideInfo: e.guideInfo ?? '',
    included: (e.included ?? []).join(', '),
    available: e.available ?? true,
    images: e.images ?? [],
  };
}

export default function AdminExperiences() {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<ExperienceForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: experiences, isLoading } = useListExperiences({});
  const { mutate: deleteExp } = useDeleteExperience();
  const { mutateAsync: createExp } = useCreateExperience();
  const { mutateAsync: updateExp } = useUpdateExperience();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['/api/experiences'] });

  const filtered = (experiences ?? []).filter((e: any) => {
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'all' || e.category === catFilter;
    return matchSearch && matchCat;
  });

  function openCreate() { setEditing(null); setForm(EMPTY_FORM); setSheetOpen(true); }
  function openEdit(exp: any) { setEditing(exp); setForm(expToForm(exp)); setSheetOpen(true); }

  function handleDelete(id: number, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deleteExp({ id }, {
      onSuccess: () => { invalidate(); toast({ title: 'Experience deleted' }); },
      onError: () => toast({ title: 'Failed to delete', variant: 'destructive' }),
    });
  }

  const setField = (key: keyof ExperienceForm, value: any) => setForm(f => ({ ...f, [key]: value }));

  async function handleSave() {
    if (!form.title.trim() || !form.description.trim() || !form.price || !form.duration || !form.category) {
      toast({ title: 'Please fill required fields', description: 'Title, description, price, duration, and category are required.', variant: 'destructive' });
      return;
    }
    const price = parseFloat(form.price);
    if (isNaN(price) || price < 0) { toast({ title: 'Invalid price', variant: 'destructive' }); return; }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        duration: form.duration,
        category: form.category,
        maxGuests: form.maxGuests ? parseInt(form.maxGuests) : null,
        location: form.location.trim() || null,
        guideInfo: form.guideInfo.trim() || null,
        included: form.included ? form.included.split(',').map(s => s.trim()).filter(Boolean) : [],
        available: form.available,
        images: form.images,
      };

      if (editing) {
        await updateExp({ id: editing.id, data: payload as any });
        toast({ title: 'Experience updated' });
      } else {
        await createExp({ data: payload as any });
        toast({ title: 'Experience created' });
      }
      invalidate();
      setSheetOpen(false);
    } catch (err: any) {
      toast({ title: 'Save failed', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">Experiences</h1>
          <p className="text-muted-foreground text-sm">{filtered.length} of {(experiences ?? []).length} experiences</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> Add Experience</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search experiences..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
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
                  <th className="text-left p-4 font-medium">Max Guests</th>
                  <th className="text-left p-4 font-medium">Available</th>
                  <th className="text-right p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No experiences found</td></tr>
                ) : filtered.map((exp: any) => (
                  <tr key={exp.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex gap-3 items-center">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          {exp.images?.[0] && <img src={exp.images[0]} alt="" className="object-cover w-full h-full" />}
                        </div>
                        <div>
                          <p className="font-medium max-w-[200px] truncate">{exp.title}</p>
                          {exp.location && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-2.5 w-2.5" />{exp.location}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4"><Badge variant="secondary">{exp.category}</Badge></td>
                    <td className="p-4 font-semibold">${exp.price?.toFixed(2)}</td>
                    <td className="p-4 text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{exp.duration}</span>
                    </td>
                    <td className="p-4">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{exp.maxGuests ?? '—'}</span>
                    </td>
                    <td className="p-4">
                      {exp.available
                        ? <Badge className="bg-green-100 text-green-800 border-green-200">Available</Badge>
                        : <Badge variant="outline" className="text-muted-foreground">Unavailable</Badge>}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(exp)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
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

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editing ? 'Edit Experience' : 'Create Experience'}</SheetTitle>
          </SheetHeader>

          <div className="space-y-5 py-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label>Title <span className="text-destructive">*</span></Label>
                <Input placeholder="Experience title" value={form.title} onChange={e => setField('title', e.target.value)} />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label>Description <span className="text-destructive">*</span></Label>
                <Textarea
                  placeholder="Describe the experience..."
                  value={form.description}
                  onChange={e => setField('description', e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category <span className="text-destructive">*</span></Label>
                <Select value={form.category} onValueChange={v => setField('category', v)}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Duration <span className="text-destructive">*</span></Label>
                <Select value={form.duration} onValueChange={v => setField('duration', v)}>
                  <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                  <SelectContent>
                    {DURATIONS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Price per person (USD) <span className="text-destructive">*</span></Label>
                <Input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => setField('price', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label>Max Guests</Label>
                <Input type="number" min="1" placeholder="e.g. 8" value={form.maxGuests} onChange={e => setField('maxGuests', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label>Location</Label>
                <Input placeholder="e.g. Volcanoes National Park" value={form.location} onChange={e => setField('location', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-3 pt-6">
                  <Switch checked={form.available} onCheckedChange={v => setField('available', v)} id="avail-switch" />
                  <Label htmlFor="avail-switch" className="cursor-pointer">Currently available</Label>
                </div>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label>Guide / Host Info</Label>
                <Textarea
                  placeholder="Describe the guide or host..."
                  value={form.guideInfo}
                  onChange={e => setField('guideInfo', e.target.value)}
                  rows={2}
                  className="resize-none"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label>What's included (comma-separated)</Label>
                <Input
                  placeholder="Transport, meals, permits, equipment..."
                  value={form.included}
                  onChange={e => setField('included', e.target.value)}
                />
              </div>
            </div>

            <ImageManager
              images={form.images}
              onChange={imgs => setField('images', imgs)}
              multiple
              label="Experience Images"
            />
          </div>

          <SheetFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editing ? 'Save Changes' : 'Create Experience'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
