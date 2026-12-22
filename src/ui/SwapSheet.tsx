// Swap sheet (spec: exercise-swap, design W5): the exercise sheet with scope switch, plus
// "Remove from this workout" (design E7 of add-exercise-to-workout).
import { swapCandidates, swapExercise } from '../domain/swap';
import type { Id } from '../domain/types';
import { ExerciseSheet } from './ExerciseSheet';
import type { Store } from './store';
import { strings } from './strings';

export function SwapSheet({
  store,
  exerciseId,
  name,
  onRemove,
  onClose,
}: {
  store: Store;
  exerciseId: Id;
  name: string;
  onRemove: () => void;
  onClose: () => void;
}) {
  const X = strings.swap;
  const { same_muscle, days } = swapCandidates(store.state, exerciseId);
  return (
    <ExerciseSheet
      title={X.title(name)}
      scopeLabel={X.scope}
      sameMuscle={same_muscle}
      candidates={days}
      onPick={(target, scope) => store.run((s) => swapExercise(s, exerciseId, target, scope))}
      remove={{ label: X.remove, onRemove }}
      onClose={onClose}
    />
  );
}
