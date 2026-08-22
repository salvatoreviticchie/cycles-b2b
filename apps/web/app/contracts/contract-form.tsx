'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Option = { id: string; name: string };

type ContractFormProps = {
  accounts: Option[];
  priceBooks: Option[];
};

export function ContractForm({ accounts, priceBooks }: ContractFormProps) {
  const router = useRouter();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [priceBookId, setPriceBookId] = useState(priceBooks[0]?.id ?? '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minimumVolumeUnits, setMinimumVolumeUnits] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountId,
        priceBookId,
        startDate,
        endDate: endDate || undefined,
        minimumVolumeUnits: minimumVolumeUnits || undefined,
      }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setStartDate('');
    setEndDate('');
    setMinimumVolumeUnits('');
    router.refresh();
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
      <div className="space-y-2">
        <Label htmlFor="priceBookId">Price book</Label>
        <Select value={priceBookId} onValueChange={setPriceBookId}>
          <SelectTrigger id="priceBookId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {priceBooks.map((priceBook) => (
              <SelectItem key={priceBook.id} value={priceBook.id}>
                {priceBook.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="startDate">Start date</Label>
        <Input
          id="startDate"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="endDate">End date</Label>
        <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="minimumVolumeUnits">Minimum volume (units)</Label>
        <Input
          id="minimumVolumeUnits"
          value={minimumVolumeUnits}
          onChange={(e) => setMinimumVolumeUnits(e.target.value)}
        />
      </div>
      <Button type="submit">Create contract</Button>
    </form>
  );
}
