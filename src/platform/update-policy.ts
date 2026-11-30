// When a downloaded app version may replace the open app (spec: app-shell "No reload of the open app
// for an update", "No reload during a workout"). Pure, so it is unit-tested.

export interface UpdateContext {
  /** A new version is downloaded and waiting. */
  pending: boolean;
  /** The app is in the background (page hidden). */
  hidden: boolean;
  /** A workout session is running. */
  running: boolean;
}

/** Apply only while the app is out of sight and no session runs; never in front of the user. */
export function shouldApplyUpdate({ pending, hidden, running }: UpdateContext): boolean {
  return pending && hidden && !running;
}
