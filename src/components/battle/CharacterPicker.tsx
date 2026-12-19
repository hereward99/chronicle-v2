import { useState } from 'react';
import type { Character } from '@/hooks/useCharacters';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { BattleSelect } from './ParticipantEditor';
import { characterSnapshot, type Combatant, type Side } from '@/lib/battle/model';
export function CharacterPicker({ characters, onAdd, onClose }: { characters: Character[]; onAdd: (p: Combatant[]) => void; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Record<string, Side>>({});
  const visible = characters.filter(c => `${c.name} ${c.clan}`.toLowerCase().includes(search.toLowerCase()));
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent size="md"><DialogHeader><DialogTitle>Add existing characters</DialogTitle><DialogDescription>Select PCs or NPCs and choose their side. Their character sheets stay unchanged.</DialogDescription></DialogHeader>
    <Input aria-label="Search characters" placeholder="Search names or clans…" value={search} onChange={e => setSearch(e.target.value)} />
    <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">{visible.map(c => <div key={c.id} className="flex flex-wrap items-center gap-3 border-b border-border pb-3"><label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"><Checkbox checked={!!selected[c.id]} onCheckedChange={checked => setSelected(prev => { const next = { ...prev }; if (checked) next[c.id] = c.type === 'PC' ? 'Players' : 'Adversaries'; else delete next[c.id]; return next; })} aria-label={`Select ${c.name}`} /><span className="break-normal min-w-0">{c.name}<span className="block text-xs text-muted-foreground">{c.type} · {c.clan}</span></span></label>{selected[c.id] && <div className="w-36"><BattleSelect label={`Side for ${c.name}`} value={selected[c.id]} options={['Players','Adversaries','Neutral']} onChange={side => setSelected(prev => ({ ...prev, [c.id]: side as Side }))} /></div>}</div>)}{!visible.length && <p className="text-muted-foreground">No characters available to add.</p>}</div>
    <Button disabled={!Object.keys(selected).length} onClick={() => onAdd(characters.filter(c => selected[c.id]).map(c => ({ ...characterSnapshot(c), side: selected[c.id] })))}>Add selected ({Object.keys(selected).length})</Button>
  </DialogContent></Dialog>;
}
