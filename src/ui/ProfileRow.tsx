// Profile buttons on the start screen (spec: profiles, "Switching profiles"); shown with two or more profiles.
import { useState } from 'preact/hooks';
import { switchProfile, THEME_COLORS } from '../domain/profiles';
import type { ProfilesApi } from './Root';
import { strings } from './strings';

export function ProfileRow({ profiles, running }: { profiles: ProfilesApi; running: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const { list } = profiles;
  return (
    <div class="profile-row-wrap">
      <div class="profile-row" role="radiogroup" aria-label={strings.profiles.who}>
        {list.profiles.map((p) => {
          const active = p.id === list.active_profile_id;
          return (
            <button
              key={p.id}
              role="radio"
              aria-checked={active}
              class={`profile-pill ${active ? 'active' : ''}`}
              style={{ '--pill': THEME_COLORS[p.theme].accent, '--pill-text': THEME_COLORS[p.theme].accent_text }}
              onClick={() => {
                const code = profiles.run((l) => switchProfile(l, p.id, running));
                setError(code ? strings.errors[code] : null);
              }}
            >
              <span class="swatch" />
              {p.name}
            </button>
          );
        })}
      </div>
      {error && <p class="error-text">{error}</p>}
    </div>
  );
}
