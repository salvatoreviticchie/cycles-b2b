'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type AccountOption = { id: string; name: string };

type AddAccountFormProps = {
  assortmentId: string;
  accounts: AccountOption[];
};

export function AddAccountForm({ assortmentId, accounts }: AddAccountFormProps) {
  const router = useRouter();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch(`/api/assortments/${assortmentId}/accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  if (accounts.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Every account already has this assortment active.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="accountId">Account</Label>
        <Select value={accountId} onValueChange={setAccountId}>
          <SelectTrigger id="accountId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {accounts.map((account) => (
              <SelectItem key={account.id} value={account.id}>
                {account.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit">Activate</Button>
    </form>
  );
}
