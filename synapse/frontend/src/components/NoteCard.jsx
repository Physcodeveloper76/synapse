import React, { useState } from 'react';
import EnergyTagBadge from './EnergyTagBadge';
import { format } from 'date-fns';

export default function NoteCard({ note, onClick, onDelete, onPin }) {
  const [hovered, setHovered] = useState(false);

  const snippet = note.content
    ? note.content.replace(/<[^>]+>/g, '').slice(0, 120)
    : 'No content';

  return (
    <div
      className={`relative card-hover group cursor-pointer animate-slide-up
                  ${note.isPinned ? 'ring-1 ring-brand-500/40' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick(note)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(note)}
    >
      {/* Pin indicator */}
      {note.isPinned && (
        <div className="absolute top-3 right-3 text-brand-400 text-xs">📌</div>
      )}

      {/* Header */}
      <div className="flex items-start gap-2 mb-3 pr-6">
        <h3 className="font-semibold text-white text-sm leading-snug flex-1 truncate">
          {note.title}
        </h3>
      </div>

      {/* Energy tag */}
      {note.energyTag && (
        <div className="mb-2">
          <EnergyTagBadge tag={note.energyTag} />
        </div>
      )}

      {/* Snippet */}
      <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 mb-3">
        {snippet}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-600">
          {format(new Date(note.updatedAt), 'MMM d, yyyy')}
        </span>

        {/* Action buttons appear on hover */}
        <div className={`flex items-center gap-1 transition-opacity duration-150
                        ${hovered ? 'opacity-100' : 'opacity-0'}`}>
          <button
            className="btn-ghost p-1.5 text-xs"
            title={note.isPinned ? 'Unpin' : 'Pin'}
            onClick={(e) => { e.stopPropagation(); onPin(note); }}
          >
            {note.isPinned ? '📌' : '📍'}
          </button>
          <button
            className="btn-ghost p-1.5 text-xs text-red-400 hover:text-red-300"
            title="Archive note"
            onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8l1 12a2 2 0 002 2h8a2 2 0 002-2L19 8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
