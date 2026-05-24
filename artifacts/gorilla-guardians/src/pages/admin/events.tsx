import React, { useState } from 'react';
import { useListEvents, useDeleteEvent, useCreateEvent, useUpdateEvent } from '@workspace/api-client-react';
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
import { Plus, Trash2, Pencil, Calendar, MapPin, Users, Loader2, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

const CATEGORIES = ['Festival', 'Workshop', 'Tour', 'Conservation', 'Cultural', 'Community', 'Market', 'Music', 'Sport', 'Education'];

interface EventForm {
  title: string;
  description: string;
  date: string;
  endDate: string;
  location: string;
  category: string;
  capacity: string;
  price: string;
  isFree: boolean;
  image: string[];
}

const EMPTY_FORM: EventForm = {
  title: '', description: '', date: '', endDate: '', location: '',
  category: '', capacity: '', price: '', isFree: false, image: [],
};

function eventToForm(e: any): EventForm {
  return {
    title: e.title ?? '',
    description: e.description ?? '',
    date: e.date ? new Date(e.date).toISOString().slice(0, 16) : '',
    endDate: e.endDate ? new Date(e.endDate).toISOString().slice(0, 16) : '',
    location: e.location ?? '',
    category: e.category ?? '',
    capacity: e.capacity?.toString() ?? '',
    price: e.price?.toString() ?? '',
    isFree: e.isFree ?? false,
    image: e.image ? [e.image] : [],
  };
}

export default function AdminEvents() {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<EventForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: events, isLoading } = useListEvents();
  const { mutate: deleteEvent } = useDeleteEvent();
  const { mutateAsync: createEvent } = useCreateEvent();
  const { mutateAsync: updateEvent } = useUpdateEvent();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['/api/events'] });

  const filtered = (events ?? []).filter((e: any) => {
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.location.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'all' || e.category === catFilter;
    return matchSearch && matchCat;
  });

  function openCreate() { setEditing(null); setForm(EMPTY_FORM); setSheetOpen(true); }
  function openEdit(event: any) { setEditing(event); setForm(eventToForm(event)); setSheetOpen(true); }

  function handleDelete(id: number, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deleteEvent({ id }, {
      onSuccess: () => { invalidate(); toast({ title: 'Event deleted' }); },
      onError: () => toast({ title: 'Failed to delete', variant: 'destructive' }),
    });
  }

  const setField = (key: keyof EventForm, value: any) => setForm(f => ({ ...f, [key]: value }));

  async function handleSave() {
    if (!form.title.trim() || !form.description.trim() || !form.date || !form.location.trim()) {
      toast({ title: 'Please fill required fields', description: 'Title, description, date, and location are required.', variant: 'destructive' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        date: new Date(form.date).toISOString(),
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        location: form.location.trim(),
        category: form.category || null,
        capacity: form.capacity ? parseInt(form.capacity) : null,
        price: !form.isFree && form.price ? parseFloat(form.price) : null,
        isFree: form.isFree,
        image: form.image[0] ?? null,
      };

      if (editing) {
        await updateEvent({ id: editing.id, data: payload as any });
        toast({ title: 'Event updated' });
      } else {
        await createEvent({ data: payload as any });
        toast({ title: 'Event created' });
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
          <h1 className="text-2xl font-serif font-bold">Events</h1>
          <p className="text-muted-foreground text-sm">{filtered.length} of {(events ?? []).length} events</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> Add Event</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder="All categories" /></SelectTrigger>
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
                  <th className="text-left p-4 font-medium">Event</th>
                  <th className="text-left p-4 font-medium">Date</th>
                  <th className="text-left p-4 font-medium">Location</th>
                  <th className="text-left p-4 font-medium">Price</th>
                  <th className="text-left p-4 font-medium">Category</th>
                  <th className="text-left p-4 font-medium">Capacity</th>
                  <th className="text-right p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No events found</td></tr>
                ) : filtered.map((e: any) => (
                  <tr key={e.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex gap-3 items-center">
                        {e.image && (
                          <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            <img src={e.image} alt="" className="object-cover w-full h-full" />
                          </div>
                        )}
                        <p className="font-medium max-w-[200px] truncate">{e.title}</p>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {format(new Date(e.date), 'MMM d, yyyy')}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground max-w-[140px] truncate">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3 shrink-0" />{e.location}</span>
                    </td>
                    <td className="p-4">
                      {e.isFree
                        ? <Badge className="bg-green-100 text-green-800 border-green-200">Free</Badge>
                        : <span className="font-semibold">${e.price?.toFixed(2)}</span>}
                    </td>
                    <td className="p-4">
                      {e.category ? <Badge variant="secondary">{e.category}</Badge> : <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="p-4">
                      {e.capacity ? (
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{e.capacity}</span>
                      ) : <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(e)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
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

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editing ? 'Edit Event' : 'Create Event'}</SheetTitle>
          </SheetHeader>

          <div className="space-y-5 py-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label>Title <span className="text-destructive">*</span></Label>
                <Input placeholder="Event title" value={form.title} onChange={e => setField('title', e.target.value)} />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label>Description <span className="text-destructive">*</span></Label>
                <Textarea
                  placeholder="Describe the event..."
                  value={form.description}
                  onChange={e => setField('description', e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Start Date & Time <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" value={form.date} onChange={e => setField('date', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label>End Date & Time</Label>
                <Input type="datetime-local" value={form.endDate} onChange={e => setField('endDate', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label>Location <span className="text-destructive">*</span></Label>
                <Input placeholder="Event location" value={form.location} onChange={e => setField('location', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={form.category || 'none'} onValueChange={v => setField('category', v === 'none' ? '' : v)}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Capacity</Label>
                <Input type="number" min="1" placeholder="e.g. 50" value={form.capacity} onChange={e => setField('capacity', e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-3 pt-6">
                  <Switch checked={form.isFree} onCheckedChange={v => setField('isFree', v)} id="free-switch" />
                  <Label htmlFor="free-switch" className="cursor-pointer">Free event</Label>
                </div>
              </div>

              {!form.isFree && (
                <div className="space-y-1.5 md:col-span-2">
                  <Label>Ticket Price (USD)</Label>
                  <Input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => setField('price', e.target.value)} />
                </div>
              )}
            </div>

            <ImageManager
              images={form.image}
              onChange={imgs => setField('image', imgs)}
              multiple={false}
              label="Event Image"
            />
          </div>

          <SheetFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editing ? 'Save Changes' : 'Create Event'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
