'use client'

import { Media } from '@/components/Media'
import { THEME } from '@/lib/constants'
import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/cn'
import React, { useState } from 'react'

interface PerfumeNote {
  name: string
  description?: string
  image?: (string | null) | MediaType
  intensity: 'top' | 'middle' | 'base'
}

interface PerfumeNotesProps {
  notes: PerfumeNote[]
}

export const PerfumeNotes: React.FC<PerfumeNotesProps> = ({ notes }) => {
  const [selectedNote, setSelectedNote] = useState<PerfumeNote | null>(null)

  if (!notes?.length) {
    return null
  }

  // Group notes by intensity
  const topNotes = notes.filter(note => note.intensity === 'top')
  const middleNotes = notes.filter(note => note.intensity === 'middle')
  const baseNotes = notes.filter(note => note.intensity === 'base')

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'top':
        return THEME.COLORS.PERFUME_NOTES.TOP
      case 'middle':
        return THEME.COLORS.PERFUME_NOTES.MIDDLE
      case 'base':
        return THEME.COLORS.PERFUME_NOTES.BASE
      default:
        return THEME.COLORS.PERFUME_NOTES.DEFAULT
    }
  }

  const getIntensityLabel = (intensity: string) => {
    switch (intensity) {
      case 'top':
        return 'Top Notes'
      case 'middle':
        return 'Middle Notes'
      case 'base':
        return 'Base Notes'
      default:
        return 'Notes'
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Fragrance Notes</h2>
        <p className="text-gray-600">
          Discover the beautiful layers of this fragrance
        </p>
      </div>

      {/* Perfume Notes Pyramid */}
      <div className="space-y-6">
        {/* Top Notes */}
        {topNotes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Top Notes</h3>
            <div className="flex flex-wrap gap-3">
              {topNotes.map((note, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedNote(note)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full border transition-all hover:scale-105',
                    getIntensityColor('top'),
                    selectedNote?.name === note.name && 'ring-2 ring-yellow-300'
                  )}
                >
                  {note.image && (
                    <div className="w-6 h-6 rounded-full overflow-hidden">
                      <Media
                        resource={note.image}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <span className="font-medium">{note.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Middle Notes */}
        {middleNotes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Middle Notes</h3>
            <div className="flex flex-wrap gap-3">
              {middleNotes.map((note, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedNote(note)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full border transition-all hover:scale-105',
                    getIntensityColor('middle'),
                    selectedNote?.name === note.name && 'ring-2 ring-orange-300'
                  )}
                >
                  {note.image && (
                    <div className="w-6 h-6 rounded-full overflow-hidden">
                      <Media
                        resource={note.image}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <span className="font-medium">{note.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Base Notes */}
        {baseNotes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Base Notes</h3>
            <div className="flex flex-wrap gap-3">
              {baseNotes.map((note, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedNote(note)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full border transition-all hover:scale-105',
                    getIntensityColor('base'),
                    selectedNote?.name === note.name && 'ring-2 ring-amber-300'
                  )}
                >
                  {note.image && (
                    <div className="w-6 h-6 rounded-full overflow-hidden">
                      <Media
                        resource={note.image}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <span className="font-medium">{note.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Selected Note Details */}
      {selectedNote && (
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="flex items-start gap-4">
            {selectedNote.image && (
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                <Media
                  resource={selectedNote.image}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="text-lg font-semibold text-gray-900">
                  {selectedNote.name}
                </h4>
                <span className={cn(
                  'px-2 py-1 text-xs font-medium rounded-full border',
                  getIntensityColor(selectedNote.intensity)
                )}>
                  {getIntensityLabel(selectedNote.intensity)}
                </span>
              </div>
              {selectedNote.description && (
                <p className="text-gray-600">{selectedNote.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fragrance Pyramid Visual */}
      <div className="bg-gradient-to-b from-yellow-50 via-orange-50 to-amber-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Fragrance Pyramid</h3>
        <div className="space-y-4">
          {/* Top Notes */}
          {topNotes.length > 0 && (
            <div className="text-center">
              <div className={`inline-block ${THEME.COLORS.PERFUME_NOTES.TOP} px-4 py-2 rounded-full text-sm font-medium mb-2`}>
                Top Notes
              </div>
              <div className="flex justify-center flex-wrap gap-2">
                {topNotes.map((note, index) => (
                  <span key={index} className="bg-white px-3 py-1 rounded-full text-sm border">
                    {note.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Middle Notes */}
          {middleNotes.length > 0 && (
            <div className="text-center">
              <div className={`inline-block ${THEME.COLORS.PERFUME_NOTES.MIDDLE} px-4 py-2 rounded-full text-sm font-medium mb-2`}>
                Middle Notes
              </div>
              <div className="flex justify-center flex-wrap gap-2">
                {middleNotes.map((note, index) => (
                  <span key={index} className="bg-white px-3 py-1 rounded-full text-sm border">
                    {note.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Base Notes */}
          {baseNotes.length > 0 && (
            <div className="text-center">
              <div className={`inline-block ${THEME.COLORS.PERFUME_NOTES.BASE} px-4 py-2 rounded-full text-sm font-medium mb-2`}>
                Base Notes
              </div>
              <div className="flex justify-center flex-wrap gap-2">
                {baseNotes.map((note, index) => (
                  <span key={index} className="bg-white px-3 py-1 rounded-full text-sm border">
                    {note.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
