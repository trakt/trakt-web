<script lang="ts">
  import { replaceDrawerUrl } from "$lib/components/drawer/replaceDrawerUrl.ts";
  import { page } from "$app/state";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import Form from "$lib/components/form/Form.svelte";
  import FormInput from "$lib/components/form/FormInput.svelte";
  import SortDirectionIcon from "$lib/components/icons/SortDirectionIcon.svelte";
  import SingleSelect from "$lib/components/select/SingleSelect.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import ListPrivacySwitch from "$lib/sections/lists/components/ListPrivacySwitch.svelte";
  import { toDefaultListPrivacy } from "$lib/sections/lists/toDefaultListPrivacy.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ListPrivacy } from "$lib/requests/models/ListPrivacy";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary";
  import { useQuery } from "$lib/features/query/useQuery.ts";
  import { followersQuery } from "$lib/requests/queries/users/followersQuery.ts";
  import { iffy } from "$lib/utils/function/iffy";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  import { writable } from "$lib/utils/store/WritableSubject.ts";
  import { map } from "rxjs";
  import { onMount } from "svelte";
  import { WATCHLIST_SORT_OPTIONS } from "../constants/index.ts";
  import type { SortDirection } from "../models/SortDirection.ts";
  import ListCreatedOffer from "./ListCreatedOffer.svelte";
  import ManageCollaboratorsDrawerHost from "./ManageCollaboratorsDrawerHost.svelte";
  import { useSaveList } from "./useSaveList";


  type CreateListProps = {
    type: "create";
  };

  type UpdateListProps = {
    type: "update";
    list: MediaListSummary;
  };

  type SaveListDrawerProps = {
    onClose: () => void;
  } & (CreateListProps | UpdateListProps);

  const { onClose, ...props }: SaveListDrawerProps = $props();

  const isOpen = writable(true);

  const { user } = useUser();

  const followers = useQuery(
    user.pipe(
      map(({ slug }) => ({
        ...followersQuery({ slug }),
        enabled: props.type === "create" && slug.length > 0,
      })),
    ),
  );
  let hasFollowers = $state(false);

  onMount(() => {
    const subscription = followers.subscribe(({ data }) => {
      hasFollowers = (data?.length ?? 0) > 0;
    });
    return () => subscription.unsubscribe();
  });

  let createdList = $state<{ id: number; name: string } | null>(null);
  let isAddingCollaborators = $state(false);

  const defaultValues = iffy(() => {
    if (props.type === "create") {
      return {
        name: "",
        description: "",
        privacy: toDefaultListPrivacy($user) as ListPrivacy,
        sortBy: undefined as string | undefined,
        sortHow: undefined as SortDirection | undefined,
      };
    }

    return {
      name: props.list.name,
      description: props.list.description,
      privacy: props.list.privacy,
      sortBy: props.list.sortBy,
      sortHow: props.list.sortHow,
    };
  });

  const name = writable(defaultValues.name);
  const description = writable(defaultValues.description);
  const privacy = writable(defaultValues.privacy);
  const sortBy = writable(defaultValues.sortBy);
  const sortHow = writable(defaultValues.sortHow);

  const sortByOptions = $derived(
    WATCHLIST_SORT_OPTIONS
      .filter((option) => option.value !== undefined)
      .map((option) => ({ value: option.value as string, label: option.text() })),
  );

  const currentSortHow = $derived($sortHow ?? "desc");
  const sortDirectionLabel = $derived(
    currentSortHow === "asc"
      ? m.button_label_sort_ascending()
      : m.button_label_sort_descending(),
  );

  const { saveList, isSaving } = iffy(() =>
    props.type === "create"
      ? useSaveList({ type: "create" })
      : useSaveList({ type: "update", listId: props.list.slug }),
  );

  const listOwner = $derived(
    props.type === "update" ? props.list.user.slug : undefined,
  );
  const currentListPageOwner = $derived(
    props.type === "update" && listOwner &&
      UrlBuilder.users(listOwner).lists(props.list.slug) === page.url.pathname
      ? listOwner
      : undefined,
  );

  async function handleSubmit() {
    const owner = currentListPageOwner;

    const saved = await saveList({
      name: $name,
      description: $description,
      privacy: $privacy,
      sortBy: $sortBy,
      sortHow: $sortHow,
    });

    if (saved && !saved.isSaved) return;

    const slug = saved?.slug;
    if (owner && slug) {
      const target = UrlBuilder.users(owner).lists(slug);

      if (target !== page.url.pathname) {
        await replaceDrawerUrl(`${target}${page.url.search}`, {
          noScroll: false,
        });
      }
    }

    if (!$isOpen) return;

    if (hasFollowers && saved?.listId) {
      createdList = { id: saved.listId, name: $name };
      return;
    }

    onClose();
  }

  const isDirty = $derived(
    defaultValues.description !== $description ||
      defaultValues.name !== $name ||
      defaultValues.privacy !== $privacy ||
      defaultValues.sortBy !== $sortBy ||
      defaultValues.sortHow !== $sortHow,
  );
</script>

{#if createdList && isAddingCollaborators}
  <ManageCollaboratorsDrawerHost
    list={{ ...createdList, user: $user }}
    {onClose}
  />
{:else}
  <Drawer
    onClose={() => {
      isOpen.set(false);
      onClose();
    }}
    size="auto"
    title={createdList
      ? createdList.name
      : props.type === "create"
        ? m.page_title_create_list()
        : m.page_title_edit_list()}
    classList="trakt-save-list-drawer"
  >
    {#snippet badge()}
      {#if !createdList}
        <ListPrivacySwitch
          privacy={$privacy}
          hasLegacyState
          onChange={(next) => privacy.set(next)}
        />
      {/if}
    {/snippet}

    {#if createdList}
      <ListCreatedOffer
        onOpen={() => (isAddingCollaborators = true)}
        {onClose}
      />
    {:else}
      <Form
        onSubmit={handleSubmit}
        onCancel={onClose}
        disabled={$isSaving || !isDirty}
        isCancelDisabled={$isSaving}
        confirmButtonText={props.type === "create"
          ? m.button_text_create()
          : m.button_text_apply()}
        confirmButtonLabel={props.type === "create"
          ? m.button_label_create_list()
          : m.button_label_apply()}
      >
        <div class="trakt-list-properties">
          <FormInput
            placeholder={m.input_placeholder_lists_name()}
            onChange={(value) => name.set(value.trim())}
            disabled={$isSaving}
            value={$name}
            autofocus
            required
            validation={{
              isValid: (value) => value.trim().length > 0,
              errorText: m.validation_text_list_name(),
            }}
          />
          <FormInput
            placeholder={m.input_placeholder_lists_description()}
            onChange={description.set}
            disabled={$isSaving}
            value={$description}
          />
          {#if props.type === "update"}
            <div class="trakt-list-sort-order">
              <span>{m.text_default_sort_order()}</span>
              <div class="sort-order-controls">
                <div class="sort-order-field">
                  <SingleSelect
                    options={sortByOptions}
                    value={$sortBy}
                    placeholder={m.text_default_sort_order()}
                    disabled={$isSaving}
                    autoWidth
                    onChange={(value) => sortBy.set(value)}
                  />
                </div>
                <ActionButton
                  type="button"
                  style="flat"
                  variant="secondary"
                  label={sortDirectionLabel}
                  disabled={$isSaving}
                  onclick={() =>
                    sortHow.set(currentSortHow === "asc" ? "desc" : "asc")}
                >
                  <SortDirectionIcon direction={currentSortHow} />
                </ActionButton>
              </div>
            </div>
          {/if}
        </div>
      </Form>
    {/if}
  </Drawer>
{/if}

<style>
  :global(.trakt-save-list-drawer) {
    :global(.trakt-drawer-title-container) {
      flex-grow: 1;
      justify-content: space-between;
    }
  }

  .trakt-list-properties {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .trakt-list-sort-order {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
    width: 100%;
    margin-block-start: var(--gap-s);

    .sort-order-controls {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      gap: var(--gap-xxs);
      width: 100%;

      .sort-order-field {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
    }
  }
</style>
