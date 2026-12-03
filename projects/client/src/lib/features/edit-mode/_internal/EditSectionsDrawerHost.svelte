<script lang="ts">
  import { page } from "$app/state";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import VisibilityIcon from "$lib/components/icons/VisibilityIcon.svelte";
  import ReorderDrawer from "$lib/components/reorder/ReorderDrawer.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { assertDefined } from "$lib/utils/assert/assertDefined.ts";
  import { onMount } from "svelte";
  import type { EditSectionItem } from "./EditSectionItem.ts";
  import { getEditModeContext } from "./getEditModeContext.ts";
  import { toEditSectionItems } from "./toEditSectionItems.ts";
  import { toEditSectionsApplyTracking } from "./toEditSectionsApplyTracking.ts";

  const { onClose }: { onClose: () => void } = $props();

  const { sectionRegistry, sectionOrder, hiddenSections } = assertDefined(
    getEditModeContext(),
    "Expected the edit sections drawer inside EditModeProvider",
  );
  const sections = sectionRegistry.sections;
  const order = sectionOrder.active;

  let draftHidden = $state<Readonly<Record<string, boolean>>>({});
  let isReset = $state(false);

  const { track: trackOpen } = useTrack(AnalyticsEvent.EditSectionsOpen);
  const { track: trackApply } = useTrack(AnalyticsEvent.EditSectionsApply);

  // Route template only, never a pathname, so no user slugs reach analytics.
  const route = page.route.id;

  onMount(() => {
    if (route) trackOpen({ page: route });
  });

  const isHidden = (id: string) => draftHidden[id] ?? hiddenSections.read(id);

  const hiddenChanges = $derived(
    Object.fromEntries(
      Object.entries(draftHidden).filter(
        ([id, hidden]) => hidden !== hiddenSections.read(id),
      ),
    ),
  );

  const items = $derived(
    toEditSectionItems({ sections: $sections, order: $order?.ids }),
  );

  const defaultOrder = $derived(
    $order
      ? toEditSectionItems({ sections: $sections, order: $order.defaults }).map(
          (item) => item.key,
        )
      : undefined,
  );

  const isCustomized = $derived(items.some((item) => isHidden(item.key)));

  function showAllSections() {
    isReset = true;
    draftHidden = Object.fromEntries(items.map((item) => [item.key, false]));
  }

  function toggleHidden(id: string) {
    draftHidden = { ...draftHidden, [id]: !isHidden(id) };
  }

  const keysOf = (list: ReadonlyArray<EditSectionItem>) =>
    list.map((item) => item.key).join("|");

  function apply(next: EditSectionItem[]) {
    if ($order) {
      sectionOrder.save(
        next.flatMap((item) => (item.orderId ? [item.orderId] : [])),
      );
    }

    if (route) {
      trackApply(
        toEditSectionsApplyTracking({
          page: route,
          isReordered: keysOf(next) !== keysOf(items),
          isVisibilityChanged: Object.keys(hiddenChanges).length > 0,
          isReset,
        }),
      );
    }

    hiddenSections.apply(hiddenChanges);

    return Promise.resolve(true);
  }
</script>

<ReorderDrawer
  title={m.drawer_title_edit_sections()}
  {items}
  isLoading={false}
  hasPosters={false}
  isReorderable={$order != null}
  hasPendingChanges={Object.keys(hiddenChanges).length > 0}
  onApply={apply}
  reset={{ defaultOrder, isCustomized, onReset: showAllSections }}
  {onClose}
>
  {#snippet rowActions(item)}
    {@const hidden = isHidden(item.key)}
    <ActionButton
      style="ghost"
      label={hidden
        ? m.button_label_show_section({ section: item.title })
        : m.button_label_hide_section({ section: item.title })}
      onclick={() => toggleHidden(item.key)}
    >
      <VisibilityIcon state={hidden ? "hidden" : "visible"} />
    </ActionButton>
  {/snippet}
</ReorderDrawer>
