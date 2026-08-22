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

type PromotionFormProps = {
  products: ProductOption[];
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function PromotionForm({ products }: PromotionFormProps) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.productId ?? '');
  const [discountPct, setDiscountPct] = useState('');
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/promotions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, discountPct, startDate, endDate }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setDiscountPct('');
    setEndDate('');
    router.refresh();
  }

  if (products.length === 0) {
    return <p className="text-muted-foreground text-sm">No products to promote yet.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="promotionProductId">Product</Label>
        <Select value={productId} onValueChange={setProductId}>
          <SelectTrigger id="promotionProductId" className="w-full">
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
        <Label htmlFor="discountPct">Discount %</Label>
        <Input
          id="discountPct"
          value={discountPct}
          onChange={(e) => setDiscountPct(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="promotionStartDate">Start date</Label>
        <Input
          id="promotionStartDate"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="promotionEndDate">End date</Label>
        <Input
          id="promotionEndDate"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>
      <Button type="submit">Create promotion</Button>
    </form>
  );
}
