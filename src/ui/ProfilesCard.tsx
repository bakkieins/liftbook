// Profiles card on the Data screen (spec: profiles): switch, rename, color, add, delete.
import { useState } from 'preact/hooks';
import { addProfile, renameProfile, setProfileTheme, switchProfile, THEME_COLORS, THEMES } from '../domain/profiles';
import { defaultNewId, type ErrorCode } from '../domain/types';
import { type ConfirmRequest, Field } from './common';
import type { ProfilesApi } from './Root';
import { strings } from './strings';

const P = strings.profiles;

export function ProfilesCard({
  profiles,
  running,
  confirm,
}: {
  profiles: ProfilesApi;
  running: boolean;
  confirm: (r: ConfirmRequest) => void;
}) {
  const { list } = profiles;
  const active = list.profiles.find((p) => p.id === list.active_profile_id)!;
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const report = (code: ErrorCode | null) => {
    setError(code ? strings.errors[code] : null);
    return code === null;
  };

  const add = () => {
    if (report(profiles.run((l) => addProfile(l, newName, defaultNewId)))) setNewName('');
  };

  return (
    <div class="card">
      <h2>{P.title}</h2>
      <ul class="profile-list">
        {list.profiles.map((p) => {
          const isActive = p.id === active.id;
          return (
            <li key={p.id}>
              <span class="swatch" style={{ background: THEME_COLORS[p.theme].accent }} />
              <span class="grow">{p.name}</span>
              {isActive ? (
                <span class="muted">{P.active}</span>
              ) : (
                <>
                  <button class="btn" onClick={() => report(profiles.run((l) => switchProfile(l, p.id, running)))}>
                    {P.switchTo}
                  </button>
                  <button
                    class="icon-btn"
                    aria-label={P.delete(p.name)}
                    onClick={() =>
                      confirm({
                        title: P.deleteTitle(p.name),
                        text: P.deleteText,
                        confirmLabel: P.deleteConfirm,
                        onConfirm: () => report(profiles.remove(p.id)),
                      })
                    }
                  >
                    ✕
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <label class="stack-label">
        <span class="muted">{P.name}</span>
        <Field value={active.name} ariaLabel={P.name} onCommit={(name) => report(profiles.run((l) => renameProfile(l, active.id, name)))} />
      </label>

      <p class="muted">{P.color}</p>
      <div class="theme-swatches" role="radiogroup" aria-label={P.color}>
        {THEMES.map((theme) => (
          <button
            key={theme}
            role="radio"
            aria-checked={active.theme === theme}
            aria-label={P.colorNames[theme]}
            class={`theme-swatch ${active.theme === theme ? 'active' : ''}`}
            style={{ background: THEME_COLORS[theme].accent }}
            onClick={() => report(profiles.run((l) => setProfileTheme(l, active.id, theme)))}
          />
        ))}
      </div>

      <div class="row">
        <input
          class="field grow"
          type="text"
          autoComplete="off"
          placeholder={P.newPlaceholder}
          aria-label={P.newPlaceholder}
          value={newName}
          onInput={(e) => setNewName((e.target as HTMLInputElement).value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button class="btn" onClick={add}>
          {P.add}
        </button>
      </div>
      {error && <p class="error-text">{error}</p>}
    </div>
  );
}
