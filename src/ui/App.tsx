// App frame: tabs, banners, confirm dialog, wake lock and update wiring.
import { useEffect, useRef, useState } from 'preact/hooks';
import { activeSession, runningSession } from '../domain/session';
import { requestPersistence, type StorageStatus } from '../platform/environment';
import { canPromptInstall, onInstallChange, promptInstall } from '../platform/install';
import { currentPlatform, installNotice } from '../platform/platform';
import { storageNotice } from '../platform/storage-notice';
import { setupUpdates } from '../platform/updates';
import { setWakeLockWanted } from '../platform/wake-lock';
import { Banner, ConfirmDialog, type ConfirmRequest } from './common';
import { DataScreen } from './DataScreen';
import { HistoryScreen } from './HistoryScreen';
import { PlanScreen } from './PlanScreen';
import { ProfileRow } from './ProfileRow';
import type { ProfilesApi } from './Root';
import { useStore } from './store';
import { applyLanguage, strings } from './strings';
import { WorkoutScreen } from './WorkoutScreen';

type Tab = 'workout' | 'plan' | 'history' | 'data';

export function App({ storageKey, profiles }: { storageKey: string; profiles: ProfilesApi }) {
  const multi = profiles.list.profiles.length >= 2;
  const profileName = profiles.list.profiles.find((p) => p.id === profiles.list.active_profile_id)?.name ?? null;
  const store = useStore(storageKey, multi ? profileName : null);
  // The profile's language drives the live string table before anything renders (design L2).
  const language = store.state.settings.language;
  applyLanguage(language);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const [tab, setTab] = useState<Tab>('workout');
  // Opening a workout in History from another tab (design S3 of improve-start-screen).
  const [historyRequest, setHistoryRequest] = useState<{ id: string; nonce: number } | null>(null);
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [canInstall, setCanInstall] = useState(canPromptInstall());
  const [installed, setInstalled] = useState(false);
  const running = runningSession(store.state) !== null;
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    void requestPersistence().then(setStatus);
    if (import.meta.env.PROD) setupUpdates(() => runningRef.current);
  }, []);

  useEffect(() => setWakeLockWanted(running), [running]);
  useEffect(() => onInstallChange(() => setCanInstall(canPromptInstall())), []);

  const install = async () => {
    if ((await promptInstall()) === 'accepted') setInstalled(true);
  };
  const notice = installNotice(currentPlatform(), canInstall);

  const B = strings.banners;
  return (
    <div class="app">
      <div class="banners">
        {store.saveFailed && <Banner kind="error">{B.saveFailed}</Banner>}
        {store.corrupt && <Banner kind="error">{B.corrupt}</Banner>}
        {store.nearLimit && <Banner kind="warning">{B.nearLimit}</Banner>}
        {storageNotice(status) === 'banner_not_installed' && !installed && (
          <Banner kind="warning">
            {B.notInstalled[notice]}
            {notice === 'android_prompt' && (
              <button class="btn banner-action" onClick={() => void install()}>
                {B.install}
              </button>
            )}
          </Banner>
        )}
      </div>

      <main class="content">
        {!(tab === 'workout' && activeSession(store.state)) && (
          <header class="brand">
            <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={28} height={28} />
            <span>{strings.appName}</span>
          </header>
        )}
        {tab === 'workout' && !activeSession(store.state) && multi && <ProfileRow profiles={profiles} running={running} />}
        {tab === 'workout' && <WorkoutScreen
            store={store}
            confirm={setRequest}
            goToPlan={() => setTab('plan')}
            onWorkoutStart={() => void requestPersistence().then(setStatus)}
            onOpenWorkout={(id) => {
              setHistoryRequest({ id, nonce: Date.now() });
              setTab('history');
            }}
          />}
        {tab === 'plan' && <PlanScreen store={store} confirm={setRequest} />}
        {/* Kept mounted so an unsaved edit survives a tab switch (design H8). */}
        <div hidden={tab !== 'history'}>
          <HistoryScreen store={store} confirm={setRequest} request={historyRequest} />
        </div>
        {tab === 'data' && <DataScreen store={store} status={status} confirm={setRequest} profiles={profiles} running={running} />}
      </main>

      <nav class="tabs">
        {(['workout', 'plan', 'history', 'data'] as const).map((t) => (
          <button key={t} class={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {strings.tabs[t]}
            {t === 'workout' && running && <span class="dot" />}
          </button>
        ))}
      </nav>

      <ConfirmDialog request={request} onClose={() => setRequest(null)} />
    </div>
  );
}
