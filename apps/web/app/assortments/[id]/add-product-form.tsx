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

type ProductOption = { productId: string; label: string };

type AddProductFormProps = {
  assortmentId: string;
  products: ProductOption[];
};

export function AddProductForm({ assortmentId, products }: AddProductFormProps) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.productId ?? '');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch(`/api/assortments/${assortmentId}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  if (products.length === 0) {
    return <p className="text-muted-foreground text-sm">Every product is already in this assortment.</p>;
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
      <Button type="submit">Add product</Button>
    </form>
  );
}
