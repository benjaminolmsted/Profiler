import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function SortableRow({ id, rank, text }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex cursor-grab touch-none select-none gap-3 rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] py-2 pl-2 pr-3 active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <span className="shrink-0 pt-0.5 text-xs tabular-nums text-[#737373]">
        {rank}.
      </span>
      <span
        className="shrink-0 px-1 text-[#737373]"
        aria-hidden
      >
        <span className="text-lg leading-none">⋮⋮</span>
      </span>
      <span className="min-w-0 flex-1 leading-relaxed text-[#e5e5e5]">
        {text}
      </span>
    </li>
  )
}

/** Index-based sortable ids match current array order after each parent update. */
export default function RankedSentencesList({ sentences, onReorder }) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const itemIds = sentences.map((_, i) => String(i))

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = itemIds.indexOf(String(active.id))
    const newIndex = itemIds.indexOf(String(over.id))
    if (oldIndex === -1 || newIndex === -1) return
    onReorder(arrayMove(sentences, oldIndex, newIndex))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        <ol className="m-0 list-none space-y-2 p-0 text-sm leading-relaxed">
          {sentences.map((s, i) => (
            <SortableRow
              key={String(i)}
              id={String(i)}
              rank={i + 1}
              text={s}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  )
}
