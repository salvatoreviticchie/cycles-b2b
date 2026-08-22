'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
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

type AccountOption = { id: string; name: string };
type ProductOption = { productId: string; label: string };

type OrderFormProps = {
  accounts: AccountOption[];
  products: ProductOption[];
};

type LineRow = {
  rowId: string;
  productId: string;
  quantity: string;
};

function newRow(defaultProductId: string): LineRow {
  return { rowId: crypto.randomUUID(), productId: defaultProductId, quantity: '' };
}

export function OrderForm({ accounts, products }: OrderFormProps) {
  const router = useRouter();
  const formId = useId();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [orderDate, setOrderDate] = useState('');
  const [rows, setRows] = useState<LineRow[]>(() => [
    { rowId: 'row-initial', productId: products[0]?.productId ?? '', quantity: '' },
  ]);
  const [error, setError] = useState<string | null>(null);

  function updateRow(rowId: string, patch: Partial<LineRow>) {
    setRows((current) => current.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function addRow() {
    setRows((current) => [...current, newRow(products[0]?.productId ?? '')]);
  }

  function removeRow(rowId: string) {
    setRows((current) => (current.length > 1 ? current.filter((row) => row.rowId !== rowId) : current));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const lines = [];
    for (const row of rows) {
      if (!row.productId || !row.quantity) {
        setError('Every line needs an item and a quantity');
        return;
      }
      lines.push({ productId: row.productId, quantity: row.quantity });
    }

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId, orderDate, lines }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setOrderDate('');
    setRows([newRow(products[0]?.productId ?? '')]);
    router.refresh();
  }

  if (products.length === 0) {
    return <p className="text-muted-foreground text-sm">Nothing available to sell right now.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor={`${formId}-accountId`}>Account</Label>
        <Select value={accountId} onValueChange={setAccountId}>
          <SelectTrigger id={`${formId}-accountId`} className="w-full">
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
        <Label htmlFor={`${formId}-orderDate`}>Order date</Label>
        <Input
          id={`${formId}-orderDate`}
          type="date"
          value={orderDate}
          onChange={(e) => setOrderDate(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={row.rowId} className="space-y-2 border-l-2 pl-4">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${formId}-product-${row.rowId}`}>Line {index + 1}</Label>
              {rows.length > 1 ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => removeRow(row.rowId)}>
                  Remove
                </Button>
              ) : null}
            </div>
            <Select
              value={row.productId}
              onValueChange={(value) => updateRow(row.rowId, { productId: value })}
            >
              <SelectTrigger id={`${formId}-product-${row.rowId}`} className="w-full">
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
            <div className="space-y-2">
              <Label htmlFor={`${formId}-quantity-${row.rowId}`}>Quantity</Label>
              <Input
                id={`${formId}-quantity-${row.rowId}`}
                value={row.quantity}
                onChange={(e) => updateRow(row.rowId, { quantity: e.target.value })}
              />
            </div>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" onClick={addRow}>
        Add another line
      </Button>

      <div>
        <Button type="submit">Create order</Button>
      </div>
    </form>
  );
}
