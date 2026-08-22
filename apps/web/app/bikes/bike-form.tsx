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
import { cn } from '@/lib/utils';

type Option = { id: string; name: string };

type BikeFormProps = {
  frames: Option[];
  wheelsets: Option[];
  groupsets: Option[];
};

function selectedValues(event: React.ChangeEvent<HTMLSelectElement>) {
  return Array.from(event.target.selectedOptions).map((option) => option.value);
}

const multiSelectClassName = cn(
  'border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full rounded-none border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]',
);

export function BikeForm({ frames, wheelsets, groupsets }: BikeFormProps) {
  const router = useRouter();
  const [sku, setSku] = useState('');
  const [frameId, setFrameId] = useState(frames[0]?.id ?? '');
  const [wheelsetId, setWheelsetId] = useState(wheelsets[0]?.id ?? '');
  const [groupsetId, setGroupsetId] = useState(groupsets[0]?.id ?? '');
  const [compatibleWheelsetIds, setCompatibleWheelsetIds] = useState<string[]>([]);
  const [compatibleGroupsetIds, setCompatibleGroupsetIds] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/bikes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sku,
        frameId,
        wheelsetId,
        groupsetId,
        compatibleWheelsetIds,
        compatibleGroupsetIds,
        imageUrl: imageUrl || undefined,
      }),
    });
    const result = await response.json();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSku('');
    setCompatibleWheelsetIds([]);
    setCompatibleGroupsetIds([]);
    setImageUrl('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="sku">SKU</Label>
        <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL</Label>
        <Input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="frameId">Frame</Label>
        <Select value={frameId} onValueChange={setFrameId}>
          <SelectTrigger id="frameId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {frames.map((frame) => (
              <SelectItem key={frame.id} value={frame.id}>
                {frame.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="wheelsetId">Wheelset (assembled)</Label>
        <Select value={wheelsetId} onValueChange={setWheelsetId}>
          <SelectTrigger id="wheelsetId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {wheelsets.map((wheelset) => (
              <SelectItem key={wheelset.id} value={wheelset.id}>
                {wheelset.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="groupsetId">Groupset (assembled)</Label>
        <Select value={groupsetId} onValueChange={setGroupsetId}>
          <SelectTrigger id="groupsetId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {groupsets.map((groupset) => (
              <SelectItem key={groupset.id} value={groupset.id}>
                {groupset.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="compatibleWheelsetIds">Compatible wheelsets</Label>
        <select
          id="compatibleWheelsetIds"
          multiple
          value={compatibleWheelsetIds}
          onChange={(e) => setCompatibleWheelsetIds(selectedValues(e))}
          className={multiSelectClassName}
        >
          {wheelsets.map((wheelset) => (
            <option key={wheelset.id} value={wheelset.id}>
              {wheelset.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="compatibleGroupsetIds">Compatible groupsets</Label>
        <select
          id="compatibleGroupsetIds"
          multiple
          value={compatibleGroupsetIds}
          onChange={(e) => setCompatibleGroupsetIds(selectedValues(e))}
          className={multiSelectClassName}
        >
          {groupsets.map((groupset) => (
            <option key={groupset.id} value={groupset.id}>
              {groupset.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit">Create bike</Button>
    </form>
  );
}
