import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink, Loader2, Save } from 'lucide-react';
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

interface ParticipantEditorProps {
  initial: Combatant;
  onSave: (participant: Combatant) => void;
  onSaveCharacter?: (participant: Combatant) => Promise<Combatant>;
  saving?: boolean;
  isOnBoard?: boolean;
  onClose: () => void;
}

export function ParticipantEditor({ initial, onSave, onSaveCharacter, saving = false, isOnBoard = false, onClose }: ParticipantEditorProps) {
  const [draft, setDraft] = useState(initial);
  const [saveError, setSaveError] = useState('');
  const set = (patch: Partial<Combatant>) => setDraft(d => ({ ...d, ...patch }));
  const saveToCharacters = async () => {
    if (!onSaveCharacter || draft.sourceId || saving) return;
    setSaveError('');
    try {
      const saved = await onSaveCharacter({ ...draft, name: draft.name.trim() });
      setDraft(saved);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save this character. Your opponent is still here.');
    }
  };
  return <Dialog open onOpenChange={o => { if (!o && !saving) onClose(); }}><DialogContent size="sm"><DialogHeader><DialogTitle>{isOnBoard ? 'Edit participant' : 'Add opponent'}</DialogTitle><DialogDescription>{draft.generatedData ? 'Battle-only unless you explicitly choose Save to Characters.' : 'Battle only — no character sheet will be changed.'}</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (draft.name.trim() && !saving) onSave({ ...draft, name: draft.name.trim() }); }}>
      <fieldset disabled={saving} className="space-y-4 min-w-0">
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
        {onSaveCharacter && <div className="border-t border-border pt-4 space-y-2">
          {draft.sourceId ? <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm text-info flex items-center gap-2"><Check />Saved to Characters</p><Button asChild variant="link" size="sm" offlineDisabled={false}><Link to={`/characters/${draft.sourceId}`}>Open character<ExternalLink /></Link></Button></div> : <Button type="button" variant="secondary" className="w-full" offlineDisabled disabled={!draft.name.trim() || saving} onClick={saveToCharacters}>{saving ? <Loader2 className="animate-spin" /> : <Save />}{saving ? 'Saving character…' : 'Save to Characters'}</Button>}
        </div>}
        <Button type="submit" offlineDisabled={false} className="w-full" disabled={!draft.name.trim() || saving}>{isOnBoard ? 'Apply changes' : 'Add to battle'}</Button>
      </fieldset>
      {saveError && <p role="alert" className="text-sm text-destructive">{saveError}</p>}
    </form></DialogContent></Dialog>;
}
