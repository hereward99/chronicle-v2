import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@/hooks/useSessions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { appendAccount } from '@/lib/battle/model';
import { BattleSelect } from './ParticipantEditor';
export interface AccountRequest { mode: 'Existing Session' | 'New Session'; sessionId: string; title: string; date: string; storyId: string | null; account: string; }
export function SaveBattleAccount({ name, initialAccount, sessions, stories, save, onSaved, onClose }: { name: string; initialAccount: string; sessions: Session[]; stories: { id: string; title: string }[]; save: (request: AccountRequest) => Promise<string>; onSaved: () => void; onClose: () => void }) {
  const [draft, setDraft] = useState<AccountRequest>({ mode: sessions.length ? 'Existing Session' : 'New Session', sessionId: '__none__', title: name, date: new Date().toLocaleDateString('en-CA'), storyId: null, account: initialAccount });
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [savedId, setSavedId] = useState('');
  const { isOnline } = useOnlineStatus();
  const set = (patch: Partial<AccountRequest>) => setDraft(d => ({ ...d, ...patch }));
  const existing = sessions.find(s => s.id === draft.sessionId);
  return <Dialog open onOpenChange={o => { if (!o && !busy) onClose(); }}><DialogContent size="sm" onInteractOutside={e => { if (busy) e.preventDefault(); }} onEscapeKeyDown={e => { if (busy) e.preventDefault(); }}><DialogHeader><DialogTitle>Save battle account</DialogTitle><DialogDescription>Save a brief account, not the board. A new Session can be edited afterwards like any other.</DialogDescription></DialogHeader>
    {savedId ? <div className="space-y-4"><p role="status">Battle account saved. The board is still available.</p><Button asChild><Link to={`/sessions/${savedId}`}>View Session</Link></Button><Button variant="outline" onClick={onClose}>Return to board</Button></div> : <form className="space-y-4" onSubmit={async e => { e.preventDefault(); if (!isOnline || busy) return; setError(''); try { if (draft.mode === 'Existing Session' && !existing) throw new Error('Choose an existing Session.'); appendAccount(draft.mode === 'Existing Session' ? existing?.summary ?? null : null, draft.account); if (draft.mode === 'New Session' && (!draft.title.trim() || !draft.date)) throw new Error('Enter a Session title and date.'); setBusy(true); const id = await save(draft); setSavedId(id); onSaved(); } catch (e) { setError(e instanceof Error ? e.message : 'Saving failed. Your account has been kept here.'); } finally { setBusy(false); } }}>
      <fieldset disabled={busy} className="space-y-4 min-w-0"><BattleSelect label="Save to" value={draft.mode} options={['Existing Session','New Session']} onChange={mode => set({ mode: mode as AccountRequest['mode'] })} />
      {draft.mode === 'Existing Session' ? <div className="space-y-1"><Label>Session</Label><Select value={draft.sessionId} onValueChange={sessionId => set({ sessionId })}><SelectTrigger aria-label="Session"><SelectValue placeholder="Choose Session" /></SelectTrigger><SelectContent><SelectItem value="__none__">Choose Session</SelectItem>{sessions.map(s => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}</SelectContent></Select><p className="text-xs text-muted-foreground">The account will be appended, leaving the current summary intact.</p></div> : <>
        <div><Label htmlFor="account-session-title">Session title</Label><Input id="account-session-title" required maxLength={200} value={draft.title} onChange={e => set({ title: e.target.value })} /></div>
        <div><Label htmlFor="account-date">Date played</Label><Input id="account-date" required type="date" value={draft.date} onChange={e => set({ date: e.target.value })} /></div>
        <div><Label>Story (optional)</Label><Select value={draft.storyId ?? '__none__'} onValueChange={v => set({ storyId: v === '__none__' ? null : v })}><SelectTrigger aria-label="Story (optional)"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="__none__">No story</SelectItem>{stories.map(s => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}</SelectContent></Select></div>
      </>}
      <div><Label htmlFor="battle-account">Brief battle account</Label><Textarea id="battle-account" rows={6} required value={draft.account} onChange={e => set({ account: e.target.value })} /><p className="text-xs text-muted-foreground">{draft.account.length.toLocaleString()} characters · Session summary limit 3,000</p></div></fieldset>
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}{!isOnline && <p className="text-warning text-sm">Reconnect to save this account. You can keep using the board.</p>}
      <Button type="submit" disabled={busy || !isOnline} className="w-full">{busy ? 'Saving…' : 'Save account'}</Button>
    </form>}
  </DialogContent></Dialog>;
}
