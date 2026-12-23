import { useState } from 'react'
import {
  Heart,
  Copy,
  Check,
  Link as LinkIcon,
  CalendarHeart,
  Users,
  LogOut,
  ArrowRight,
  Pencil,
  X,
} from 'lucide-react'
import {
  createCoupleSpace,
  joinCoupleSpace,
  normalizeInviteCode,
  updateUserDisplayName,
} from '../../lib/coupleService'

function getInitialJoinCode() {
  if (typeof window === 'undefined') return ''
  try {
    const params = new URLSearchParams(window.location.search)
    return normalizeInviteCode(params.get('join') || '')
  } catch {
    return ''
  }
}

export function PairPartnerScreen({
  user,
  userProfile,
  onPaired,
  onSignOut,
}) {
  const [anniversaryDate, setAnniversaryDate] = useState('')
  const [creating, setCreating] = useState(false)
  const [createdCode, setCreatedCode] = useState('')
  const [createError, setCreateError] = useState('')

  const [joinCode, setJoinCode] = useState(() => getInitialJoinCode())
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState('')

  const [copiedState, setCopiedState] = useState('') // 'code' | 'link' | ''

  const displayName =
    userProfile?.name || user?.displayName || user?.email?.split('@')[0] || 'there'
  const emailPrefix = (user?.email || '').split('@')[0]
  const looksLikeEmailPrefix =
    Boolean(emailPrefix) && displayName.toLowerCase() === emailPrefix.toLowerCase()

  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(displayName)
  const [savingName, setSavingName] = useState(false)
  const [nameError, setNameError] = useState('')

  async function handleSaveName(e) {
    e.preventDefault()
    const trimmed = nameDraft.trim()
    if (!trimmed) {
      setNameError('Please enter your name.')
      return
    }
    setSavingName(true)
    setNameError('')
    try {
      await updateUserDisplayName(user, trimmed)
      await onPaired()
      setEditingName(false)
    } catch (err) {
      setNameError(err?.message || 'Could not update your name.')
    } finally {
      setSavingName(false)
    }
  }

  const inviteLink = createdCode
    ? `${window.location.origin}/?join=${createdCode}`
    : ''

  async function handleCopy(text, kind) {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedState(kind)
      window.setTimeout(() => setCopiedState(''), 2000)
    } catch {
      setCopiedState('')
    }
  }

  async function handleCreateSpace(e) {
    e.preventDefault()
    setCreateError('')
    setCreating(true)
    try {
      const result = await createCoupleSpace(user, anniversaryDate || null)
      setCreatedCode(result.inviteCode)
    } catch (err) {
      setCreateError(err?.message || 'Could not create your couple space.')
    } finally {
      setCreating(false)
    }
  }

  async function handleJoinSpace(e) {
    e.preventDefault()
    const normalized = normalizeInviteCode(joinCode)
    if (normalized.length !== 6) {
      setJoinError('Please enter the 6-character invite code.')
      return
    }
    setJoinError('')
    setJoining(true)
    try {
      await joinCoupleSpace(user, normalized)
      // Clean ?join= query parameter cleanly after joining
      if (window.location.search.includes('join=')) {
        const cleanUrl = window.location.pathname + window.location.hash
        window.history.replaceState({}, '', cleanUrl)
      }
      await onPaired()
    } catch (err) {
      setJoinError(err?.message || 'Could not join that couple space.')
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#FBF8F3] px-4 py-8 sm:py-12 flex flex-col">
      {/* Top sign out bar */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#B85D43] flex items-center justify-center">
            <Heart className="w-4 h-4 text-white fill-white" strokeWidth={2} />
          </div>
          <span className="font-serif text-xl font-semibold text-[#1F1B18]">
            Us.
          </span>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#B85D43] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </div>

      {/* Main onboarding content */}
      <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col justify-center">
        <div className="text-center mb-8 animate-fade-up">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85D43]">
            <Users className="w-3 h-3" />
            Pair With Partner
          </span>
          <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-semibold text-[#1F1B18]">
            Welcome, {displayName}
          </h1>
          {editingName ? (
            <form
              onSubmit={handleSaveName}
              className="mt-3 flex flex-col items-center gap-2 max-w-xs mx-auto"
            >
              <div className="flex items-center gap-2 w-full">
                <input
                  type="text"
                  maxLength={40}
                  value={nameDraft}
                  onChange={(e) => {
                    setNameDraft(e.target.value)
                    setNameError('')
                  }}
                  placeholder="Enter your first name"
                  aria-label="Your display name"
                  className="flex-1 min-w-0 rounded-full bg-white border border-[#EDE6DC] px-4 py-1.5 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                  autoFocus
                  required
                />
                <button
                  type="submit"
                  disabled={savingName}
                  className="px-3.5 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer disabled:opacity-60"
                >
                  {savingName ? '...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingName(false)
                    setNameError('')
                  }}
                  aria-label="Cancel editing name"
                  className="p-1.5 rounded-full text-[#6E655E] hover:bg-[#F6F1EA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {nameError && (
                <p role="alert" className="text-xs text-[#9E4D36]">
                  {nameError}
                </p>
              )}
            </form>
          ) : (
            <div className="mt-2 flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setNameDraft(displayName)
                  setEditingName(true)
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3 text-[#B85D43]" />
                <span>
                  {looksLikeEmailPrefix ? 'Set your display name' : 'Edit name'}
                </span>
              </button>
            </div>
          )}
          <p className="mt-3 text-sm text-[#6E655E] max-w-md mx-auto">
            Create a private space for just the two of you, or enter your partner&apos;s invite code to connect right away.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-up">
          {/* Card 1: Create Our Space */}
          <div className="card-hero rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
            {createdCode ? (
              <div className="space-y-5 text-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5F1] border border-[#C9E1D4] text-[11px] font-semibold uppercase tracking-wider text-[#2E9E6E]">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                    Space Created
                  </span>
                  <h2 className="mt-3 font-serif text-2xl font-semibold text-[#1F1B18]">
                    Your Invite Code
                  </h2>
                  <p className="mt-1 text-xs text-[#6E655E]">
                    Share this code or link so your partner can join your private journal.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] py-5 px-4">
                  <p className="font-serif text-3xl sm:text-4xl font-bold tracking-[0.22em] text-[#1F1B18] pl-[0.22em]">
                    {createdCode}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(createdCode, 'code')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
                  >
                    {copiedState === 'code' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2E9E6E]" />
                        <span className="text-[#2E9E6E]">Copied!</span>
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
                    onClick={() => handleCopy(inviteLink, 'link')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
                  >
                    {copiedState === 'link' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2E9E6E]" />
                        <span className="text-[#2E9E6E]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <LinkIcon className="w-3.5 h-3.5 text-[#B85D43]" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onPaired}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <span>Enter Our Space</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateSpace} className="space-y-4 flex flex-col h-full justify-between">
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center">
                    <Heart className="w-5 h-5 text-[#B85D43] fill-[#B85D43]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1F1B18]">
                      Create Our Space
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#6E655E]">
                      Start a fresh private journal and get a 6-character code to invite your partner.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="onboarding-anniversary"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#6E655E] mb-1.5"
                    >
                      <CalendarHeart className="w-3.5 h-3.5 text-[#B85D43]" />
                      <span>
                        Anniversary Date <span className="text-[#9E958C]">(optional)</span>
                      </span>
                    </label>
                    <input
                      id="onboarding-anniversary"
                      type="date"
                      value={anniversaryDate}
                      onChange={(e) => setAnniversaryDate(e.target.value)}
                      className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  {createError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2"
                    >
                      {createError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={creating}
                    className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {creating ? 'Creating space...' : 'Create Our Space'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Card 2: Join Partner's Space */}
          <div className="card-soft rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
            <form onSubmit={handleJoinSpace} className="space-y-4 flex flex-col h-full justify-between">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center">
                  <LinkIcon className="w-5 h-5 text-[#B85D43]" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#1F1B18]">
                    Join Partner&apos;s Space
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E655E]">
                    Already have an invite code from your partner? Enter it below to link your accounts.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="join-invite-code"
                    className="block text-xs font-medium text-[#6E655E] mb-1.5"
                  >
                    6-Character Invite Code
                  </label>
                  <input
                    id="join-invite-code"
                    type="text"
                    maxLength={6}
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(normalizeInviteCode(e.target.value))
                      setJoinError('')
                    }}
                    placeholder="K9P2QX"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-4 py-3 text-center text-lg font-serif font-semibold tracking-[0.22em] text-[#1F1B18] placeholder:text-[#B0A69D] placeholder:tracking-[0.18em] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {joinError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2"
                  >
                    {joinError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={joining || joinCode.length < 6}
                  className="w-full py-3 rounded-full bg-[#1F1B18] hover:bg-[#332C28] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {joining ? 'Joining space...' : 'Join Partner\u2019s Space'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
