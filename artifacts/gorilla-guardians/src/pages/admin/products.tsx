import React, { useState } from 'react';
import {
  useListProducts, useDeleteProduct, useCreateProduct, useUpdateProduct, useListArtisans,
} from '@workspace/api-client-react';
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
import { Pencil, Trash2, Plus, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const CATEGORIES = ['Baskets', 'Jewelry', 'Textiles', 'Wood Carvings', 'Ceramics', 'Paintings', 'Clothing', 'Food & Spices', 'Accessories', 'Home Decor'];

interface ProductForm {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  discountPercent: string;
  featured: boolean;
  artisanId: string;
  images: string[];
  tags: string;
}

const EMPTY_FORM: ProductForm = {
  name: '', description: '', price: '', category: '', stock: '0',
  discountPercent: '', featured: false, artisanId: '', images: [], tags: '',
};

function productToForm(p: any): ProductForm {
  return {
    name: p.name ?? '',
    description: p.description ?? '',
    price: p.price?.toString() ?? '',
    category: p.category ?? '',
    stock: p.stock?.toString() ?? '0',
    discountPercent: p.discountPercent?.toString() ?? '',
    featured: p.featured ?? false,
    artisanId: p.artisanId?.toString() ?? '',
    images: p.images ?? [],
    tags: (p.tags ?? []).join(', '),
  };
}

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useListProducts({} as any);
  const { data: artisans } = useListArtisans();
  const { mutate: deleteProduct } = useDeleteProduct();
  const { mutateAsync: createProduct } = useCreateProduct();
  const { mutateAsync: updateProduct } = useUpdateProduct();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    queryClient.invalidateQueries({ queryKey: ['/api/products/featured'] });
  };

  const filtered = (products ?? []).filter((p: any) => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.description ?? '').toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'all' || p.category === catFilter;
    return matchSearch && matchCat;
  });

  function openCreate() {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setSheetOpen(true);
  }

  function openEdit(product: any) {
    setEditingProduct(product);
    setForm(productToForm(product));
    setSheetOpen(true);
  }

  function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    deleteProduct({ id }, {
      onSuccess: () => { invalidate(); toast({ title: 'Product deleted' }); },
      onError: () => toast({ title: 'Failed to delete', variant: 'destructive' }),
    });
  }

  const setField = (key: keyof ProductForm, value: any) => setForm(f => ({ ...f, [key]: value }));

  async function handleSave() {
    if (!form.name.trim() || !form.description.trim() || !form.price || !form.category) {
      toast({ title: 'Please fill required fields', description: 'Name, description, price and category are required.', variant: 'destructive' });
      return;
    }
    const price = parseFloat(form.price);
    if (isNaN(price) || price < 0) {
      toast({ title: 'Invalid price', variant: 'destructive' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        category: form.category,
        stock: parseInt(form.stock) || 0,
        images: form.images,
        featured: form.featured,
        artisanId: form.artisanId ? parseInt(form.artisanId) : null,
        discountPercent: form.discountPercent ? parseFloat(form.discountPercent) : null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };

      if (editingProduct) {
        await updateProduct({ id: editingProduct.id, data: payload as any });
        toast({ title: 'Product updated' });
      } else {
        await createProduct({ data: payload as any });
        toast({ title: 'Product created' });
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
          <h1 className="text-2xl font-serif font-bold">Products</h1>
          <p className="text-muted-foreground text-sm">{filtered.length} of {(products ?? []).length} products</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> Add Product</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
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
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Product</th>
                  <th className="text-left p-4 font-medium">Category</th>
                  <th className="text-left p-4 font-medium">Price</th>
                  <th className="text-left p-4 font-medium">Stock</th>
                  <th className="text-left p-4 font-medium">Featured</th>
                  <th className="text-right p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No products found</td></tr>
                ) : filtered.map((product: any) => (
                  <tr key={product.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex gap-3 items-center">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          {product.images?.[0] && <img src={product.images[0]} alt="" className="object-cover w-full h-full" />}
                        </div>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          {product.artisanName && <p className="text-xs text-muted-foreground">by {product.artisanName}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="p-4"><Badge variant="secondary">{product.category}</Badge></td>
                    <td className="p-4">
                      <span className="font-semibold">${product.price?.toFixed(2)}</span>
                      {product.discountPercent && <span className="ml-1 text-xs text-green-600">-{product.discountPercent}%</span>}
                    </td>
                    <td className="p-4">
                      <span className={product.stock < 5 ? 'text-destructive font-semibold' : ''}>{product.stock}</span>
                    </td>
                    <td className="p-4">
                      {product.featured ? <Badge className="bg-green-100 text-green-800 border-green-200">Yes</Badge> : <Badge variant="outline">No</Badge>}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(product)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(product.id, product.name)}>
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

      {/* Create / Edit Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editingProduct ? 'Edit Product' : 'Create Product'}</SheetTitle>
          </SheetHeader>

          <div className="space-y-5 py-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label>Name <span className="text-destructive">*</span></Label>
                <Input placeholder="Product name" value={form.name} onChange={e => setField('name', e.target.value)} />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label>Description <span className="text-destructive">*</span></Label>
                <Textarea
                  placeholder="Describe the product..."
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
                <Label>Artisan</Label>
                <Select value={form.artisanId || 'none'} onValueChange={v => setField('artisanId', v === 'none' ? '' : v)}>
                  <SelectTrigger><SelectValue placeholder="Select artisan (optional)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {(artisans ?? []).map((a: any) => (
                      <SelectItem key={a.id} value={a.id.toString()}>{a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Price (USD) <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.price}
                  onChange={e => setField('price', e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Stock</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.stock}
                  onChange={e => setField('stock', e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Discount %</Label>
                <Input
                  type="number"
                  min="0"
                  max="99"
                  placeholder="e.g. 15"
                  value={form.discountPercent}
                  onChange={e => setField('discountPercent', e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Tags (comma-separated)</Label>
                <Input
                  placeholder="handmade, eco-friendly, gift..."
                  value={form.tags}
                  onChange={e => setField('tags', e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={form.featured}
                  onCheckedChange={v => setField('featured', v)}
                  id="featured-switch"
                />
                <Label htmlFor="featured-switch" className="cursor-pointer">Featured product</Label>
              </div>
            </div>

            <ImageManager
              images={form.images}
              onChange={imgs => setField('images', imgs)}
              multiple
              label="Product Images"
            />
          </div>

          <SheetFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
