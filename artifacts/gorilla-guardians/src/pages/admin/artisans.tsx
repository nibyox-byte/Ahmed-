import React, { useState } from 'react';
import { useListArtisans, useCreateArtisan } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { ImageManager } from '@/components/ui/image-manager';
import { Plus, MapPin, Star, Package, Pencil, Trash2, Loader2, Search } from 'lucide-react';
import { Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

interface ArtisanForm {
  name: string;
  specialty: string;
  bio: string;
  location: string;
  yearsActive: string;
  avatar: string[];
  coverImage: string[];
}

const EMPTY_FORM: ArtisanForm = {
  name: '', specialty: '', bio: '', location: '', yearsActive: '', avatar: [], coverImage: [],
};

function artisanToForm(a: any): ArtisanForm {
  return {
    name: a.name ?? '',
    specialty: a.specialty ?? '',
    bio: a.bio ?? '',
    location: a.location ?? '',
    yearsActive: a.yearsActive?.toString() ?? '',
    avatar: a.avatar ? [a.avatar] : [],
    coverImage: a.coverImage ? [a.coverImage] : [],
  };
}

async function apiCall(method: string, path: string, body?: object) {
  const token = localStorage.getItem('gg_token');
  const res = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error ?? 'Request failed');
  }
  if (res.status === 204) return null;
  return res.json();
}

export default function AdminArtisans() {
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<ArtisanForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: artisans, isLoading } = useListArtisans();
  const { mutateAsync: createArtisan } = useCreateArtisan();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['/api/artisans'] });

  const filtered = (artisans ?? []).filter((a: any) =>
    !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.specialty.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() { setEditing(null); setForm(EMPTY_FORM); setSheetOpen(true); }
  function openEdit(artisan: any) { setEditing(artisan); setForm(artisanToForm(artisan)); setSheetOpen(true); }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await apiCall('DELETE', `/api/artisans/${id}`);
      invalidate();
      toast({ title: 'Artisan deleted' });
    } catch (err: any) {
      toast({ title: 'Failed to delete', description: err.message, variant: 'destructive' });
    }
  }

  const setField = (key: keyof ArtisanForm, value: any) => setForm(f => ({ ...f, [key]: value }));

  async function handleSave() {
    if (!form.name.trim() || !form.specialty.trim() || !form.bio.trim()) {
      toast({ title: 'Please fill required fields', description: 'Name, specialty, and bio are required.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        specialty: form.specialty.trim(),
        bio: form.bio.trim(),
        location: form.location.trim() || null,
        yearsActive: form.yearsActive ? parseInt(form.yearsActive) : null,
        avatar: form.avatar[0] ?? null,
        coverImage: form.coverImage[0] ?? null,
      };

      if (editing) {
        await apiCall('PATCH', `/api/artisans/${editing.id}`, payload);
        toast({ title: 'Artisan updated' });
      } else {
        await createArtisan({ data: payload as any });
        toast({ title: 'Artisan created' });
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
          <h1 className="text-2xl font-serif font-bold">Artisans</h1>
          <p className="text-muted-foreground text-sm">{filtered.length} of {(artisans ?? []).length} artisans</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> Add Artisan</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input className="pl-10" placeholder="Search artisans..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">No artisans found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((a: any) => (
            <Card key={a.id} className="overflow-hidden">
              {a.coverImage && (
                <div className="h-24 overflow-hidden">
                  <img src={a.coverImage} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <CardContent className="p-5">
                <div className="flex gap-3 items-center mb-4">
                  <div className="h-12 w-12 rounded-full overflow-hidden bg-muted flex-shrink-0 border-2 border-background ring-1 ring-border">
                    {a.avatar
                      ? <img src={a.avatar} alt={a.name} className="object-cover w-full h-full" />
                      : <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-semibold text-sm">{a.name.charAt(0)}</div>
                    }
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{a.name}</h3>
                    <p className="text-sm text-primary truncate">{a.specialty}</p>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-muted-foreground mb-4">
                  {a.location && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0" />{a.location}</p>}
                  <p className="flex items-center gap-2"><Package className="h-3.5 w-3.5 shrink-0" />{a.productCount ?? 0} products</p>
                  {a.rating && <p className="flex items-center gap-2"><Star className="h-3.5 w-3.5 text-amber-500 shrink-0" />{a.rating} rating</p>}
                  {a.yearsActive && <p className="text-xs">{a.yearsActive} years active</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(a)}>
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />Edit
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/artisans/${a.id}`}>View</Link>
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(a.id, a.name)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editing ? 'Edit Artisan' : 'Add Artisan'}</SheetTitle>
          </SheetHeader>

          <div className="space-y-5 py-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Name <span className="text-destructive">*</span></Label>
                <Input placeholder="Full name" value={form.name} onChange={e => setField('name', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Specialty <span className="text-destructive">*</span></Label>
                <Input placeholder="e.g. Basket Weaver" value={form.specialty} onChange={e => setField('specialty', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Location</Label>
                <Input placeholder="e.g. Kigali, Rwanda" value={form.location} onChange={e => setField('location', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Years Active</Label>
                <Input type="number" min="0" placeholder="e.g. 12" value={form.yearsActive} onChange={e => setField('yearsActive', e.target.value)} />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label>Bio <span className="text-destructive">*</span></Label>
                <Textarea
                  placeholder="Write a bio for this artisan..."
                  value={form.bio}
                  onChange={e => setField('bio', e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>
            </div>

            <ImageManager
              images={form.avatar}
              onChange={imgs => setField('avatar', imgs)}
              multiple={false}
              label="Profile Photo"
            />

            <ImageManager
              images={form.coverImage}
              onChange={imgs => setField('coverImage', imgs)}
              multiple={false}
              label="Cover / Banner Image"
            />
          </div>

          <SheetFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editing ? 'Save Changes' : 'Create Artisan'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
