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

type ProductOption = { productId: string; label: string };

type ReplenishmentRuleFormProps = {
  accountId: string;
  products: ProductOption[];
};

export function ReplenishmentRuleForm({ accountId, products }: ReplenishmentRuleFormProps) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.productId ?? '');
  const [parLevel, setParLevel] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/replenishment-rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId, productId, parLevelUnits: parLevel }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setParLevel('');
    router.refresh();
  }

  if (products.length === 0) {
    return <p className="text-muted-foreground text-sm">No products to set a par level for yet.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="productId">Product</Label>
        <Select value={productId} onValueChange={setProductId}>
          <SelectTrigger id="productId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {products.map((product) => (
              <SelectItem key={product.productId} value={product.productId}>
                {product.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="parLevel">Par level (units)</Label>
        <Input id="parLevel" value={parLevel} onChange={(e) => setParLevel(e.target.value)} />
      </div>
      <Button type="submit">Set par level</Button>
    </form>
  );
}
