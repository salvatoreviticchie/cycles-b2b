'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ActivateWarrantyForm({ assetId }: { assetId: string }) {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  async function activate() {
    setError(null);
    const response = await fetch(`/api/bike-assets/${assetId}/activate-warranty`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerName: ownerName || undefined }),
    });
    const result = await response.json();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  if (!open) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        Activate warranty
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <Input
        placeholder="Owner name (optional)"
        value={ownerName}
        onChange={(e) => setOwnerName(e.target.value)}
        className="h-9 w-40"
      />
      <Button type="button" size="sm" onClick={activate}>
        Confirm
      </Button>
    </div>
  );
}
