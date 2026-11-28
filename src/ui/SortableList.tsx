// Drag-and-drop list (design D6). SortableJS moves the DOM; we revert it and let Preact re-render.
// On touch, a drag needs a short hold on the handle, so a scroll swipe never reorders.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import Sortable from 'sortablejs';

interface Props {
  onMove: (from: number, to: number) => void;
  /** CSS class of the drag handle; nested lists need distinct handles. */
  handle?: string;
  children: ComponentChildren;
  class?: string;
}

export function SortableList({ onMove, children, class: className, handle = 'drag-handle' }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  useEffect(() => {
    if (!container.current) return;
    const sortable = Sortable.create(container.current, {
      handle: `.${handle}`,
      animation: 150,
      forceFallback: true,
      fallbackTolerance: 3,
      delay: 300,
      delayOnTouchOnly: true,
      touchStartThreshold: 5,
      ghostClass: 'drag-ghost',
      chosenClass: 'drag-chosen',
      onEnd(event) {
        const { oldIndex, newIndex, item, from } = event;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        // Revert Sortable's DOM move so Preact stays the only owner of the DOM.
        from.removeChild(item);
        from.insertBefore(item, from.children[oldIndex] ?? null);
        onMoveRef.current(oldIndex, newIndex);
      },
    });
    return () => sortable.destroy();
  }, []);

  return (
    <div ref={container} class={className}>
      {children}
    </div>
  );
}

export function DragHandle({ label, handle = 'drag-handle' }: { label: string; handle?: string }) {
  return (
    <span class={`drag-handle ${handle}`} role="button" aria-label={label} title={label}>
      ≡
    </span>
  );
}
