import { BehaviorSubject } from 'rxjs';
import type { EditableSection } from './EditableSection.ts';

function byDocumentPosition(a: EditableSection, b: EditableSection) {
  return a.node.compareDocumentPosition(b.node) &
    Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
}

export function createSectionRegistry() {
  const sections = new BehaviorSubject<ReadonlyArray<EditableSection>>([]);

  const withoutNode = (node: HTMLElement) =>
    sections.value.filter((section) => section.node !== node);

  return {
    sections: sections.asObservable(),
    register: (section: EditableSection) =>
      sections.next(
        [...withoutNode(section.node), section].sort(byDocumentPosition),
      ),
    unregister: (node: HTMLElement) => sections.next(withoutNode(node)),
  };
}
