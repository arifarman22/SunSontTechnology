import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload, X, RotateCcw } from 'lucide-react';
import { productCategories, companyLinks, productImageKey, companyImageKey } from '@/data/megaMenuData';
import { useMegaMenuImages, saveMegaMenuImage, resetMegaMenuImage } from '@/hooks/useMegaMenuImages';

interface MenuItem {
  key: string;
  name: string;
  defaultImage: string;
}

interface MenuSection {
  id: string;
  label: string;
  items: MenuItem[];
}

const sections: MenuSection[] = [
  ...productCategories.map((cat) => ({
    id: `product-${cat.id}`,
    label: `Products · ${cat.name}`,
    items: cat.products.map((p) => ({ key: productImageKey(p.id), name: p.name, defaultImage: p.image })),
  })),
  {
    id: 'company',
    label: 'Company',
    items: companyLinks.map((c) => ({ key: companyImageKey(c.id), name: c.name, defaultImage: c.image })),
  },
];

// Resize and compress an uploaded image to a JPEG data URL (mega menu cards are small).
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const MAX = 800;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        const ratio = Math.min(MAX / width, MAX / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
      let quality = 0.7;
      let result = canvas.toDataURL('image/jpeg', quality);
      while (result.length > 300 * 1024 && quality > 0.2) {
        quality -= 0.1;
        result = canvas.toDataURL('image/jpeg', quality);
      }
      URL.revokeObjectURL(img.src);
      if (result.length > 1024 * 1024) reject(new Error('Image is too large even after compression.'));
      else resolve(result);
    };
    img.onerror = () => reject(new Error('Could not read image file.'));
    img.src = URL.createObjectURL(file);
  });
}

export default function MegaMenuManager() {
  const overrides = useMegaMenuImages();
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [draft, setDraft] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setDraft(overrides[item.key] || item.defaultImage);
    setUrlInput('');
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setDraft(await compressImage(file));
    } catch (err: any) {
      alert(err.message);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = async () => {
    if (!editing || !draft) return;
    setSaving(true);
    try {
      await saveMegaMenuImage(editing.key, draft);
      setEditing(null);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (item: MenuItem) => {
    if (!confirm(`Reset "${item.name}" to its default image?`)) return;
    try {
      await resetMegaMenuImage(item.key);
      if (editing?.key === item.key) setEditing(null);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mega Menu Images</h2>
        <p className="text-sm text-gray-500 mt-1">
          Change the images shown in the navbar's Products and Company dropdowns.
          Solutions dropdown images come from the Solutions section.
        </p>
      </div>

      {sections.map((section) => (
        <div key={section.id}>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">{section.label}</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {section.items.map((item) => {
              const custom = overrides[item.key];
              return (
                <Card key={item.key} className="overflow-hidden">
                  <div className="relative h-32 bg-gray-100">
                    <img src={custom || item.defaultImage} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                    {custom && (
                      <span className="absolute top-2 left-2 text-xs bg-[#049fd9] text-white px-2 py-0.5 rounded">Custom</span>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <p className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[2.5rem]">{item.name}</p>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" className="flex-1" onClick={() => openEdit(item)}>Change</Button>
                      {custom && (
                        <Button size="sm" variant="outline" onClick={() => handleReset(item)} title="Reset to default">
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Change image · {editing?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {draft ? (
              <div className="relative">
                <img src={draft} alt="Preview" className="w-full h-48 object-cover rounded border" />
                <button
                  type="button"
                  onClick={() => setDraft('')}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-[#049fd9] transition-colors">
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-500">Click to upload image</span>
                <span className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP</span>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              </label>
            )}

            <div>
              <label className="text-sm font-medium mb-1 block">Or paste an image URL</label>
              <div className="flex gap-2">
                <Input placeholder="https://..." value={urlInput} onChange={(e) => setUrlInput(e.target.value)} />
                <Button type="button" variant="outline" disabled={!urlInput.trim()} onClick={() => setDraft(urlInput.trim())}>
                  Use
                </Button>
              </div>
            </div>

            <Button className="w-full" disabled={!draft || saving} onClick={handleSave}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
