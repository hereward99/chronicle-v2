import type { Character } from '@/hooks/useCharacters';

export type Side = 'Players' | 'Adversaries' | 'Neutral';
export type Creature = 'Human' | 'Kindred' | 'Ghoul' | 'Other';
export type Mark = 0 | 1 | 2;
export interface Combatant {
  id: string;
  sourceId?: string;
  name: string;
  avatar?: string;
  creature: Creature;
  clan: string;
  side: Side;
  initiative: number;
  pool: number;
  health: Mark[];
  willpower: Mark[];
  hunger: number | null;
  notes: string;
}
export function bounded(value: unknown, fallback: number, min = 0, max = 30): number {
  const n = typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : fallback;
}
export function boxes(max: unknown, superficial: unknown = 0, aggravated: unknown = 0): Mark[] {
  const size = bounded(max, 5, 1);
  const agg = bounded(aggravated, 0, 0, size);
  const sup = bounded(superficial, 0, 0, size - agg);
  return Array.from({ length: size }, (_, i) => i < agg ? 2 : i < agg + sup ? 1 : 0);
}
export function resizeBoxes(marks: Mark[], max: unknown): Mark[] {
  return Array.from({ length: bounded(max, marks.length, 1) }, (_, i) => marks[i] ?? 0);
}
export function cycleBox(marks: Mark[], index: number): Mark[] {
  return marks.map((mark, i) => i === index ? ((mark + 1) % 3) as Mark : mark);
}
export function sortInitiative(list: Combatant[]): Combatant[] {
  return [...list].sort((a, b) => b.initiative - a.initiative);
}
export function moveParticipant(list: Combatant[], id: string, offset: -1 | 1): Combatant[] {
  const from = list.findIndex(p => p.id === id), to = from + offset;
  if (from < 0 || to < 0 || to >= list.length) return list;
  const result = [...list];
  [result[from], result[to]] = [result[to], result[from]];
  return result;
}
export function emptyOpponent(creature: Creature = 'Human'): Combatant {
  return { id: crypto.randomUUID(), name: '', creature, clan: '', side: 'Adversaries', initiative: 0, pool: 4, health: boxes(5), willpower: boxes(4), hunger: creature === 'Kindred' ? 1 : null, notes: '' };
}
export function characterSnapshot(c: Character): Combatant {
  const creature: Creature = c.clan === 'Human' ? 'Human' : c.clan === 'Ghoul' ? 'Ghoul' : 'Kindred';
  const p = c.dice_pools;
  const pool = p?.type === 'simple' ? p.difficulty : p?.type === 'general' ? p.primary : p?.type === 'standard' ? p.physical : p?.type === 'combined' ? p.standard.physical : bounded(c.strength, 2) + bounded(c.skills?.brawl?.rating, 0);
  return { ...emptyOpponent(creature), sourceId: c.id, name: c.name, avatar: c.avatar_url ?? undefined, clan: c.clan, side: c.type === 'PC' ? 'Players' : 'Adversaries', pool: bounded(pool, 4), health: boxes(c.health_max ?? bounded(c.stamina, 2) + 3, c.health_superficial, c.health_aggravated), willpower: boxes(c.willpower_max ?? bounded(c.composure, 2) + bounded(c.resolve, 2), c.willpower_superficial, c.willpower_aggravated), hunger: creature === 'Kindred' ? bounded(c.hunger, 1, 0, 5) : null };
}
function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function text(value: unknown, fallback = ''): string { return typeof value === 'string' ? value : fallback; }
export function generatedOpponent(value: unknown, creature: Creature): Combatant {
  const d = record(value);
  if (Object.keys(d).length === 0) throw new Error('No valid opponent returned. Try again or add one manually.');
  const pools = record(d.dice_pools), skills = record(d.skills), brawl = record(skills.brawl);
  const primary = d.primary_pool ?? pools.primary ?? pools.physical ?? pools.difficulty ?? bounded(d.strength, 2) + bounded(brawl.rating, 2);
  const abilities = Array.isArray(d.disciplines) ? d.disciplines.map(v => { const a = record(v); return typeof v === 'string' ? v : `${text(a.name)} ${bounded(a.level, 1, 0, 5)}`; }).filter(Boolean).join(', ') : '';
  return { ...emptyOpponent(creature), name: text(d.name, 'Unnamed opponent').slice(0, 200), clan: creature === 'Kindred' ? text(d.clan) : creature, pool: bounded(primary, 4), health: boxes(d.health_max ?? bounded(d.stamina, 2) + 3), willpower: boxes(d.willpower_max ?? bounded(d.composure, 2) + bounded(d.resolve, 2)), hunger: creature === 'Kindred' ? bounded(d.hunger, 1, 0, 5) : null, notes: [text(d.concept), abilities, text(d.notes)].filter(Boolean).join('\n').slice(0, 1000) };
}
export function opponentPrompt(description: string, creature: Creature): string {
  const guidance = creature === 'Kindred' ? 'This is a Kindred vampire.' : creature === 'Human' ? 'This is a human mortal. Set clan to Human and omit vampire-only traits.' : creature === 'Ghoul' ? 'This is a ghoul. Set clan to Ghoul, no generation or Hunger; limited powers are optional.' : 'This is an OTHER creature, not a vampire. Use the described creature type, omit vampire-only traits, and describe unusual abilities in notes.';
  return `${description}\n${guidance} Generate one quick battle opponent, not a full biography. Return the usual NPC JSON with a name, short concept and notes, relevant attributes, and optionally primary_pool, health_max, willpower_max. Keep statistics editable and appropriate to the description.`;
}
export function accountTemplate(name: string, participants: Combatant[]): string {
  return `${name.trim() || 'Battle'}\nParticipants (initiative order): ${participants.map(p => `${p.name} (${p.side})`).join(', ')}.\nOutcome: `;
}
export function appendAccount(summary: string | null, account: string): string {
  if (!account.trim()) throw new Error('Write a brief battle account first.');
  const result = summary ? `${summary}\n\n--- Battle account ---\n${account.trim()}` : account.trim();
  if (result.length > 3000) throw new Error(`The combined Session summary is ${result.length}/3,000 characters. Shorten the battle account; the existing summary will not be truncated.`);
  return result;
}
