'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function GroupsetForm() {
  const router = useRouter();
  const [reference, setReference] = useState('');
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/groupsets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference,
        name,
        size: size || undefined,
        imageUrl: imageUrl || undefined,
      }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setReference('');
    setName('');
    setSize('');
    setImageUrl('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="reference">Reference</Label>
        <Input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="size">Size</Label>
        <Input id="size" value={size} onChange={(e) => setSize(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL</Label>
        <Input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
      </div>
      <Button type="submit">Create groupset</Button>
    </form>
  );
}
