'use client';

import { useRouter } from 'next/navigation';
import { useId, useMemo, useState } from 'react';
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

type BoutiqueOption = { id: string; name: string };
type CustomerOption = { id: string; name: string };
type StockItem = {
  bikeAssetId: string;
  serialNumber: string;
  sku: string;
  accountId: string;
};

type SaleFormProps = {
  boutiques: BoutiqueOption[];
  customers: CustomerOption[];
  stock: StockItem[];
};

const PAYMENT_METHODS = [
  { value: 'CARD', label: 'Card' },
  { value: 'CASH', label: 'Cash' },
  { value: 'WIRE_TRANSFER', label: 'Wire transfer' },
] as const;

type PaymentRow = {
  rowId: string;
  method: (typeof PAYMENT_METHODS)[number]['value'];
  amount: string;
};

function newPaymentRow(): PaymentRow {
  return { rowId: crypto.randomUUID(), method: 'CARD', amount: '' };
}

export function SaleForm({ boutiques, customers, stock }: SaleFormProps) {
  const router = useRouter();
  const formId = useId();
  const [accountId, setAccountId] = useState(boutiques[0]?.id ?? '');
  const availableStock = useMemo(
    () => stock.filter((item) => item.accountId === accountId),
    [stock, accountId],
  );
  const [bikeAssetId, setBikeAssetId] = useState(availableStock[0]?.bikeAssetId ?? '');
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [unitPrice, setUnitPrice] = useState('');
  const [payments, setPayments] = useState<PaymentRow[]>(() => [newPaymentRow()]);
  const [error, setError] = useState<string | null>(null);

  const paymentsTotal = payments.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

  function handleAccountChange(value: string) {
    setAccountId(value);
    const nextStock = stock.filter((item) => item.accountId === value);
    setBikeAssetId(nextStock[0]?.bikeAssetId ?? '');
  }

  function updatePaymentRow(rowId: string, patch: Partial<PaymentRow>) {
    setPayments((current) => current.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function addPaymentRow() {
    setPayments((current) => [...current, newPaymentRow()]);
  }

  function removePaymentRow(rowId: string) {
    setPayments((current) => (current.length > 1 ? current.filter((row) => row.rowId !== rowId) : current));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!bikeAssetId) {
      setError('No stock available at this boutique');
      return;
    }

    const paymentPayload = [];
    for (const row of payments) {
      if (!row.amount) {
        setError('Every payment line needs an amount');
        return;
      }
      paymentPayload.push({ method: row.method, amountCents: Math.round(Number(row.amount) * 100) });
    }

    const response = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountId,
        customerId,
        bikeAssetId,
        unitPriceCents: Math.round(Number(unitPrice) * 100),
        payments: paymentPayload,
      }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setUnitPrice('');
    setPayments([newPaymentRow()]);
    router.refresh();
  }

  if (boutiques.length === 0) {
    return <p className="text-muted-foreground text-sm">No internal boutiques set up yet.</p>;
  }
  if (customers.length === 0) {
    return <p className="text-muted-foreground text-sm">No customers yet — add one first.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="accountId">Boutique</Label>
        <Select value={accountId} onValueChange={handleAccountChange}>
          <SelectTrigger id="accountId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {boutiques.map((boutique) => (
              <SelectItem key={boutique.id} value={boutique.id}>
                {boutique.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="customerId">Customer</Label>
        <Select value={customerId} onValueChange={setCustomerId}>
          <SelectTrigger id="customerId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {customers.map((customer) => (
              <SelectItem key={customer.id} value={customer.id}>
                {customer.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="bikeAssetId">Bike (in stock at this boutique)</Label>
        {availableStock.length === 0 ? (
          <p className="text-muted-foreground text-sm">Nothing in stock at this boutique.</p>
        ) : (
          <Select value={bikeAssetId} onValueChange={setBikeAssetId}>
            <SelectTrigger id="bikeAssetId" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableStock.map((item) => (
                <SelectItem key={item.bikeAssetId} value={item.bikeAssetId}>
                  {item.sku} — Serial {item.serialNumber}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="unitPrice">Sale price</Label>
        <Input id="unitPrice" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
      </div>

      <div className="space-y-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium">Payment</span>
          <span className="text-muted-foreground text-sm tabular-nums">
            {paymentsTotal.toFixed(2)} / {unitPrice ? Number(unitPrice).toFixed(2) : '0.00'}
          </span>
        </div>
        {payments.map((row, index) => (
          <div key={row.rowId} className="space-y-2 border-l-2 pl-4">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${formId}-method-${row.rowId}`}>Tender {index + 1}</Label>
              {payments.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removePaymentRow(row.rowId)}
                >
                  Remove
                </Button>
              ) : null}
            </div>
            <Select
              value={row.method}
              onValueChange={(value: PaymentRow['method']) =>
                updatePaymentRow(row.rowId, { method: value })
              }
            >
              <SelectTrigger id={`${formId}-method-${row.rowId}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((method) => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              id={`${formId}-amount-${row.rowId}`}
              placeholder="Amount"
              value={row.amount}
              onChange={(e) => updatePaymentRow(row.rowId, { amount: e.target.value })}
            />
          </div>
        ))}
        <Button type="button" variant="outline" onClick={addPaymentRow}>
          Split payment
        </Button>
      </div>

      <div>
        <Button type="submit">Complete sale</Button>
      </div>
    </form>
  );
}
