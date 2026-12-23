import { Heart } from 'lucide-react'
import { DigitalJar } from '../components/love-jar/DigitalJar'
import { SurpriseBox } from '../components/love-jar/SurpriseBox'
import { OurSongs } from '../components/love-jar/OurSongs'

export function LoveJar({
  coupleId,
  myUid,
  myName,
  partnerUid,
  partnerName,
  isPaired = true,
  isProfileLocked = false,
  notes,
  onAddNote,
  onDeleteNote,
  surpriseBox,
  onUpdateSurpriseBox,
  songs,
  onAddSong,
  onTogglePinSong,
  onDeleteSong,
}) {
  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="animate-fade-up">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1B18] flex items-center gap-2.5">
          <span>Love Jar</span>
          <Heart className="w-5 h-5 text-[#B85D43] fill-[#B85D43]" />
        </h1>
        <p className="mt-1 text-sm text-[#6E655E]">
          Small folded notes for ordinary days, and a little surprise waiting to be unwrapped.
        </p>
      </header>

      <DigitalJar
        myUid={myUid}
        myName={myName}
        partnerUid={partnerUid}
        partnerName={partnerName}
        isPaired={isPaired}
        isProfileLocked={isProfileLocked}
        notes={notes}
        onAddNote={onAddNote}
        onDeleteNote={onDeleteNote}
      />

      <SurpriseBox
        coupleId={coupleId}
        surpriseBox={surpriseBox}
        myUid={myUid}
        myName={myName}
        partnerName={partnerName}
        onUpdateSurpriseBox={onUpdateSurpriseBox}
      />

      <OurSongs
        myUid={myUid}
        myName={myName}
        partnerName={partnerName}
        songs={songs}
        onAddSong={onAddSong}
        onTogglePin={onTogglePinSong}
        onDeleteSong={onDeleteSong}
      />
    </div>
  )
}
