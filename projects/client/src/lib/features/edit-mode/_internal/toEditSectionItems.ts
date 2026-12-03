import type { EditableSection } from './EditableSection.ts';
import type { EditSectionItem } from './EditSectionItem.ts';

type ToEditSectionItemsParams = {
  sections: ReadonlyArray<Pick<EditableSection, 'id' | 'title' | 'orderId'>>;
  order?: ReadonlyArray<string>;
};

/**
 * One row per section id, in page order. Sections sharing an id (e.g. a list
 * and its skeleton) collapse into the first one, since they hide together.
 */
export function toEditSectionItems({
  sections,
  order,
}: ToEditSectionItemsParams): EditSectionItem[] {
  const items = sections
    .filter(
      (section, index) =>
        sections.findIndex((other) => other.id === section.id) === index,
    )
    .map((section) => ({
      key: section.id,
      title: section.title,
      orderId: section.orderId,
    }));

  if (!order) return items;

  const rank = (item: EditSectionItem) => {
    const index = item.orderId ? order.indexOf(item.orderId) : -1;
    return index < 0 ? order.length : index;
  };

  return [...items].sort((a, b) => rank(a) - rank(b));
}
