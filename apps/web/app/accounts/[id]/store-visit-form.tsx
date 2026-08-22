'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type StoreVisitFormProps = {
  accountId: string;
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function StoreVisitForm({ accountId }: StoreVisitFormProps) {
  const router = useRouter();
  const [visitedAt, setVisitedAt] = useState(today());
  const [planogramCompliant, setPlanogramCompliant] = useState(true);
  const [displaysStocked, setDisplaysStocked] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/store-visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountId,
        visitedAt,
        planogramCompliant,
        displaysStocked,
        notes: notes || undefined,
      }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setNotes('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="visitedAt">Visit date</Label>
        <Input
          id="visitedAt"
          type="date"
          value={visitedAt}
          onChange={(e) => setVisitedAt(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="planogramCompliant"
          checked={planogramCompliant}
          onCheckedChange={(checked) => setPlanogramCompliant(checked === true)}
        />
        <Label htmlFor="planogramCompliant">Planogram compliant</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="displaysStocked"
          checked={displaysStocked}
          onCheckedChange={(checked) => setDisplaysStocked(checked === true)}
        />
        <Label htmlFor="displaysStocked">Displays stocked</Label>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <Button type="submit">Log visit</Button>
    </form>
  );
}
