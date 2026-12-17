// All UI text in one place (spec: localization, design L2). English is the base table;
// German lives in strings.de.ts and must have the same shape (`Strings`).
//
// `strings` is the live table: applyLanguage() copies the chosen table into it in place, so
// module constants like `const D = strings.data` stay valid. Do not capture leaf values
// (strings or functions) at module level; read them during render.
import type { ErrorCode, Language } from '../domain/types';
import { de } from './strings.de';

const en = {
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
    switchUnit: (unit: string) => `Show this exercise in ${unit}`,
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
    share: 'Share summary',
    copied: 'Summary copied',
    shareFailed: 'Could not share or copy the summary.',
    shortcutFailed: 'Shortcut export failed. Save the backup here instead.',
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
    language: 'Language',
    languageNames: { en: 'English', de: 'Deutsch' },
    healthReminder: 'Google Health reminder',
    healthReminderHint: 'Remind me to start and stop "Strength training" in the Google Health app.',
    shortcutTitle: 'Export via Shortcut',
    shortcutHint: 'When you finish a workout, your shortcut puts the summary in Notes and saves the backup to Downloads.',
    shortcutName: 'Shortcut name',
    shortcutNameRequired: 'Enter the name of your shortcut.',
    shortcutStepsTitle: 'Set up the shortcut once in the Shortcuts app',
    shortcutSteps: (name: string) => [
      `New shortcut, named exactly "${name}".`,
      'Add "Create Note" and use "Shortcut Input" as the note text.',
      'Add "Get Clipboard".',
      'Add "Set Name" for the clipboard: liftbook-backup-, then "Current Date" (format yyyy-MM-dd), then .json.',
      'Add "Save File": destination Downloads, turn off "Ask Where to Save", turn on "Overwrite If File Exists".',
      'Add "Copy to Clipboard" with an empty text to clear the clipboard.',
    ],
    shortcutClipboardNote: 'Liftbook puts the backup on the clipboard for a moment. The last step clears it.',
    shortcutTest: 'Test shortcut',
    shortcutTestText: (when: string) => `Liftbook test · ${when}`,
    shortcutOpened: 'Shortcut started. Check Notes and Downloads.',
    shortcutNotOpened: 'The shortcut did not open. Check the name and try again.',
    shortcutClipboardFailed: 'Could not copy the backup. The shortcut was not started.',
    storageTitle: 'Storage',
    storageUsed: (kb: number) => `About ${kb} KB used on this device`,
    installed: 'Running from the home screen',
    notInstalled: 'Running in a browser tab',
    persisted: 'Persistent storage granted',
    notPersisted: 'Saved on this device. Keep backups in case the device runs out of storage.',
  },

  health: {
    start: 'Start "Strength training" in the Google Health app now.',
    stop: 'Stop "Strength training" in the Google Health app.',
    dismiss: 'Dismiss',
  },

  swap: {
    button: (name: string) => `Swap ${name}`,
    title: (name: string) => `Swap ${name}`,
    scope: 'Swap for',
    scopes: { today: 'Today only', plan: 'Also in plan' },
    newName: 'New exercise name',
    use: 'Use',
    noCandidates: 'No other exercises in the plan. Enter a new name.',
    remove: 'Remove from this workout',
    removeTitle: (name: string) => `Remove ${name}?`,
    removeText: (done: number) =>
      `${done === 1 ? '1 completed set' : `${done} completed sets`} will be deleted from this workout. The plan stays unchanged.`,
    removeConfirm: 'Remove',
  },

  addExercise: {
    button: '+ Exercise',
    title: 'Add exercise',
    scope: 'Add for',
  },

  template: {
    use: 'Use template: Push/Pull/Legs (6 days)',
    hint: '6 training days with exercises, rest times, sets and rep targets. Start weights stay empty; you can change everything afterwards.',
  },

  guide: {
    open: (name: string) => `Details for ${name}`,
    primary: 'Main muscle',
    secondary: 'Also works',
    alternatives: 'Alternatives',
    noAlternatives: 'No alternatives in the catalog.',
    scope: 'Change for',
    rename: 'Rename for today',
    swap: 'Swap…',
    chooseType: 'Choose exercise type',
    search: 'Search exercises',
    noResults: 'No exercise found.',
    noLink: 'No exercise type',
    notLinked: 'Not linked to an exercise type yet. Link it to see muscles, alternatives and an animation.',
    addAnimation: 'Add animation',
    replaceAnimation: 'Replace animation',
    replaceAsk: (file: string) => `Replace the current animation with ${file}?`,
    replaceConfirm: 'Replace',
    unsupported: 'Not an animated image or video. Tip: save the GIF to Files and pick it there.',
    storageFull: 'Storage is full. The animation was not saved; earlier ones are kept.',
    failed: 'The animation could not be saved.',
    close: 'Close',
    muscles: {
      chest: 'Chest', front_delts: 'Front delts', side_delts: 'Side delts', rear_delts: 'Rear delts', lats: 'Lats',
      upper_back: 'Upper back', traps: 'Traps', lower_back: 'Lower back', biceps: 'Biceps', triceps: 'Triceps',
      forearms: 'Forearms', quadriceps: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', calves: 'Calves',
      abs: 'Abs', adductors: 'Adductors', abductors: 'Abductors',
    },
    equipment: {
      barbell: 'Barbell', dumbbell: 'Dumbbell', cable: 'Cable', machine: 'Machine', bodyweight: 'Bodyweight',
      ez_bar: 'EZ bar', kettlebell: 'Kettlebell', band: 'Band', other: 'Other',
    },
  },

  media: {
    title: 'Exercise animations',
    text: 'Animations stay on this device only and are shared by all profiles. They are not part of backups: keep the files (for example in iCloud Drive) to import them again.',
    import: 'Import files',
    count: (n: number) => (n === 1 ? '1 animation on this device' : `${n} animations on this device`),
    assign: (file: string) => `Exercise for ${file}`,
    choose: 'Choose exercise',
    skip: 'Skip',
    save: 'Save',
    saved: (n: number) => (n === 1 ? '1 animation saved.' : `${n} animations saved.`),
    replaces: 'replaces the current one',
    removeAll: 'Remove all',
    removeAllTitle: 'Remove all animations?',
    removeAllText: 'All imported animations are deleted from this device. Workout data stays unchanged.',
    removeAllConfirm: 'Remove all',
  },

  profiles: {
    who: 'Who is training?',
    title: 'Profiles',
    active: 'Active',
    switchTo: 'Switch',
    name: 'Name of the active profile',
    color: 'Color',
    colorNames: { orange: 'Orange', blue: 'Blue', pink: 'Pink', violet: 'Violet', cyan: 'Cyan' },
    newPlaceholder: 'New profile name',
    add: 'Add profile',
    delete: (name: string) => `Delete ${name}`,
    deleteTitle: (name: string) => `Delete profile "${name}"?`,
    deleteText: 'Its plan, workouts and settings are deleted permanently. Save a backup of that profile first if you might need it.',
    deleteConfirm: 'Delete profile',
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

  export: {
    skipped: (names: string) => `Skipped: ${names}`,
  },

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
    name_taken: 'This name is already taken.',
    profile_active: 'The active profile cannot be deleted. Switch to another profile first.',
    switch_blocked: 'Finish the running workout before switching profiles.',
    not_in_plan: "This exercise is not in this day's plan, so it can only be swapped for today.",
    plan_not_empty: 'The template can only be used while the plan has no training days.',
  } satisfies Record<ErrorCode, string>,
};

export type Strings = typeof en;

type Tree = { [key: string]: unknown };

function cloneTree<T>(source: T): T {
  const out: Tree = {};
  for (const [key, value] of Object.entries(source as Tree)) {
    out[key] = value !== null && typeof value === 'object' ? cloneTree(value) : value;
  }
  return out as T;
}

function assignTree(target: Tree, source: Tree): void {
  for (const [key, value] of Object.entries(source)) {
    if (value !== null && typeof value === 'object') assignTree(target[key] as Tree, value as Tree);
    else target[key] = value;
  }
}

/** The live string table; always read through it. */
export const strings: Strings = cloneTree(en);

const TABLES: Record<Language, Strings> = { en, de };
let current: Language = 'en';

/** Switches the live table to `language` (no-op when already active). */
export function applyLanguage(language: Language): void {
  if (language === current) return;
  assignTree(strings as unknown as Tree, TABLES[language] as unknown as Tree);
  current = language;
}

export const currentLanguage = (): Language => current;
