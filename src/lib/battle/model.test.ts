import { describe, it, expect } from 'vitest';
import type { Character } from '@/hooks/useCharacters';
import { appendAccount, boxes, bounded, characterInputFromGeneratedOpponent, characterSnapshot, cycleBox, emptyOpponent, generatedOpponent, moveParticipant, resizeBoxes, sortInitiative } from './model';
const character: Character = {
  id: 'pc', name: 'Alice', clan: 'Brujah', type: 'PC',
  generation: null, status: 'Active', concept: null, sire: null,
  coterie: null, avatar_url: null, chronicle_id: 'test-chronicle', user_id: 'test-user',
  created_at: '2026-12-20T00:00:00Z', updated_at: '2026-12-20T00:00:00Z',
  health_max: 5, health_superficial: 2, health_aggravated: 1, hunger: 0,
  strength: 3, skills: { brawl: { rating: 2 } },
};
describe('temporary battle rules', () => {
  it('copies characters without sharing trackers and preserves zero Hunger', () => { const p = characterSnapshot(character); expect(p.side).toBe('Players'); expect(p.sourceId).toBe('pc'); expect(p.hunger).toBe(0); expect(p.pool).toBe(5); p.health[0] = 0; expect(character.health_aggravated).toBe(1); });
  it('defaults existing NPCs to adversaries', () => { expect(characterSnapshot({ ...character, type: 'NPC' }).side).toBe('Adversaries'); });
  it('cycles each box independently without converting neighbouring damage', () => { const a = [0,2,1] as const; const b = cycleBox([...a], 0); expect(b).toEqual([1,2,1]); expect(cycleBox(b,0)).toEqual([2,2,1]); expect(cycleBox(cycleBox(b,0),0)).toEqual(a); });
  it('bounds tracker sizes and retains marks when resized', () => { expect(boxes(3,9,1)).toEqual([2,1,1]); expect(resizeBoxes([2,1],3)).toEqual([2,1,0]); expect(resizeBoxes([2,1],0)).toEqual([2]); expect(boxes(Infinity)).toHaveLength(5); });
  it('sorts descending with stable ties and allows manual reorder', () => { const a = { ...emptyOpponent(), id: 'a', initiative: 2 }, b = { ...emptyOpponent(), id: 'b', initiative: 5 }, c = { ...emptyOpponent(), id: 'c', initiative: 2 }; expect(sortInitiative([a,b,c]).map(p=>p.id)).toEqual(['b','a','c']); expect(moveParticipant([a,b,c],'c',-1).map(p=>p.id)).toEqual(['a','c','b']); expect(moveParticipant([a,b],'a',-1)).toEqual([a,b]); });
  it('normalizes generated opponents and does not force vampire traits on other creatures', () => { const p = generatedOpponent({name:'Wolf', health_max:'8', willpower_max:Infinity, hunger:9, primary_pool:200},'Other'); expect(p.health).toHaveLength(8); expect(p.willpower).toHaveLength(5); expect(p.pool).toBe(30); expect(p.hunger).toBeNull(); expect(p.sourceId).toBeUndefined(); expect(bounded('bad',4)).toBe(4); });
  it('rejects empty generated output', () => { expect(()=>generatedOpponent(null,'Human')).toThrow(); });
  it('saves full generated detail with current edits but without transient battle state', () => {
    const generated = generatedOpponent({ name: 'Original', clan: 'Brujah', concept: 'Dock enforcer', strength: 4, skills: { brawl: { rating: 3 } }, disciplines: [{ name: 'Celerity', level: 2 }], history: 'A long history.', notes: 'Original notes', health_max: 7, willpower_max: 6, hunger: 2 }, 'Kindred');
    const input = characterInputFromGeneratedOpponent({ ...generated, name: 'Edited name', clan: 'Nosferatu', notes: 'Edited board notes', health: boxes(8, 2, 1), willpower: boxes(7), hunger: 3, initiative: 99 }, 'chronicle-one');
    expect(input).toMatchObject({ chronicle_id: 'chronicle-one', name: 'Edited name', clan: 'Nosferatu', type: 'NPC', status: 'Active', concept: 'Dock enforcer', strength: 4, skills: { brawl: { rating: 3 } }, disciplines: [{ name: 'Celerity', level: 2 }], history: 'A long history.', notes: 'Edited board notes', health_max: 8, willpower_max: 7, hunger: 3 });
    expect(input).not.toHaveProperty('initiative');
    expect(input).not.toHaveProperty('side');
    expect(input).not.toHaveProperty('health_superficial');
    expect(input).not.toHaveProperty('health_aggravated');
  });
  it('removes vampire-only traits when a generated opponent is not Kindred', () => {
    const generated = generatedOpponent({ name: 'Mortal', generation: 12, predator_type: 'Alleycat', resonance: 'Sanguine', humanity: 8, blood_potency: 2, hunger: 4, disciplines: [{ name: 'Celerity', level: 2 }] }, 'Human');
    const input = characterInputFromGeneratedOpponent(generated, 'chronicle-one');
    expect(input).toMatchObject({ generation: null, predator_type: null, resonance: null, blood_potency: null, hunger: null, disciplines: [] });
    expect(input.humanity).toBeUndefined();
  });
  it('preserves a supplied dice-pool configuration without deriving one from the board pool', () => {
    const generated = generatedOpponent({ name: 'Quick NPC', primary_pool: 12, dice_pools: { type: 'general', primary: 8, secondary: 5 } }, 'Kindred');
    const input = characterInputFromGeneratedOpponent(generated, 'chronicle-one');
    expect(generated.pool).toBe(12);
    expect(input.dice_pools).toEqual({ type: 'general', primary: 8, secondary: 5 });
    const withoutPools = generatedOpponent({ name: 'Attribute NPC', primary_pool: 9, strength: 4 }, 'Kindred');
    expect(characterInputFromGeneratedOpponent(withoutPools, 'chronicle-one').dice_pools).toBeUndefined();
  });
  it('does not allow existing or manual participants to be saved as generated characters', () => {
    expect(() => characterInputFromGeneratedOpponent(characterSnapshot(character), 'chronicle-one')).toThrow('Only generated opponents');
    expect(() => characterInputFromGeneratedOpponent(emptyOpponent(), 'chronicle-one')).toThrow('Only generated opponents');
  });
  it('appends accounts without rewriting the existing summary', () => { expect(appendAccount('Existing\n\n', ' A fight. ')).toBe('Existing\n\n\n\n--- Battle account ---\nA fight.'); expect(appendAccount(null,' A fight. ')).toBe('A fight.'); });
  it('enforces the combined 3000-character limit rather than truncating', () => { expect(appendAccount(null,'x'.repeat(3000))).toHaveLength(3000); expect(()=>appendAccount('x'.repeat(2990),'A fight.')).toThrow('3,000'); expect(()=>appendAccount(null,' ')).toThrow(); });
});
