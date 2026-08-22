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

type BikeOption = { id: string; sku: string };

export function BikeAssetForm({ bikes }: { bikes: BikeOption[] }) {
  const router = useRouter();
  const [bikeId, setBikeId] = useState(bikes[0]?.id ?? '');
  const [serialNumber, setSerialNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/bike-assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bikeId, serialNumber }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSerialNumber('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="bikeId">Bike (SKU)</Label>
        <Select value={bikeId} onValueChange={setBikeId}>
          <SelectTrigger id="bikeId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {bikes.map((bike) => (
              <SelectItem key={bike.id} value={bike.id}>
                {bike.sku}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="serialNumber">Serial number</Label>
        <Input
          id="serialNumber"
          value={serialNumber}
          onChange={(e) => setSerialNumber(e.target.value)}
        />
      </div>
      <Button type="submit">Register serial</Button>
    </form>
  );
}
