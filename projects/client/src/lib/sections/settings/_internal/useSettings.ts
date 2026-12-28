import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { GENRES } from '$lib/features/filters/_internal/genres.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { Theme } from '$lib/features/theme/models/Theme.ts';
import type { MutationFailureMode } from '$lib/features/query/models/MutationFailureMode.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { changeEmailRequest } from '$lib/requests/queries/users/changeEmailRequest.ts';
import { saveSettingsRequest } from '$lib/requests/queries/users/saveSettingsRequest.ts';
import { anyTrue } from '$lib/utils/store/anyTrue.ts';
import type { Genre, SettingsRequest } from '@trakt/api';
import { map } from 'rxjs';

type HandleSettingsProps = {
  request: () => Promise<boolean>;
  action: string;
};

type SetGenresProps = {
  loved: Genre[];
  disliked: Genre[];
  action: 'genres' | 'disliked_genres';
};

type UserSettingsRequest = SettingsRequest['user'] & {
  username?: string;
};

function toKnownGenres(genres: Genre[] | undefined): Genre[] {
  return (genres ?? []).filter((genre) => GENRES.includes(genre));
}

function mapToDarkKnight(theme: Theme) {
  switch (theme) {
    case Theme.Light:
      return 'false' as const;
    case Theme.Dark:
      return 'true' as const;
    case Theme.System:
      return 'auto' as const;
  }
}

export function useSettings() {
  // useUser is now memoized + multicasted; the same instance backs Profile's
  // direct `$user` bindings and these slices, so no local shareReplay wrapper
  // is needed anymore.
  const { user } = useUser();
  const { track } = useTrack(AnalyticsEvent.Settings);

  const useSettingsMutation = (onFailure: MutationFailureMode) =>
    useMutation(
      defineMutation({
        key: 'user:save-settings',
        request: ({ request }: HandleSettingsProps) => request(),
        invalidations: ({ data }) =>
          data ? [InvalidateAction.User.Settings] : [],
        onFailure,
        failureMessage: () => m.error_text_failed_update(),
      }),
    );

  const formChange = useSettingsMutation('inline');
  const toggleChange = useSettingsMutation('toast');
  const backgroundChange = useSettingsMutation('silent');

  const toSave =
    ({ mutate }: Pick<typeof formChange, 'mutate'>) =>
    async (props: HandleSettingsProps): Promise<boolean> => {
      const hasSaved = await mutate(props);
      if (hasSaved) track({ settings: props.action });

      return hasSaved;
    };

  const saveForm = toSave(formChange);
  const saveToggle = toSave(toggleChange);
  const saveInBackground = toSave(backgroundChange);

  const setGenres = ({ loved, disliked, action }: SetGenresProps) =>
    saveForm({
      request: () =>
        saveSettingsRequest({
          body: {
            browsing: {
              genres: { favorites: loved, disliked },
            },
          },
        }),
      action,
    });

  const setTheme = async (theme: Theme) => {
    const payload = {
      browsing: {
        dark_knight: mapToDarkKnight(theme),
      },
    };

    await saveToggle({
      request: () => saveSettingsRequest({ body: payload }),
      action: 'theme',
    });
  };

  const toLocaleChange = (locale: string) => ({
    request: () => saveSettingsRequest({ body: { browsing: { locale } } }),
    action: 'locale',
  });

  return {
    isSavingSettings: anyTrue([
      formChange.isPending,
      toggleChange.isPending,
      backgroundChange.isPending,
    ]),
    spoilers: user.pipe(
      map(($user) => ({
        isHidden: Boolean($user.preferences.isSpoilerHidden),
        set: (isEnabled: boolean) => {
          const spoilerStatus = isEnabled
            ? ('hide' as const)
            : ('show' as const);

          const payload = {
            browsing: {
              spoilers: {
                episodes: spoilerStatus,
                shows: spoilerStatus,
                movies: spoilerStatus,
              },
            },
          };

          return saveToggle({
            request: () => saveSettingsRequest({ body: payload }),
            action: 'spoilers',
          });
        },
      })),
    ),
    email: user.pipe(
      map(($user) => ({
        value: $user.email,
        set: (email: string) => {
          if (!$user.email) return Promise.resolve(false);

          return saveForm({
            request: () => changeEmailRequest({ email }),
            action: 'email',
          });
        },
      })),
    ),
    profile: user.pipe(
      map(($user) => ({
        isPrivate: Boolean($user.isPrivate),
        displayName: $user.name.full,
        location: $user.location ?? '',
        about: $user.about ?? '',
        birthday: $user.birthday,
        username: $user.username,
        setPrivate: (isPrivate: boolean) =>
          saveToggle({
            request: () =>
              saveSettingsRequest({ body: { user: { private: isPrivate } } }),
            action: 'profile',
          }),
        set: (settings: UserSettingsRequest) => {
          const payload: SettingsRequest = {
            user: { ...settings },
          };

          return saveForm({
            request: () => saveSettingsRequest({ body: payload }),
            action: 'profile',
          });
        },
      })),
    ),
    genres: user.pipe(
      map(($user) => ({
        loved: toKnownGenres($user?.genres?.loved),
        disliked: toKnownGenres($user?.genres?.disliked),
      })),
    ),
    setGenres,
    theme: { set: setTheme },
    watchAgain: user.pipe(
      map(($user) => ({
        hasWatchAgain: $user.preferences.hasWatchAgain,

        set: (hasWatchAgain: boolean) => {
          const payload = {
            browsing: {
              watch_only_once: !hasWatchAgain,
            },
          };

          return saveToggle({
            request: () => saveSettingsRequest({ body: payload }),
            action: 'watch_only_once',
          });
        },
      })),
    ),
    ratingPrompt: user.pipe(
      map(($user) => ({
        showRatingPrompt: $user.preferences.showRatingPrompt,

        set: (showRatingPrompt: boolean) => {
          const payload = {
            browsing: {
              show_rating_prompt: showRatingPrompt,
            },
          };

          return saveToggle({
            request: () => saveSettingsRequest({ body: payload }),
            action: 'show_rating_prompt',
          });
        },
      })),
    ),
    locale: {
      set: (locale: string) => saveToggle(toLocaleChange(locale)),
      backfill: (locale: string) => saveInBackground(toLocaleChange(locale)),
    },
  };
}
