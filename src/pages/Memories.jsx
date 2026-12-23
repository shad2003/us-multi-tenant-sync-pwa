import { useMemo, useState } from 'react'
import { Plus, Calendar, MapPin, Images, Heart } from 'lucide-react'
import { MEMORY_ALBUMS } from '../lib/storage'
import { formatPrettyDate, parseLocalDate } from '../lib/dates'
import { AddMemoryModal } from '../components/memories/AddMemoryModal'
import { MemoryLightbox } from '../components/memories/MemoryLightbox'

const TILT_CLASSES = [
  '-rotate-[0.8deg]',
  'rotate-[0.7deg]',
  '-rotate-[0.5deg]',
  'rotate-[0.9deg]',
  'rotate-[0.3deg]',
  '-rotate-[0.7deg]',
]

export function Memories({
  coupleId,
  myUid,
  myName = 'You',
  partnerName = 'Your Partner',
  memories,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
}) {
  const [selectedAlbum, setSelectedAlbum] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingMemory, setEditingMemory] = useState(null)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const filteredMemories = useMemo(() => {
    const sorted = [...memories].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    if (selectedAlbum === 'All') return sorted
    return sorted.filter((m) => m.album === selectedAlbum)
  }, [memories, selectedAlbum])

  const albumCounts = useMemo(() => {
    const counts = { All: memories.length }
    for (const album of MEMORY_ALBUMS) {
      if (album !== 'All') {
        counts[album] = memories.filter((m) => m.album === album).length
      }
    }
    return counts
  }, [memories])

  function handleDelete(id) {
    onDeleteMemory(id)
    setLightboxIndex(null)
  }

  function handleOpenAdd() {
    setEditingMemory(null)
    setShowAddModal(true)
  }

  function handleOpenEdit(memory) {
    setLightboxIndex(null)
    setEditingMemory(memory)
    setShowAddModal(true)
  }

  function handleCloseMemoryModal() {
    setShowAddModal(false)
    setEditingMemory(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1B18] flex items-center gap-2.5">
            <span>Our Memories</span>
            <Heart className="w-5 h-5 text-[#B85D43] fill-[#B85D43]" />
          </h1>
          <p className="mt-1 text-sm text-[#6E655E]">
            Little Polaroids of every smile, call, and milestone we keep close.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-center px-5 py-2.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.25} />
          <span>Add Memory</span>
        </button>
      </header>

      {/* Album Filter Chips */}
      <div
        role="tablist"
        aria-label="Filter memories by album"
        className="animate-fade-up flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
        style={{ animationDelay: '50ms' }}
      >
        {MEMORY_ALBUMS.map((album) => {
          const active = selectedAlbum === album
          return (
            <button
              key={album}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedAlbum(album)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium border transition-colors duration-150 cursor-pointer ${
                active
                  ? 'bg-[#B85D43] text-white border-transparent'
                  : 'bg-white text-[#6E655E] border-[#EDE6DC] hover:bg-[#F6F1EA] hover:text-[#1F1B18]'
              }`}
            >
              <span>{album}</span>
              <span
                className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[#F6F1EA] text-[#6E655E]'
                }`}
              >
                {albumCounts[album] || 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* Polaroid Photo Grid */}
      {filteredMemories.length > 0 ? (
        <div
          className="animate-fade-up grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-2"
          style={{ animationDelay: '100ms' }}
        >
          {filteredMemories.map((memory, idx) => {
            const dateObj = parseLocalDate(memory.date)
            const tiltClass = TILT_CLASSES[idx % TILT_CLASSES.length]

            return (
              <button
                key={memory.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`polaroid-card group relative text-left rounded-xl p-3 pb-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D43]/40 ${tiltClass}`}
              >
                {/* Minimal masking tape accent */}
                <span
                  aria-hidden="true"
                  className="polaroid-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4.5 rounded-[2px] rotate-[1deg] z-10 pointer-events-none"
                />

                {/* Photo */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#F6F1EA]">
                  <img
                    src={memory.image}
                    alt={memory.caption}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 text-[10px] font-semibold uppercase tracking-wide text-[#1F1B18] border border-[#EDE6DC]">
                    {memory.album}
                  </span>
                </div>

                {/* Handwritten Caption */}
                <div className="mt-3.5 px-1">
                  <p className="font-handwritten text-[22px] leading-snug text-[#1F1B18] line-clamp-2 min-h-[2.8rem]">
                    {memory.caption}
                  </p>

                  {/* Date & Location */}
                  <div className="mt-2.5 pt-2.5 border-t border-[#EDE6DC] flex items-center justify-between gap-2 text-[11px] text-[#6E655E]">
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3 text-[#B85D43]" />
                      {dateObj ? formatPrettyDate(dateObj) : memory.date}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-[#B85D43] shrink-0" />
                      <span className="truncate">{memory.location}</span>
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="animate-fade-up card-soft rounded-3xl p-10 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center">
            <Images className="w-7 h-7 text-[#B85D43]" strokeWidth={1.6} />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-[#1F1B18]">
            No memories in {selectedAlbum} yet
          </h2>
          <p className="mt-1.5 text-sm text-[#6E655E] max-w-xs mx-auto">
            Add your favourite photo from this chapter to start filling the album.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add a memory</span>
          </button>
        </div>
      )}

      {showAddModal && (
        <AddMemoryModal
          key={editingMemory ? editingMemory.id : 'new-memory'}
          coupleId={coupleId}
          myUid={myUid}
          myName={myName}
          initialMemory={editingMemory}
          defaultAlbum={selectedAlbum}
          onClose={handleCloseMemoryModal}
          onAddMemory={onAddMemory}
          onUpdateMemory={onUpdateMemory}
        />
      )}

      {lightboxIndex !== null && (
        <MemoryLightbox
          myUid={myUid}
          myName={myName}
          partnerName={partnerName}
          memories={filteredMemories}
          activeIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}
