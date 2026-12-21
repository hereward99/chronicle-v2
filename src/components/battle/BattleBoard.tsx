import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, ArrowDownWideNarrow, Pencil, Plus, Sparkles, Swords, Trash2, FileText, Users, UserPlus, Check, ExternalLink, Loader2 } from 'lucide-react';
import type { Character } from '@/hooks/useCharacters';
import type { Session } from '@/hooks/useSessions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { accountTemplate, bounded, characterSnapshot, cycleBox, emptyOpponent, moveParticipant, sortInitiative, type Combatant, type Mark } from '@/lib/battle/model';
import { CharacterPicker } from './CharacterPicker';
import { ParticipantEditor } from './ParticipantEditor';
import { GenerateOpponent } from './GenerateOpponent';
import { SaveBattleAccount, type AccountRequest } from './SaveBattleAccount';

function Tracker({ label, marks, onChange }: { label: string; marks: Mark[]; onChange: (marks: Mark[]) => void }) {
  return <div className="space-y-1"><span className="text-xs font-label text-muted-foreground">{label}</span><div className="flex flex-wrap gap-1" role="group" aria-label={label}>{marks.map((m, i) => <Button key={i} variant="outline" className={cn('h-9 w-9 p-0 text-lg font-bold', m === 1 && 'border-primary bg-primary/20', m === 2 && 'border-destructive bg-destructive/20 text-destructive')} aria-label={`${label} box ${i + 1}: ${m === 0 ? 'empty' : m === 1 ? 'Superficial' : 'Aggravated'}`} onClick={() => onChange(cycleBox(marks, i))}>{m === 1 ? '/' : m === 2 ? '×' : <span aria-hidden="true" className="text-muted-foreground/30">·</span>}</Button>)}</div></div>;
}

export interface BattleBoardProps {
  characters: Character[];
  sessions: Session[];
  stories: { id: string; title: string }[];
  provider: string;
  generate: (prompt: string) => Promise<unknown>;
  saveCharacter: (participant: Combatant) => Promise<Character>;
  saveAccount: (request: AccountRequest) => Promise<string>;
}

export function BattleBoard({ characters, sessions, stories, provider, generate, saveCharacter, saveAccount }: BattleBoardProps) {
  const [name, setName] = useState('Battle');
  const [participants, setParticipants] = useState<Combatant[]>([]);
  const [picker, setPicker] = useState(false), [generating, setGenerating] = useState(false), [account, setAccount] = useState(false);
  const [editing, setEditing] = useState<Combatant | null>(null), [clear, setClear] = useState(false), [saved, setSaved] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [characterSaveError, setCharacterSaveError] = useState('');
  const saving = useRef(new Set<string>());
  const available = characters.filter(c => !participants.some(p => p.sourceId === c.id));
  const pcs = available.filter(c => c.type === 'PC');
  const update = (p: Combatant) => setParticipants(list => list.map(c => c.id === p.id ? p : c));
  const add = (items: Combatant[]) => { setParticipants(list => [...list, ...items.filter(p => !p.sourceId || !list.some(c => c.sourceId === p.sourceId))]); setPicker(false); };
  const saveGenerated = async (participant: Combatant): Promise<Combatant> => {
    if (participant.sourceId) return participant;
    if (saving.current.has(participant.id)) throw new Error('This opponent is already being saved.');
    saving.current.add(participant.id);
    setSavingId(participant.id);
    setCharacterSaveError('');
    try {
      const character = await saveCharacter(participant);
      setParticipants(list => list.map(item => item.id === participant.id ? { ...item, sourceId: character.id } : item));
      setEditing(current => current?.id === participant.id ? { ...current, sourceId: character.id } : current);
      return { ...participant, sourceId: character.id };
    } catch (error) {
      setCharacterSaveError(error instanceof Error ? error.message : 'Could not save this character. Your opponent is still on the board.');
      throw error;
    } finally {
      saving.current.delete(participant.id);
      setSavingId(current => current === participant.id ? null : current);
    }
  };
  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-3xl font-gothic text-gold flex items-center gap-3"><Swords className="h-7 w-7" />Battle Tracker</h1><p className="text-muted-foreground text-sm mt-2">Set the order. Mark the damage. Keep the story moving.</p></div><Badge variant="outline" className="text-warning border-warning/40">Temporary — board not saved</Badge></header>
    <section className="bg-surface-1 border border-border rounded-lg p-3 sm:p-4 space-y-3">
      <Input aria-label="Battle name" maxLength={200} value={name} onChange={e => setName(e.target.value)} className="text-lg font-label max-w-xl" />
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setPicker(true)}><Users />Add existing characters</Button><Button variant="outline" disabled={!pcs.length} onClick={() => add(pcs.map(characterSnapshot))}>Add all PCs</Button><Button variant="outline" onClick={() => setEditing(emptyOpponent())}><Plus />Add manually</Button><Button variant="outline" onClick={() => setGenerating(true)}><Sparkles />Generate opponent</Button></div>
      <div className="flex flex-wrap gap-2 border-t border-border pt-3"><Button variant="ghost" disabled={participants.length < 2} onClick={() => setParticipants(sortInitiative)}><ArrowDownWideNarrow />Sort by initiative</Button><Button variant="outline" disabled={!participants.length} onClick={() => setAccount(true)}><FileText />Save battle account</Button><Button variant="ghost" disabled={!participants.length} onClick={() => setClear(true)}><Trash2 />Clear board</Button></div>
    </section>
    {characterSaveError && <p role="alert" className="text-sm text-destructive">{characterSaveError}</p>}
    {participants.length ? <><p className="text-xs text-muted-foreground">Tap a box: empty → / Superficial → × Aggravated → empty. Initiative is manual; use Sort or the arrows.</p><ol className="space-y-3" aria-label="Battle participants">{participants.map((p, index) => <li key={p.id} aria-label={p.name} className={cn('bg-card border rounded-lg p-3 sm:p-4 border-l-4', p.side === 'Players' ? 'border-border border-l-info' : p.side === 'Adversaries' ? 'border-border border-l-destructive' : 'border-border')}>
      <div className="flex flex-col xl:flex-row gap-4 xl:items-start">
        <div className="flex gap-3 xl:w-64 shrink-0 min-w-0"><div className="w-14 shrink-0 space-y-1"><span className="text-[10px] font-label text-muted-foreground">INIT.</span><Input type="number" aria-label={`Initiative for ${p.name}`} className="px-1 text-center h-9" value={p.initiative} onChange={e => update({ ...p, initiative: bounded(e.target.value, 0, -999, 999) })} /><div className="flex"><Button variant="ghost" className="h-8 w-7 p-0" disabled={index === 0} aria-label={`Move ${p.name} up`} onClick={() => setParticipants(list => moveParticipant(list, p.id, -1))}><ArrowUp /></Button><Button variant="ghost" className="h-8 w-7 p-0" disabled={index === participants.length - 1} aria-label={`Move ${p.name} down`} onClick={() => setParticipants(list => moveParticipant(list, p.id, 1))}><ArrowDown /></Button></div></div>
          <div className="min-w-0 flex-1 space-y-2"><div className="flex flex-wrap gap-2 items-center"><Badge variant="outline" className={cn('text-xs', p.side === 'Players' ? 'text-info' : p.side === 'Adversaries' ? 'text-destructive' : 'text-muted-foreground')}>{p.side}</Badge>{p.generatedData && p.sourceId && <Badge variant="secondary" className="text-xs gap-1"><Check />Saved</Badge>}<span className="text-xs text-muted-foreground">{p.clan || p.creature}</span></div><div className="flex gap-2 items-start">{p.avatar && <img src={p.avatar} alt="" className="w-9 h-9 object-cover rounded shrink-0" />}<h2 className="text-lg font-label leading-snug break-normal min-w-0">{p.name}</h2></div><p className="text-xs text-muted-foreground">Pool {p.pool}{p.hunger !== null ? ` · Hunger ${p.hunger}` : ''}</p></div>
        </div>
        <div className="flex-1 min-w-0 grid sm:grid-cols-2 gap-3"><Tracker label="Health" marks={p.health} onChange={health => update({ ...p, health })} /><Tracker label="Willpower" marks={p.willpower} onChange={willpower => update({ ...p, willpower })} />{p.notes && <p className="sm:col-span-2 whitespace-pre-wrap text-sm text-muted-foreground break-words">{p.notes}</p>}</div>
        <div className="flex xl:flex-col gap-1 shrink-0 justify-end">
          {p.generatedData && (p.sourceId ? <Button asChild variant="ghost" size="icon" offlineDisabled={false}><Link to={`/characters/${p.sourceId}`} aria-label={`Open saved character ${p.name}`}><ExternalLink /></Link></Button> : <Button variant="ghost" size="icon" offlineDisabled disabled={savingId !== null} aria-label={`Save ${p.name} to Characters`} onClick={() => { void saveGenerated(p).catch(() => undefined); }}>{savingId === p.id ? <Loader2 className="animate-spin" /> : <UserPlus />}</Button>)}
          <Button variant="ghost" size="icon" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Remove ${p.name}`} onClick={() => setParticipants(list => list.filter(c => c.id !== p.id))}><Trash2 /></Button>
        </div>
      </div>
    </li>)}</ol></> : <div className="border border-dashed border-border rounded-lg text-center py-14 px-5"><Swords className="h-10 w-10 mx-auto text-muted-foreground mb-4" /><h2 className="font-label text-xl">Who is in this battle?</h2><p className="text-muted-foreground mt-2">Add characters or a quick opponent to begin.</p></div>}
    <p className="text-xs text-muted-foreground">Leaving or refreshing clears this board. Only Characters and Session accounts you explicitly save are kept.</p>
    {picker && <CharacterPicker characters={available} onAdd={add} onClose={() => setPicker(false)} />}
    {generating && <GenerateOpponent provider={provider} generate={generate} onClose={() => setGenerating(false)} onReview={p => { setGenerating(false); setEditing(p); }} />}
    {editing && <ParticipantEditor key={editing.id} initial={editing} onClose={() => { if (!savingId) setEditing(null); }} onSave={p => { if (participants.some(c => c.id === p.id)) update(p); else add([p]); setEditing(null); }} onSaveCharacter={editing.generatedData ? saveGenerated : undefined} saving={savingId === editing.id} isOnBoard={participants.some(c => c.id === editing.id)} />}
    {account && <SaveBattleAccount name={name.trim() || 'Battle'} initialAccount={accountTemplate(name, participants)} sessions={sessions} stories={stories} save={saveAccount} onSaved={() => setSaved(true)} onClose={() => setAccount(false)} />}
    <AlertDialog open={clear} onOpenChange={setClear}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Clear this battle?</AlertDialogTitle><AlertDialogDescription>All participants, unsaved temporary opponents and tracker changes will be lost. Saved Characters and Session accounts remain. {!saved && 'You can save a brief battle account to a Session first.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep board</AlertDialogCancel><Button variant="destructive" offlineDisabled={false} onClick={() => { setParticipants([]); setSaved(false); setClear(false); }}>Clear board</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}
