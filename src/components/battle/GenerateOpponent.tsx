import { useState, useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { BattleSelect } from './ParticipantEditor';
import { generatedOpponent, opponentPrompt, type Combatant, type Creature } from '@/lib/battle/model';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
export function GenerateOpponent({ provider, generate, onReview, onClose }: { provider: string; generate: (prompt: string) => Promise<unknown>; onReview: (p: Combatant) => void; onClose: () => void }) {
  const [creature, setCreature] = useState<Creature>('Human');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(true);
  useEffect(() => () => { active.current = false; }, []);
  const { isOnline } = useOnlineStatus();
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent size="sm"><DialogHeader><DialogTitle>Generate opponent</DialogTitle><DialogDescription>Using {provider}. Nothing is saved unless you choose Save to Characters.</DialogDescription></DialogHeader>
    <BattleSelect label="Creature type" value={creature} options={['Human','Kindred','Ghoul','Other']} onChange={v => setCreature(v as Creature)} />
    <div className="space-y-1"><Label htmlFor="opponent-description">Quick description</Label><Textarea id="opponent-description" placeholder="A wary dockside enforcer carrying a heavy chain…" value={description} maxLength={2000} onChange={e => setDescription(e.target.value)} disabled={busy} /></div>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {!isOnline && provider !== 'Ollama' && <p className="text-warning text-sm">Reconnect to generate, or add an opponent manually.</p>}
    <Button disabled={busy || !description.trim() || (!isOnline && provider !== 'Ollama')} onClick={async () => { setBusy(true); setError(''); try { const result = generatedOpponent(await generate(opponentPrompt(description, creature)), creature); if (active.current) onReview(result); } catch (e) { if (active.current) setError(e instanceof Error ? e.message : 'Generation failed. Try again or add manually.'); } finally { if (active.current) setBusy(false); } }}><Sparkles />{busy ? 'Generating…' : 'Generate'}</Button>
  </DialogContent></Dialog>;
}
