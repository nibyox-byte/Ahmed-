import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, Link, ImagePlus, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
  multiple?: boolean;
  label?: string;
  className?: string;
}

export function ImageManager({ images, onChange, multiple = true, label = 'Images', className = '' }: ImageManagerProps) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    if (!url.startsWith('http') && !url.startsWith('/')) {
      toast({ title: 'Invalid URL', description: 'Please enter a valid image URL', variant: 'destructive' });
      return;
    }
    if (!multiple) {
      onChange([url]);
    } else {
      if (!images.includes(url)) onChange([...images, url]);
    }
    setUrlInput('');
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const filesToUpload = multiple ? files : [files[0]];
    setUploading(true);

    try {
      const token = localStorage.getItem('gg_token');
      const uploadedUrls: string[] = [];

      for (const file of filesToUpload) {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: form,
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: 'Upload failed' }));
          throw new Error(err.error ?? 'Upload failed');
        }
        const data = await res.json();
        uploadedUrls.push(data.url);
      }

      if (!multiple) {
        onChange(uploadedUrls);
      } else {
        onChange([...images, ...uploadedUrls]);
      }
      toast({ title: `${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''} uploaded` });
    } catch (err: any) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <Label>{label}</Label>

      {/* Current images grid */}
      {images.length > 0 && (
        <div className={`grid gap-2 ${multiple ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-2'}`}>
          {images.map((src, i) => (
            <div key={i} className="relative group rounded-lg overflow-hidden bg-muted aspect-square">
              <img
                src={src}
                alt={`Image ${i + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjZTVlN2ViIi8+PHRleHQgeD0iMTIiIHk9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjgiIGZpbGw9IiM5Y2EzYWYiPkVycm9yPC90ZXh0Pjwvc3ZnPg==';
                }}
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
              {i === 0 && multiple && (
                <span className="absolute bottom-1 left-1 text-[10px] bg-black/60 text-white px-1 rounded">Main</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add by URL */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Paste image URL..."
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addUrl())}
            className="pl-8 text-sm"
          />
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addUrl}>
          <ImagePlus className="h-4 w-4 mr-1" />Add URL
        </Button>
      </div>

      {/* File upload */}
      <div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple={multiple}
          className="hidden"
          onChange={handleFileUpload}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full border-dashed"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Uploading...</>
          ) : (
            <><Upload className="h-4 w-4 mr-2" />Upload {multiple ? 'Images' : 'Image'} (JPG, PNG, WebP)</>
          )}
        </Button>
      </div>
    </div>
  );
}
