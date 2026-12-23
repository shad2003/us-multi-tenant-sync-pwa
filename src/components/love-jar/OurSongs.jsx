import { useMemo, useState } from 'react'
import {
  Music,
  Disc3,
  Plus,
  ExternalLink,
  Trash2,
  Star,
  X,
  Check,
} from 'lucide-react'

function getPlatformLabel(url) {
  if (!url) return ''
  try {
    const host = new URL(url).hostname.toLowerCase()
    if (host.includes('spotify')) return 'Spotify'
    if (host.includes('youtube') || host.includes('youtu.be')) return 'YouTube'
    if (host.includes('music.apple')) return 'Apple Music'
    return 'Listen'
  } catch {
    return 'Listen'
  }
}

export function OurSongs({
  myUid,
  myName = 'You',
  partnerName = 'Your Partner',
  songs,
  onAddSong,
  onTogglePin,
  onDeleteSong,
}) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const orderedSongs = useMemo(() => {
    return [...songs].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
  }, [songs])

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !artist.trim()) {
      setError('Please enter both a song title and artist.')
      return
    }
    const cleanUrl = url.trim()
    if (cleanUrl) {
      try {
        const parsed = new URL(cleanUrl)
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          setError('Please paste an http(s) Spotify or YouTube link.')
          return
        }
      } catch {
        setError('Please enter a valid Spotify or YouTube URL.')
        return
      }
    }

    onAddSong({
      id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      artist: artist.trim(),
      url: cleanUrl,
      note: note.trim(),
      pinned: songs.length === 0,
      authorUid: myUid,
      authorName: myName,
    })

    setTitle('')
    setArtist('')
    setUrl('')
    setNote('')
    setError('')
    setShowForm(false)
  }

  return (
    <section
      aria-labelledby="our-song-heading"
      className="animate-fade-up"
      style={{ animationDelay: '140ms' }}
    >
      <div className="card-soft rounded-3xl p-6 sm:p-8 space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#EDE6DC]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <Music className="w-5 h-5 text-[#B85D43]" strokeWidth={1.8} />
            </div>
            <div>
              <h2
                id="our-song-heading"
                className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18]"
              >
                Our Song
              </h2>
              <p className="text-xs text-[#6E655E]">
                A little playlist of melodies that feel like us
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev)
              setError('')
            }}
            className="inline-flex items-center gap-1.5 self-start sm:self-center px-4 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
          >
            {showForm ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Song</span>
              </>
            )}
          </button>
        </div>

        {/* Inline Add Song Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-5 space-y-3.5 animate-fade-up"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="song-title"
                  className="block text-xs font-medium text-[#6E655E] mb-1"
                >
                  Song Title
                </label>
                <input
                  id="song-title"
                  type="text"
                  maxLength={70}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    setError('')
                  }}
                  placeholder="e.g., Until I Found You"
                  className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3.5 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="song-artist"
                  className="block text-xs font-medium text-[#6E655E] mb-1"
                >
                  Artist
                </label>
                <input
                  id="song-artist"
                  type="text"
                  maxLength={60}
                  value={artist}
                  onChange={(e) => {
                    setArtist(e.target.value)
                    setError('')
                  }}
                  placeholder="e.g., Stephen Sanchez"
                  className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3.5 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="song-url"
                className="block text-xs font-medium text-[#6E655E] mb-1"
              >
                Spotify or YouTube Link <span className="text-[#9E958C]">(optional)</span>
              </label>
              <input
                id="song-url"
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  setError('')
                }}
                placeholder="https://open.spotify.com/track/..."
                className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3.5 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
            </div>

            <div>
              <label
                htmlFor="song-note"
                className="block text-xs font-medium text-[#6E655E] mb-1"
              >
                Why is it special?
              </label>
              <textarea
                id="song-note"
                rows={2}
                maxLength={160}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="A short memory or feeling tied to this song..."
                className="w-full resize-none rounded-xl bg-white border border-[#EDE6DC] px-3.5 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2"
              >
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-full text-xs font-medium text-[#6E655E] hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Song</span>
              </button>
            </div>
          </form>
        )}

        {/* Songs List */}
        {orderedSongs.length > 0 ? (
          <div className="space-y-3">
            {orderedSongs.map((song) => {
              const platform = getPlatformLabel(song.url)
              return (
                <article
                  key={song.id}
                  className={`rounded-2xl p-4 sm:p-5 border transition-colors ${
                    song.pinned
                      ? 'bg-[#F6F1EA] border-[#D9C9B8]'
                      : 'bg-[#FBF8F3] border-[#EDE6DC]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Minimal vinyl disc tile */}
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                        song.pinned
                          ? 'bg-[#B85D43] border-transparent text-white'
                          : 'bg-white border-[#EDE6DC] text-[#B85D43]'
                      }`}
                    >
                      <Disc3 className="w-5 h-5" strokeWidth={1.75} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-serif text-lg font-semibold text-[#1F1B18] leading-tight">
                              {song.title}
                            </h3>
                            {song.pinned && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#EDE6DC] text-[10px] font-semibold uppercase tracking-wider text-[#B85D43]">
                                Favourite
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6E655E] mt-0.5">
                            {song.artist}
                            {song.authorName || song.addedBy
                              ? ` · Added by ${
                                  (song.authorUid
                                    ? song.authorUid === myUid
                                    : (song.authorName || song.addedBy) === myName)
                                    ? 'you'
                                    : song.authorName || song.addedBy || partnerName
                                }`
                              : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onTogglePin(song.id)}
                            aria-label={
                              song.pinned
                                ? `Unpin ${song.title}`
                                : `Mark ${song.title} as favourite song`
                            }
                            title={song.pinned ? 'Unpin favourite' : 'Mark as favourite'}
                            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                              song.pinned
                                ? 'text-[#B85D43] hover:bg-white'
                                : 'text-[#B0A69D] hover:text-[#B85D43] hover:bg-white'
                            }`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${song.pinned ? 'fill-[#B85D43]' : ''}`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSong(song.id)}
                            aria-label={`Delete ${song.title}`}
                            className="p-1.5 rounded-full text-[#B0A69D] hover:text-[#B85D43] hover:bg-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {song.note && (
                        <p className="mt-2.5 text-sm italic font-serif text-[#4C433D] leading-relaxed">
                          &ldquo;{song.note}&rdquo;
                        </p>
                      )}

                      {song.url && (
                        <div className="mt-3">
                          <a
                            href={song.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] hover:border-[#B85D43]/50 hover:text-[#B85D43] transition-colors"
                          >
                            <ExternalLink className="w-3 h-3 text-[#B85D43]" />
                            <span>Open in {platform}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-[#6E655E] text-center py-6">
            No songs saved yet. Tap &ldquo;Add Song&rdquo; to add the first track to your playlist.
          </p>
        )}
      </div>
    </section>
  )
}
