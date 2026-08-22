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

type PriceBookOption = { id: string; name: string };
type ProductOption = { productId: string; label: string };

type PriceBookEntryFormProps = {
  priceBooks: PriceBookOption[];
  products: ProductOption[];
};

export function PriceBookEntryForm({ priceBooks, products }: PriceBookEntryFormProps) {
  const router = useRouter();
  const [priceBookId, setPriceBookId] = useState(priceBooks[0]?.id ?? '');
  const [productId, setProductId] = useState(products[0]?.productId ?? '');
  const [unitPrice, setUnitPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/price-book-entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        priceBookId,
        productId,
        unitPriceCents: Math.round(Number(unitPrice) * 100),
      }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setUnitPrice('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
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
        <Label htmlFor="unitPrice">Unit price</Label>
        <Input id="unitPrice" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
      </div>
      <Button type="submit">Create price book entry</Button>
    </form>
  );
}
