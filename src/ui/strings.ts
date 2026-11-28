// All UI text in one place, so a German locale can be added later.
import type { ErrorCode } from '../domain/types';

export const strings = {
  appName: 'Liftbook',
  tabs: { workout: 'Workout', plan: 'Plan', history: 'History', data: 'Data' },

  workout: {
    noDays: 'Your plan has no training days yet.',
    goToPlan: 'Create a training day',
    today: 'Today',
    suggested: 'suggested',
    start: 'Start workout',
    finish: 'Finish workout',
    addSet: '+ Set',
    rest: 'Rest',
    reps: 'reps',
    /** "3 × 6–10 reps", "3 sets", "8 reps" or null when nothing is planned. */
    target: (sets: number | null, min: number | null, max: number | null): string | null => {
      const reps = min === null || max === null ? null : min === max ? `${min}` : `${min}–${max}`;
      if (sets !== null && reps !== null) return `${sets} × ${reps} reps`;
      if (reps !== null) return `${reps} reps`;
      if (sets !== null) return sets === 1 ? '1 set' : `${sets} sets`;
      return null;
    },
    startedAt: (time: string) => `since ${time}`,
    lastTime: (set: string) => `last ${set}`,
    thisWeek: 'This week',
    workouts: (n: number) => (n === 1 ? '1 workout' : `${n} workouts`),
    lastWorkout: 'Last workout',
    noExercises: 'This day has no exercises. Add some in the plan.',
    switchConfirmTitle: 'Switch training day?',
    switchConfirmText: 'Completed sets of this workout will be discarded.',
    switchConfirm: 'Discard and switch',
    finishEmptyTitle: 'No set completed',
    finishEmptyText: 'This workout will be discarded.',
    finishEmptyConfirm: 'Discard workout',
    removeSet: 'Remove set',
    done: 'Completed',
    notDone: 'Not completed',
    renameForToday: 'Rename for today (plan stays unchanged)',
    dragHandle: 'Drag to reorder',
    autoEnded: 'Ended automatically after 10 minutes without a set. Complete a set to continue.',
  },

  restBar: {
    resting: 'Rest',
    over: 'Rest over',
    skip: 'Go',
    dismiss: 'OK',
  },

  summary: {
    title: 'Workout done',
    duration: 'Duration',
    sets: 'Sets',
    volume: 'Volume',
    saveBackup: 'Save backup',
    done: 'Done',
    backupSaved: 'Backup saved',
    continueWorkout: 'Continue workout',
  },

  plan: {
    addDay: 'Add training day',
    dayNamePlaceholder: 'e.g. Push A',
    addExercise: 'Add exercise',
    exerciseNamePlaceholder: 'Exercise name',
    rest: 'Rest (s)',
    sets: 'Start sets',
    targetReps: 'Target reps',
    repsFrom: 'from',
    repsTo: 'to',
    startWeight: (unit: string) => `Start weight (${unit})`,
    rename: 'Rename',
    delete: 'Delete',
    deleteDayTitle: 'Delete training day?',
    deleteExerciseTitle: 'Delete exercise?',
    deleteText: 'Past workouts stay unchanged.',
    save: 'Save',
    cancel: 'Cancel',
    exercises: (n: number) => (n === 1 ? '1 exercise' : `${n} exercises`),
  },

  history: {
    empty: 'Finished workouts will appear here.',
    back: 'History',
    start: 'Start',
    end: 'End',
    sets: (n: number) => (n === 1 ? '1 set' : `${n} sets`),
    delete: 'Delete workout',
    deleteTitle: 'Delete this workout?',
    deleteText: 'This cannot be undone. Older backups still contain it.',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    discardTitle: 'Discard changes?',
    discardText: 'Your changes to this workout will be lost.',
    discard: 'Discard',
  },

  progress: {
    tabs: { workouts: 'Workouts', exercises: 'Exercises' },
    workoutVolume: 'Volume per workout',
    otherDays: 'Other',
    back: 'Back',
    heaviest: 'Heaviest set',
    volume: 'Exercise volume',
    sets: 'Sets',
    noData: 'No completed sets of this exercise yet.',
    noWeights: 'No weights logged for this exercise.',
  },

  data: {
    backupTitle: 'Backup',
    lastBackup: 'Last backup',
    never: 'never',
    saveBackup: 'Save backup',
    restore: 'Restore from backup',
    restoreTitle: 'Replace all data?',
    restoreText: 'Your current plan and all workouts will be replaced by the backup.',
    restoreConfirm: 'Replace',
    restored: 'Backup restored',
    invalidBackup: 'This file is not a valid Liftbook backup. Nothing was changed.',
    settingsTitle: 'Settings',
    weightUnit: 'Weight unit',
    unitNames: { kg: 'Kilograms (kg)', lb: 'Pounds (lb)' },
    storageTitle: 'Storage',
    storageUsed: (kb: number) => `About ${kb} KB used on this device`,
    installed: 'Running from the home screen',
    notInstalled: 'Running in a browser tab',
    persisted: 'Persistent storage granted',
    notPersisted: 'Saved on this device. Keep backups in case the device runs out of storage.',
  },

  banners: {
    saveFailed: 'Data is NOT being saved on this device. Save a backup now.',
    corrupt: 'Stored data could not be read. It was kept aside; please restore your latest backup.',
    nearLimit: 'Storage is almost full. Save a backup.',
    notInstalled: {
      ios: 'Data may be deleted by Safari in a browser tab. Tap Share, then "Add to Home Screen", and open Liftbook from there.',
      android_prompt: 'Data may be deleted by the browser in a tab. Install Liftbook and open it from the home screen.',
      android_menu:
        'Data may be deleted by the browser in a tab. Open the browser menu (⋮), tap "Install app" or "Add to Home screen", and open Liftbook from there.',
      other: 'Data may be deleted by the browser in a tab. Install Liftbook from the browser menu and open it as an app.',
    },
    install: 'Install',
  },

  confirm: { cancel: 'Cancel' },

  errors: {
    name_required: 'A name is required.',
    invalid_rest: 'Rest must be a whole number of seconds (0 or more).',
    invalid_sets: 'Sets must be a whole number between 0 and 50.',
    invalid_reps: 'Reps must be a whole number (0 or more).',
    invalid_weight: 'Weight must be a number (0 or more).',
    not_found: 'Item not found.',
    no_days: 'Create a training day first.',
    session_running: 'A workout is already running.',
    no_running_session: 'No workout is running.',
    confirm_required: 'Please confirm first.',
    invalid_backup: 'This file is not a valid Liftbook backup.',
    invalid_time: 'The end must be after the start.',
    reopen_expired: 'Too late to continue: the last set was more than 10 minutes ago.',
  } satisfies Record<ErrorCode, string>,
};
