import { BattleBoard } from '@/components/battle/BattleBoard';
import type { AccountRequest } from '@/components/battle/SaveBattleAccount';
import { useChronicles } from '@/hooks/useChronicles';
import { useCharacters } from '@/hooks/useCharacters';
import { useSessions } from '@/hooks/useSessions';
import { usePlots } from '@/hooks/usePlots';
import { useGeneratorSettings } from '@/hooks/useGeneratorSettings';
import { generateNPC } from '@/lib/generateNPC';
import { appendAccount, characterInputFromGeneratedOpponent } from '@/lib/battle/model';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

export default function BattleTracker() {
  const { currentChronicle, loading: chronicleLoading } = useChronicles();
  const { characters, loading, createCharacter } = useCharacters();
  const { sessions, createSession, updateSession } = useSessions();
  const { plots } = usePlots();
  const { settings } = useGeneratorSettings();
  if (chronicleLoading || loading) return <Skeleton className="h-64 w-full" />;
  if (!currentChronicle) return <p>Select a chronicle to use the Battle Tracker.</p>;
  const chronicleId = currentChronicle.id;
  const saveAccount = async (request: AccountRequest) => {
    if (!navigator.onLine) throw new Error('Reconnect to save the battle account.');
    if (request.mode === 'Existing Session') {
      // Read the current summary just before appending, not a snapshot from when the board opened.
      const { data, error } = await supabase.from('sessions').select('id, summary').eq('id', request.sessionId).eq('chronicle_id', chronicleId).single();
      if (error) throw new Error('Could not read the current Session. Your battle account is still here.');
      await updateSession(data.id, { summary: appendAccount(data.summary, request.account) });
      return data.id;
    }
    const title = request.title.trim();
    if (!title || title.length > 200 || !/^\d{4}-\d{2}-\d{2}$/.test(request.date)) throw new Error('Enter a valid Session title and date.');
    if (request.storyId && !plots.some(p => p.id === request.storyId && p.chronicle_id === chronicleId)) throw new Error('Choose a Story from this chronicle.');
    const session = await createSession({ title, date_played: request.date, summary: appendAccount(null, request.account), chronicle_id: chronicleId, plot_id: request.storyId, experience_awarded: 0 });
    return session.id;
  };
  return <BattleBoard key={chronicleId} characters={characters.filter(c => c.chronicle_id === chronicleId)} sessions={sessions.filter(s => s.chronicle_id === chronicleId)} stories={plots.filter(p => p.chronicle_id === chronicleId)} provider={settings.provider === 'google' ? 'Google Gemini' : settings.provider === 'ollama' ? 'Ollama' : 'Built-in AI'} generate={prompt => generateNPC(prompt, settings)} saveCharacter={async participant => { if (!navigator.onLine) throw new Error('Reconnect to save this character.'); return createCharacter(characterInputFromGeneratedOpponent(participant, chronicleId)); }} saveAccount={saveAccount} />;
}
