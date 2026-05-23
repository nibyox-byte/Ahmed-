import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, BookOpen, Edit, Trash2, Eye, TreePine, Users, Camera } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Story {
  id: number;
  title: string;
  excerpt: string;
  category: 'conservation' | 'community' | 'experience' | 'culture';
  author: string;
  status: 'published' | 'draft';
  createdAt: Date;
  views: number;
  readTime: number;
}

const STORIES: Story[] = [
  { id: 1, title: 'How Tourism Saved the Mountain Gorilla', excerpt: 'In the 1980s, fewer than 600 mountain gorillas remained. Today, thanks to community-led conservation efforts and responsible tourism...', category: 'conservation', author: 'Dr. Jean-Paul Mugabo', status: 'published', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), views: 1842, readTime: 6 },
  { id: 2, title: "Amahoro's Journey: A Silverback's Story", excerpt: "We first spotted Amahoro—whose name means 'peace' in Kinyarwanda—in the misty forests of Volcanoes National Park as a young male...", category: 'conservation', author: 'Park Ranger Claudette', status: 'published', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12), views: 2941, readTime: 8 },
  { id: 3, title: 'The Weavers of Kigali: Preserving Imigongo Art', excerpt: 'For centuries, Rwandan women have created geometric masterpieces from cow dung and paint. This ancient art form, called Imigongo...', category: 'culture', author: 'Marie Umubyeyi', status: 'published', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20), views: 976, readTime: 5 },
  { id: 4, title: 'From Conflict to Conservation: Rwanda\'s Remarkable Recovery', excerpt: 'Thirty years after the genocide, Rwanda has emerged as one of Africa\'s most successful conservation stories...', category: 'community', author: 'James Mwangi', status: 'draft', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), views: 0, readTime: 10 },
  { id: 5, title: 'A First-Timer\'s Complete Guide to Gorilla Trekking', excerpt: 'Standing face-to-face with a mountain gorilla in the wild is an experience that changes you forever. Here\'s everything you need to know...', category: 'experience', author: 'Sarah Chen', status: 'published', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30), views: 5123, readTime: 12 },
];

const categoryColors: Record<string, string> = {
  conservation: 'bg-green-100 text-green-800',
  community: 'bg-blue-100 text-blue-800',
  experience: 'bg-amber-100 text-amber-800',
  culture: 'bg-purple-100 text-purple-800',
};

const categoryIcons: Record<string, React.ElementType> = {
  conservation: TreePine,
  community: Users,
  experience: Camera,
  culture: BookOpen,
};

export default function AdminStories() {
  const { toast } = useToast();
  const [stories, setStories] = useState(STORIES);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newExcerpt, setNewExcerpt] = useState('');
  const [newCategory, setNewCategory] = useState<Story['category']>('conservation');
  const [newAuthor, setNewAuthor] = useState('');

  const filtered = stories.filter(s => {
    if (catFilter !== 'all' && s.category !== catFilter) return false;
    if (search && !s.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function createStory() {
    if (!newTitle.trim() || !newExcerpt.trim() || !newAuthor.trim()) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    const story: Story = {
      id: Date.now(), title: newTitle, excerpt: newExcerpt,
      category: newCategory, author: newAuthor,
      status: 'draft', createdAt: new Date(), views: 0, readTime: 5,
    };
    setStories(prev => [story, ...prev]);
    setNewTitle(''); setNewExcerpt(''); setNewAuthor('');
    setOpen(false);
    toast({ title: 'Story created', description: 'Saved as draft.' });
  }

  function toggleStatus(id: number) {
    setStories(prev => prev.map(s =>
      s.id === id ? { ...s, status: s.status === 'published' ? 'draft' : 'published' } : s
    ));
  }

  function deleteStory(id: number) {
    setStories(prev => prev.filter(s => s.id !== id));
    toast({ title: 'Story deleted' });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Stories</h1>
          <p className="text-muted-foreground mt-1">Conservation stories, cultural articles, and travel guides</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />New Story</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Story</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid gap-2">
                <Label>Title</Label>
                <Input placeholder="Story title..." value={newTitle} onChange={e => setNewTitle(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Excerpt</Label>
                <Textarea placeholder="Brief introduction..." value={newExcerpt} onChange={e => setNewExcerpt(e.target.value)} rows={3} className="resize-none" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Category</Label>
                  <Select value={newCategory} onValueChange={v => setNewCategory(v as Story['category'])}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conservation">Conservation</SelectItem>
                      <SelectItem value="community">Community</SelectItem>
                      <SelectItem value="experience">Experience</SelectItem>
                      <SelectItem value="culture">Culture</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Author</Label>
                  <Input placeholder="Author name..." value={newAuthor} onChange={e => setNewAuthor(e.target.value)} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={createStory}>Save as Draft</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search stories..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="conservation">Conservation</SelectItem>
            <SelectItem value="community">Community</SelectItem>
            <SelectItem value="experience">Experience</SelectItem>
            <SelectItem value="culture">Culture</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map(story => {
          const Icon = categoryIcons[story.category];
          return (
            <Card key={story.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[story.category]}`}>
                      <span className="inline-flex items-center gap-1">
                        <Icon className="h-3 w-3" />{story.category}
                      </span>
                    </span>
                    <Badge variant={story.status === 'published' ? 'default' : 'secondary'}>
                      {story.status}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatDistanceToNow(story.createdAt, { addSuffix: true })}
                  </span>
                </div>
                <CardTitle className="text-base leading-snug mt-2">{story.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{story.excerpt}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>By {story.author}</span>
                  <span>·</span>
                  <span>{story.readTime} min read</span>
                  {story.status === 'published' && (
                    <><span>·</span><span className="flex items-center gap-1"><Eye className="h-3 w-3" />{story.views.toLocaleString()} views</span></>
                  )}
                </div>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Edit className="mr-1.5 h-3.5 w-3.5" />Edit
                  </Button>
                  <Button size="sm" variant={story.status === 'published' ? 'secondary' : 'default'} onClick={() => toggleStatus(story.id)}>
                    {story.status === 'published' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => deleteStory(story.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
