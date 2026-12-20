import { useRef, useState } from 'react';
import { BattleBoard } from '@/components/battle/BattleBoard';
import type { Character } from '@/hooks/useCharacters';
import { characterInputFromGeneratedOpponent, type Combatant } from '@/lib/battle/model';
import { Button } from '@/components/ui/button';

export default function BattleSaveCheck() {
  const generated = useRef(0);
  const saved = useRef(0);
  const failNext = useRef(false);
  const [saveCount, setSaveCount] = useState(0);
  const saveCharacter = async (participant: Combatant): Promise<Character> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    if (failNext.current) {
      failNext.current = false;
      throw new Error('Deliberate test failure.');
    }
    const input = characterInputFromGeneratedOpponent(participant, 'test-chronicle');
    saved.current += 1;
    setSaveCount(saved.current);
    return { ...input, id: `saved-${saved.current}`, user_id: 'test-user', created_at: '2026-12-20T00:00:00Z', updated_at: '2026-12-20T00:00:00Z' };
  };
  return <div className="container mx-auto p-4 space-y-4">
    <div className="flex items-center gap-3"><Button variant="outline" offlineDisabled={false} onClick={() => { failNext.current = true; }}>Fail next character save</Button><output aria-label="Character save count">{saveCount}</output></div>
    <BattleBoard characters={[]} sessions={[]} stories={[]} provider="Test AI" generate={async () => { generated.current += 1; return { name: `Generated ${generated.current}`, clan: 'Brujah', concept: 'Test concept', strength: 4, skills: { brawl: { rating: 3 } }, disciplines: [{ name: 'Celerity', level: 2 }], health_max: 7, willpower_max: 6, hunger: 2 }; }} saveCharacter={saveCharacter} saveAccount={async () => 'session-id'} />
  </div>;
}
