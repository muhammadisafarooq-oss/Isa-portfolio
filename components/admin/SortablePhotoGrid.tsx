"use client";

import { useState } from "react";
import Image from "next/image";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Photo } from "@/lib/types";
import { getPhotoUrl } from "@/lib/types";

interface Props {
  photos: Photo[];
  coverId: string | null;
  supabaseUrl: string;
  onReorder: (photos: Photo[]) => void;
  onSetCover: (id: string) => void;
  onDeleteRequest: (photo: Photo) => void;
}

export function SortablePhotoGrid({
  photos,
  coverId,
  supabaseUrl,
  onReorder,
  onSetCover,
  onDeleteRequest,
}: Props) {
  const [items, setItems] = useState(photos);

  // Sync external changes (new uploads)
  if (photos.length !== items.length) {
    setItems(photos);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((p) => p.id === active.id);
    const newIndex = items.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);
    onReorder(reordered);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((p) => p.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {items.map((photo, i) => (
            <SortablePhotoCard
              key={photo.id}
              photo={photo}
              index={i}
              isCover={photo.id === coverId}
              supabaseUrl={supabaseUrl}
              onSetCover={() => onSetCover(photo.id)}
              onDelete={() => onDeleteRequest(photo)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortablePhotoCard({
  photo,
  index,
  isCover,
  supabaseUrl,
  onSetCover,
  onDelete,
}: {
  photo: Photo;
  index: number;
  isCover: boolean;
  supabaseUrl: string;
  onSetCover: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: photo.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  const url = getPhotoUrl(photo.storage_path, supabaseUrl, { w: 400, q: 80 });

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative aspect-square overflow-hidden bg-white/5 border ${
        isCover ? "border-yellow-400/50" : "border-white/8"
      }`}
    >
      {/* Drag handle area (whole card) */}
      <div
        {...attributes}
        {...listeners}
        className="absolute inset-0 cursor-grab active:cursor-grabbing z-10"
      />

      {/* Thumbnail */}
      <Image
        src={url}
        alt={photo.original_filename}
        fill
        className="object-cover"
        unoptimized={photo.storage_path.startsWith("http")}
      />

      {/* Overlay — actions */}
      <div className="absolute inset-0 bg-void/0 group-hover:bg-void/60 transition-colors duration-200 z-20">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
          <button
            onClick={(e) => { e.stopPropagation(); onSetCover(); }}
            title={isCover ? "Current cover" : "Set as cover"}
            className={`text-xs px-2 py-1 rounded-sm font-sans uppercase tracking-[0.1em] transition-colors ${
              isCover
                ? "bg-yellow-400/30 text-yellow-300 border border-yellow-400/40"
                : "bg-white/10 text-white/70 hover:bg-white/20 border border-white/20"
            }`}
          >
            {isCover ? "★ Cover" : "☆ Cover"}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="text-xs px-2 py-1 font-sans uppercase tracking-[0.1em] bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 transition-colors rounded-sm"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Order number */}
      <div className="absolute top-1.5 left-1.5 bg-void/60 text-white/50 font-sans text-xs tabular-nums px-1.5 py-0.5 z-20 pointer-events-none">
        {String(index + 1).padStart(2, "0")}
      </div>
    </div>
  );
}
