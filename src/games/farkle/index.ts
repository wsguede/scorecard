import { defineGame } from '../types';
import { Board } from './Board';
import { DiceArt } from './Dice';
import { initialState, isState, reduce, result, score } from './rules';
import { RulesText } from './RulesText';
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
  // A dice table: green felt, light text, a gold accent with dark text on it.
  theme: { surface: '#0f4d32', onSurface: '#f1f7f2', accent: '#f2c14e', onAccent: '#231a05' },
  Art: DiceArt,
  Rules: RulesText,
  Board,
});
