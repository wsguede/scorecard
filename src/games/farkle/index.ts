import { defineGame } from '../types';
import { Board } from './Board';
import { initialState, isState, reduce, result, score } from './rules';
import type { FarkleAction, FarkleState } from './rules';

export const farkle = defineGame<FarkleState, FarkleAction>({
  id: 'farkle',
  name: 'Farkle',
  version: 1,
  players: { min: 2, max: 10 },
  initialState,
  reduce,
  score,
  result,
  isState,
  Board,
});
