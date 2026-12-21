import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Character } from '@/hooks/useCharacters';
import { BattleBoard, type BattleBoardProps } from './BattleBoard';

afterEach(cleanup);

const savedCharacter: Character = {
  id: 'saved-npc', name: 'Enforcer', clan: 'Brujah', type: 'NPC',
  generation: null, status: 'Active', concept: null, sire: null,
  coterie: null, avatar_url: null, chronicle_id: 'chronicle', user_id: 'user',
  created_at: '', updated_at: '',
};

function mount(saveCharacter: BattleBoardProps['saveCharacter']) {
  render(<MemoryRouter><BattleBoard characters={[]} sessions={[]} stories={[]}
    provider="Test" generate={async () => ({ name: 'Enforcer', strength: 4, health_max: 5 })}
    saveCharacter={saveCharacter} saveAccount={async () => 'session'} /></MemoryRouter>);
}

async function reviewOpponent() {
  fireEvent.click(screen.getByRole('button', { name: 'Generate opponent' }));
  fireEvent.change(screen.getByLabelText('Quick description'), { target: { value: 'An enforcer' } });
  fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
  return screen.findByRole('button', { name: 'Add to battle' });
}

describe('explicit battle character saving', () => {
  it('keeps generated opponents temporary until explicitly saved', async () => {
    const save = vi.fn<BattleBoardProps['saveCharacter']>().mockResolvedValue(savedCharacter);
    mount(save);
    fireEvent.click(await reviewOpponent());
    expect(screen.getByRole('listitem', { name: 'Enforcer' })).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });

  it('blocks repeat clicks while saving and does not resave after later board edits', async () => {
    let finish!: (character: Character) => void;
    const save = vi.fn<BattleBoardProps['saveCharacter']>(() => new Promise(resolve => { finish = resolve; }));
    mount(save);
    fireEvent.click(await reviewOpponent());
    const button = screen.getByRole('button', { name: 'Save Enforcer to Characters' });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(save).toHaveBeenCalledTimes(1);
    await act(async () => finish(savedCharacter));
    expect(await screen.findByRole('link', { name: 'Open saved character Enforcer' })).toHaveAttribute('href', '/characters/saved-npc');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Enforcer' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.queryByRole('button', { name: 'Save to Characters' })).not.toBeInTheDocument();
    fireEvent.change(dialog.getByLabelText('Name'), { target: { value: 'Renamed on board' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Apply changes' }));
    expect(screen.getByRole('listitem', { name: 'Renamed on board' })).toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('preserves the opponent and permits a retry when saving fails', async () => {
    const save = vi.fn<BattleBoardProps['saveCharacter']>()
      .mockRejectedValueOnce(new Error('Could not save opponent.'))
      .mockResolvedValue(savedCharacter);
    mount(save);
    fireEvent.click(await reviewOpponent());
    fireEvent.click(screen.getByRole('button', { name: 'Save Enforcer to Characters' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save opponent.');
    expect(screen.getByRole('listitem', { name: 'Enforcer' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save Enforcer to Characters' }));
    expect(await screen.findByRole('link', { name: 'Open saved character Enforcer' })).toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(2);
  });
});