import type { Character, DicePoolConfig, ExceptionalPool } from '@/hooks/useCharacters';

export type Side = 'Players' | 'Adversaries' | 'Neutral';
export type Creature = 'Human' | 'Kindred' | 'Ghoul' | 'Other';
export type Mark = 0 | 1 | 2;
export type CharacterInput = Omit<Character, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type GeneratedCharacterData = Omit<CharacterInput, 'chronicle_id' | 'name' | 'clan' | 'type' | 'status'>;

export interface Combatant {
  id: string;
  sourceId?: string;
  generatedData?: GeneratedCharacterData;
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

function optionalBounded(value: unknown, min: number, max: number): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : undefined;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function optionalText(value: unknown, max = 5000): string | null {
  const result = text(value).trim();
  return result ? result.slice(0, max) : null;
}

function stringList(value: unknown, max = 500): string[] {
  return Array.isArray(value) ? value.map(item => text(item).trim()).filter(Boolean).map(item => item.slice(0, max)) : [];
}

function normalizedSkills(value: unknown): NonNullable<Character['skills']> {
  return Object.fromEntries(Object.entries(record(value)).slice(0, 100).map(([name, value]) => {
    const entry = record(value);
    const specialty = optionalText(entry.specialty, 200);
    return [name.slice(0, 100), {
      rating: bounded(typeof value === 'number' ? value : entry.rating, 0, 0, 10),
      ...(specialty ? { specialty } : {}),
    }];
  }));
}

function normalizedDisciplines(value: unknown): NonNullable<Character['disciplines']> {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    return { name: text(typeof item === 'string' ? item : entry.name).trim().slice(0, 100), level: bounded(entry.level, 1, 0, 5) };
  }).filter(item => item.name);
}

function normalizedPowers(value: unknown): NonNullable<Character['powers']> {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    const cost = optionalText(entry.cost, 500);
    const description = optionalText(entry.description, 2000);
    return {
      name: text(entry.name).trim().slice(0, 100),
      discipline: text(entry.discipline).trim().slice(0, 100),
      level: bounded(entry.level, 1, 0, 5),
      ...(cost ? { cost } : {}),
      ...(description ? { description } : {}),
    };
  }).filter(item => item.name);
}

function normalizedAdvantages(value: unknown): NonNullable<Character['advantages']> {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    const description = optionalText(entry.description, 2000);
    return {
      name: text(entry.name).trim().slice(0, 100),
      type: text(entry.type, 'Other').trim().slice(0, 100) || 'Other',
      ...(optionalBounded(entry.rating, 0, 10) !== undefined ? { rating: optionalBounded(entry.rating, 0, 10) } : {}),
      ...(description ? { description } : {}),
    };
  }).filter(item => item.name);
}

function normalizedFlaws(value: unknown): NonNullable<Character['flaws']> {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    const description = optionalText(entry.description, 2000);
    return {
      name: text(entry.name).trim().slice(0, 100),
      ...(optionalBounded(entry.rating, 0, 10) !== undefined ? { rating: optionalBounded(entry.rating, 0, 10) } : {}),
      ...(description ? { description } : {}),
    };
  }).filter(item => item.name);
}

function normalizedTouchstones(value: unknown): NonNullable<Character['touchstones']> {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    const conviction = optionalText(entry.conviction, 500);
    const description = optionalText(entry.description, 2000);
    return {
      name: text(entry.name).trim().slice(0, 200),
      ...(conviction ? { conviction } : {}),
      ...(description ? { description } : {}),
    };
  }).filter(item => item.name);
}

function normalizedLoresheets(value: unknown): NonNullable<Character['loresheets']> {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    return { name: text(entry.name).trim().slice(0, 200), benefits: stringList(entry.benefits, 2000) };
  }).filter(item => item.name);
}

function normalizedExceptionalPools(value: unknown): ExceptionalPool[] {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    const entry = record(item);
    return { name: text(entry.name).trim().slice(0, 100), pool: bounded(entry.pool, 0, 0, 30) };
  }).filter(item => item.name);
}

function normalizedDicePools(value: unknown): DicePoolConfig | undefined {
  const pool = record(value);
  if (pool.type === 'simple') return { type: 'simple', difficulty: bounded(pool.difficulty, 3, 1, 30) };
  if (pool.type === 'general') return { type: 'general', primary: bounded(pool.primary, 6, 0, 30), secondary: bounded(pool.secondary, 4, 0, 30) };
  if (pool.type === 'standard') return {
    type: 'standard',
    physical: bounded(pool.physical, 5, 0, 30),
    social: bounded(pool.social, 5, 0, 30),
    mental: bounded(pool.mental, 5, 0, 30),
    exceptional: normalizedExceptionalPools(pool.exceptional),
  };
  if (pool.type === 'combined') {
    const general = record(pool.general), standard = record(pool.standard);
    return {
      type: 'combined',
      general: { primary: bounded(general.primary, 6, 0, 30), secondary: bounded(general.secondary, 4, 0, 30) },
      standard: {
        physical: bounded(standard.physical, 5, 0, 30),
        social: bounded(standard.social, 5, 0, 30),
        mental: bounded(standard.mental, 5, 0, 30),
        exceptional: normalizedExceptionalPools(standard.exceptional),
      },
    };
  }
  return undefined;
}

function normalizedGeneratedData(value: Record<string, unknown>, creature: Creature): GeneratedCharacterData {
  const kindred = creature === 'Kindred';
  const canHaveDisciplines = kindred || creature === 'Ghoul';
  const dicePools = normalizedDicePools(value.dice_pools);
  return {
    generation: kindred ? optionalBounded(value.generation, 1, 20) ?? null : null,
    concept: optionalText(value.concept, 2000),
    sire: optionalText(value.sire, 200),
    coterie: optionalText(value.coterie, 200),
    avatar_url: null,
    use_dice_pools: typeof value.use_dice_pools === 'boolean' ? value.use_dice_pools : Boolean(dicePools),
    skip_attributes: typeof value.skip_attributes === 'boolean' ? value.skip_attributes : Boolean(dicePools),
    ...(dicePools ? { dice_pools: dicePools } : {}),
    strength: optionalBounded(value.strength, 0, 10),
    dexterity: optionalBounded(value.dexterity, 0, 10),
    stamina: optionalBounded(value.stamina, 0, 10),
    charisma: optionalBounded(value.charisma, 0, 10),
    manipulation: optionalBounded(value.manipulation, 0, 10),
    composure: optionalBounded(value.composure, 0, 10),
    intelligence: optionalBounded(value.intelligence, 0, 10),
    wits: optionalBounded(value.wits, 0, 10),
    resolve: optionalBounded(value.resolve, 0, 10),
    skills: normalizedSkills(value.skills),
    disciplines: canHaveDisciplines ? normalizedDisciplines(value.disciplines) : [],
    powers: canHaveDisciplines ? normalizedPowers(value.powers) : [],
    predator_type: kindred ? optionalText(value.predator_type, 200) : null,
    chronicle_tenets: stringList(value.chronicle_tenets, 1000),
    advantages: normalizedAdvantages(value.advantages),
    flaws: normalizedFlaws(value.flaws),
    loresheets: normalizedLoresheets(value.loresheets),
    convictions: stringList(value.convictions, 1000),
    touchstones: normalizedTouchstones(value.touchstones),
    ambition: optionalText(value.ambition, 2000),
    desire: optionalText(value.desire, 2000),
    appearance: optionalText(value.appearance, 5000),
    distinguishing_features: optionalText(value.distinguishing_features, 5000),
    history: optionalText(value.history, 5000),
    notes: optionalText(value.notes, 5000),
    resonance: kindred ? optionalText(value.resonance, 200) : null,
    humanity: kindred ? optionalBounded(value.humanity, 0, 10) : undefined,
    hunger: kindred ? optionalBounded(value.hunger, 0, 5) : null,
    blood_potency: kindred ? optionalBounded(value.blood_potency, 0, 10) : null,
    experience_total: optionalBounded(value.experience_total, 0, 99999),
    experience_spent: optionalBounded(value.experience_spent, 0, 99999),
  };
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

export function generatedOpponent(value: unknown, creature: Creature): Combatant {
  const d = record(value);
  if (Object.keys(d).length === 0) throw new Error('No valid opponent returned. Try again or add one manually.');
  const pools = record(d.dice_pools), skills = record(d.skills), brawl = record(skills.brawl);
  const primary = d.primary_pool ?? pools.primary ?? pools.physical ?? pools.difficulty ?? bounded(d.strength, 2) + bounded(brawl.rating, 2);
  const abilities = Array.isArray(d.disciplines) ? d.disciplines.map(v => { const a = record(v); return typeof v === 'string' ? v : `${text(a.name)} ${bounded(a.level, 1, 0, 5)}`; }).filter(Boolean).join(', ') : '';
  return {
    ...emptyOpponent(creature),
    generatedData: normalizedGeneratedData(d, creature),
    name: text(d.name, 'Unnamed opponent').slice(0, 200),
    clan: creature === 'Kindred' ? text(d.clan) : creature,
    pool: bounded(primary, 4),
    health: boxes(d.health_max ?? bounded(d.stamina, 2) + 3),
    willpower: boxes(d.willpower_max ?? bounded(d.composure, 2) + bounded(d.resolve, 2)),
    hunger: creature === 'Kindred' ? bounded(d.hunger, 1, 0, 5) : null,
    notes: [text(d.concept), abilities, text(d.notes)].filter(Boolean).join('\n').slice(0, 1000),
  };
}

export function characterInputFromGeneratedOpponent(participant: Combatant, chronicleId: string): CharacterInput {
  if (!participant.generatedData) throw new Error('Only generated opponents can be saved from the battle board.');
  const kindred = participant.creature === 'Kindred';
  const canHaveDisciplines = kindred || participant.creature === 'Ghoul';
  return {
    ...participant.generatedData,
    chronicle_id: chronicleId,
    name: participant.name.trim().slice(0, 200),
    clan: (participant.clan.trim() || (kindred ? 'Caitiff' : participant.creature)).slice(0, 100),
    type: 'NPC',
    status: 'Active',
    generation: kindred ? participant.generatedData.generation : null,
    predator_type: kindred ? participant.generatedData.predator_type : null,
    resonance: kindred ? participant.generatedData.resonance : null,
    humanity: kindred ? participant.generatedData.humanity : undefined,
    hunger: kindred ? bounded(participant.hunger, 1, 0, 5) : null,
    blood_potency: kindred ? participant.generatedData.blood_potency : null,
    disciplines: canHaveDisciplines ? participant.generatedData.disciplines ?? [] : [],
    powers: canHaveDisciplines ? participant.generatedData.powers ?? [] : [],
    notes: optionalText(participant.notes, 5000),
    health_max: participant.health.length,
    willpower_max: participant.willpower.length,
  };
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
