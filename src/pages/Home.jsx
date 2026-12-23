import { useState } from 'react'
import { Copy, Check, Link2, UserPlus } from 'lucide-react'
import { HomeHeader } from '../components/home/HomeHeader'
import { LoveCounter } from '../components/home/LoveCounter'
import { MoodSection } from '../components/home/MoodSection'
import { SendHugButton } from '../components/home/SendHugButton'
import { ImportantDates } from '../components/ImportantDates'
import { GoodnightReasons } from '../components/home/GoodnightReasons'
import { DailyReminder } from '../components/home/DailyReminder'

function InvitePartnerBanner({ inviteCode, onShowToast }) {
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const inviteUrl = `${window.location.origin}/?join=${inviteCode}`

  async function handleCopy(text, kind) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    if (kind === 'code') {
      setCopiedCode(true)
      onShowToast?.('Invite code copied!')
      window.setTimeout(() => setCopiedCode(false), 1800)
    } else {
      setCopiedLink(true)
      onShowToast?.('Invite link copied!')
      window.setTimeout(() => setCopiedLink(false), 1800)
    }
  }

  return (
    <div className="animate-fade-up rounded-3xl bg-[#F6F1EA] border border-[#DFD2C3] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-full bg-white border border-[#EDE6DC] flex items-center justify-center shrink-0">
          <UserPlus className="w-4 h-4 text-[#B85D43]" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1F1B18]">
            Waiting for your partner to join
          </p>
          <p className="text-xs text-[#6E655E] mt-0.5">
            Share code{' '}
            <span className="font-mono font-bold tracking-widest text-[#B85D43] bg-white px-2 py-0.5 rounded-md border border-[#EDE6DC]">
              {inviteCode}
            </span>{' '}
            or send them the invite link below.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <button
          type="button"
          onClick={() => handleCopy(inviteCode, 'code')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer"
        >
          {copiedCode ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#2E9E6E]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#B85D43]" />
              <span>Copy Code</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleCopy(inviteUrl, 'link')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export function Home({
  myUid,
  myName,
  myAvatarUrl,
  partnerUid,
  partnerName,
  partnerAvatarUrl,
  isPaired = true,
  inviteCode = '',
  isProfileLocked = false,
  onSwitchUser,
  onOpenProfile,
  onShowToast,
  anniversaryDate,
  nextMeetDate,
  onChangeAnniversary,
  onChangeNextMeet,
  moods,
  onSelectMood,
  onChangeNote,
  onReactToNote,
  hugStats,
  onSendHug,
  importantDates,
  onAddDate,
  onDeleteDate,
  goodnight,
  onSaveGoodnight,
  reasons,
  onAddReason,
  onDeleteReason,
}) {
  return (
    <div className="space-y-6 sm:space-y-7">
      {!isPaired && inviteCode && (
        <InvitePartnerBanner inviteCode={inviteCode} onShowToast={onShowToast} />
      )}

      <HomeHeader
        myUid={myUid}
        myName={myName}
        myAvatarUrl={myAvatarUrl}
        partnerName={partnerName}
        partnerAvatarUrl={partnerAvatarUrl}
        isPaired={isPaired}
        isProfileLocked={isProfileLocked}
        onSwitchUser={onSwitchUser}
        onOpenProfile={onOpenProfile}
      />

      <LoveCounter
        anniversaryDate={anniversaryDate}
        nextMeetDate={nextMeetDate}
        onChangeAnniversary={onChangeAnniversary}
        onChangeNextMeet={onChangeNextMeet}
      />

      <MoodSection
        myUid={myUid}
        myName={myName}
        myAvatarUrl={myAvatarUrl}
        partnerUid={partnerUid}
        partnerName={partnerName}
        partnerAvatarUrl={partnerAvatarUrl}
        isPaired={isPaired}
        isProfileLocked={isProfileLocked}
        moods={moods}
        onSelectMood={onSelectMood}
        onChangeNote={onChangeNote}
        onReactToNote={onReactToNote}
      />

      <SendHugButton
        myUid={myUid}
        partnerName={partnerName}
        isPaired={isPaired}
        hugStats={hugStats}
        onSendHug={onSendHug}
      />

      <ImportantDates
        dates={importantDates}
        onAddDate={onAddDate}
        onDeleteDate={onDeleteDate}
      />

      <GoodnightReasons
        myUid={myUid}
        myName={myName}
        partnerName={partnerName}
        goodnight={goodnight}
        onSaveGoodnight={onSaveGoodnight}
        reasons={reasons}
        onAddReason={onAddReason}
        onDeleteReason={onDeleteReason}
      />

      <DailyReminder myName={myName} partnerName={partnerName} isPaired={isPaired} />
    </div>
  )
}
