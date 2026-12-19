import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { bounded, resizeBoxes, type Combatant, type Creature, type Side } from '@/lib/battle/model';
export function BattleSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <div className="space-y-1"><Label>{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger><SelectContent>{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select></div>;
}
export function ParticipantEditor({ initial, onSave, onClose }: { initial: Combatant; onSave: (p: Combatant) => void; onClose: () => void }) {
  const [draft, setDraft] = useState(initial);
  const set = (patch: Partial<Combatant>) => setDraft(d => ({ ...d, ...patch }));
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent size="sm"><DialogHeader><DialogTitle>{initial.name ? 'Edit participant' : 'Add opponent'}</DialogTitle><DialogDescription>Battle only — no character sheet will be changed.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (draft.name.trim()) onSave({ ...draft, name: draft.name.trim() }); }}>
      <div className="space-y-1"><Label htmlFor="battle-participant-name">Name</Label><Input id="battle-participant-name" required maxLength={200} value={draft.name} onChange={e => set({ name: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3"><BattleSelect label="Side" value={draft.side} options={['Players','Adversaries','Neutral']} onChange={side => set({ side: side as Side })} /><BattleSelect label="Creature type" value={draft.creature} options={['Human','Kindred','Ghoul','Other']} onChange={value => set({ creature: value as Creature, hunger: value === 'Kindred' ? draft.hunger ?? 1 : null })} /></div>
      <div className="space-y-1"><Label htmlFor="battle-clan">Clan / creature</Label><Input id="battle-clan" value={draft.clan} maxLength={100} onChange={e => set({ clan: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label htmlFor="battle-pool">Primary dice pool</Label><Input id="battle-pool" type="number" min={0} max={30} value={draft.pool} onChange={e => set({ pool: bounded(e.target.value, 4) })} /></div>
        <div><Label htmlFor="battle-init">Initiative</Label><Input id="battle-init" type="number" value={draft.initiative} onChange={e => set({ initiative: bounded(e.target.value, 0, -999, 999) })} /></div>
        <div><Label htmlFor="battle-health">Health maximum</Label><Input id="battle-health" type="number" min={1} max={30} value={draft.health.length} onChange={e => set({ health: resizeBoxes(draft.health, e.target.value) })} /></div>
        <div><Label htmlFor="battle-willpower">Willpower maximum</Label><Input id="battle-willpower" type="number" min={1} max={30} value={draft.willpower.length} onChange={e => set({ willpower: resizeBoxes(draft.willpower, e.target.value) })} /></div>
        {draft.hunger !== null && <div><Label htmlFor="battle-hunger">Hunger</Label><Input id="battle-hunger" type="number" min={0} max={5} value={draft.hunger} onChange={e => set({ hunger: bounded(e.target.value, 1, 0, 5) })} /></div>}
      </div>
      <div className="space-y-1"><Label htmlFor="battle-notes">Abilities / notes</Label><Textarea id="battle-notes" maxLength={1000} value={draft.notes} onChange={e => set({ notes: e.target.value })} /></div>
      <Button type="submit" offlineDisabled={false} className="w-full" disabled={!draft.name.trim()}>{initial.name ? 'Apply changes' : 'Add to battle'}</Button>
    </form></DialogContent></Dialog>;
}
