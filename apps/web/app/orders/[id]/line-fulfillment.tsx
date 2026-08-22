'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type ShipmentStatus = 'ALLOCATED' | 'SHIPPED' | 'INVOICED';

type ShipmentRecord = {
  id: string;
  quantity: number;
  status: ShipmentStatus;
  assets: { serialNumber: string }[];
};

function StatusBadge({ status }: { status: ShipmentStatus }) {
  if (status === 'INVOICED') {
    return (
      <Badge variant="outline" className={cn('text-emerald-700 dark:text-emerald-400')}>
        Invoiced
      </Badge>
    );
  }
  if (status === 'SHIPPED') return <Badge variant="secondary">Shipped</Badge>;
  return <Badge variant="outline">Allocated</Badge>;
}

function suggestedQuantity(remaining: number) {
  return remaining === 1 ? 1 : Math.ceil(remaining / 2);
}

export function LineFulfillment({
  orderLineId,
  quantity,
  shipments,
}: {
  orderLineId: string;
  quantity: number;
  shipments: ShipmentRecord[];
}) {
  const router = useRouter();
  const allocated = shipments.reduce((sum, shipment) => sum + shipment.quantity, 0);
  const remaining = quantity - allocated;

  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [nextQuantity, setNextQuantity] = useState(() => String(suggestedQuantity(remaining)));

  async function simulateNext() {
    setPending(true);
    setError(null);
    const response = await fetch('/api/shipments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderLineId, quantity: nextQuantity }),
    });
    const result = await response.json();
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setNextQuantity(String(suggestedQuantity(remaining - Number(nextQuantity))));
    router.refresh();
  }

  async function advance(shipmentId: string) {
    setPending(true);
    setError(null);
    const response = await fetch(`/api/shipments/${shipmentId}/advance`, { method: 'POST' });
    const result = await response.json();
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-2">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <p className="text-muted-foreground text-sm">
        Allocated to shipments: {allocated} / {quantity}
      </p>
      {shipments.map((shipment) => (
        <div key={shipment.id} className="flex items-center gap-3 text-sm">
          <StatusBadge status={shipment.status} />
          <span>
            {shipment.quantity} unit(s)
            {shipment.assets.length > 0
              ? ` — Serial ${shipment.assets.map((asset) => asset.serialNumber).join(', ')}`
              : ''}
          </span>
          {shipment.status !== 'INVOICED' ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => advance(shipment.id)}
            >
              Advance status
            </Button>
          ) : null}
        </div>
      ))}
      {remaining > 0 ? (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={1}
            max={remaining}
            value={nextQuantity}
            onChange={(e) => setNextQuantity(e.target.value)}
            className="h-9 w-20"
          />
          <span className="text-muted-foreground text-sm">of {remaining} remaining</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={simulateNext}
          >
            Simulate next OMS shipment
          </Button>
        </div>
      ) : null}
    </div>
  );
}
