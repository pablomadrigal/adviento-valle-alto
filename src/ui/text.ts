import type { GameState, Who } from '../engine/types';

/** Replace {me} / {other} with names, relative to whoever has the phone. */
export function fill(text: string, state: GameState, who?: Who): string {
  const me = who ?? (state.turn === 'both' ? 'a' : state.turn);
  const other: Who = me === 'a' ? 'b' : 'a';
  return text.replaceAll('{me}', state.names[me]).replaceAll('{other}', state.names[other]);
}
