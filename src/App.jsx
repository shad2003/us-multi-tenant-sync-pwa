import { useCallback, useEffect, useRef, useState } from 'react'
import { signOut } from 'firebase/auth'
import { CloudOff, LogOut, X } from 'lucide-react'
import { DesktopSidebar, MobileBottomNav } from './components/Navigation'
import { FloatingHearts } from './components/FloatingHearts'
import { Toast } from './components/Toast'
import { ProfileModal } from './components/ProfileModal'
import { Avatar } from './components/Avatar'
import { LoginScreen } from './components/auth/LoginScreen'
import { PairPartnerScreen } from './components/auth/PairPartnerScreen'
import { useCouple } from './context/CoupleContext'
import { auth, isFirebaseConfigured } from './lib/firebase'
import { isCloudinaryConfigured } from './lib/cloudinary'
import {
  updateUserAvatarUrl,
  updateUserDisplayName,
} from './lib/coupleService'
import {
  sendPushNotification,
  subscribeToForegroundMessages,
} from './lib/notifications'
import {
  cloudMarkLetterOpened,
  cloudPatchCouple,
  cloudPinSong,
  cloudPutBucketItem,
  cloudPutImportantDate,
  cloudPutJarNote,
  cloudPutLetter,
  cloudPutMemory,
  cloudPutReason,
  cloudPutSong,
  cloudRemoveBucketItem,
  cloudRemoveImportantDate,
  cloudRemoveJarNote,
  cloudRemoveLetter,
  cloudRemoveMemory,
  cloudRemoveReason,
  cloudRemoveSong,
  cloudSaveDailyAnswers,
  cloudSaveGoodnight,
  cloudSaveQuiz,
  cloudSaveSurpriseBox,
  cloudSetNoteReaction,
  cloudToggleBucketItem,
  cloudUpdateMemory,
  cloudUpdateUserMood,
  seedCoupleSpaceIfNeeded,
  subscribeToCoupleData,
} from './lib/cloudSync'
import {
  DEMO_PARTNERS,
  EMPTY_MOOD,
  loadBucketList,
  loadDailyAnswers,
  loadGoodnight,
  loadImportantDates,
  loadJarNotes,
  loadLetters,
  loadLocalMoods,
  loadLocalProfiles,
  loadLocalState,
  loadMemories,
  loadQuiz,
  loadReasons,
  loadSongs,
  loadSurpriseBox,
  saveBucketList,
  saveDailyAnswers,
  saveGoodnight,
  saveImportantDates,
  saveJarNotes,
  saveLetters,
  saveLocalAnniversary,
  saveLocalHugs,
  saveLocalMoods,
  saveLocalNextMeet,
  saveLocalProfiles,
  saveMemories,
  saveQuiz,
  saveReasons,
  saveSongs,
  saveSurpriseBox,
} from './lib/storage'
import { Home } from './pages/Home'
import { Memories } from './pages/Memories'
import { Letters } from './pages/Letters'
import { LoveJar } from './pages/LoveJar'
import { Play } from './pages/Play'

const HEART_SYMBOLS = ['🤍', '🤎', '🧡', '🫂', '✨', '♡']
const DEMO_SESSION_KEY = 'us_demo_unlocked'

function createHeartBurst() {
  const batchId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  return Array.from({ length: 16 }, (_, idx) => ({
    id: `${batchId}-${idx}`,
    symbol: HEART_SYMBOLS[idx % HEART_SYMBOLS.length],
    left: 12 + Math.random() * 76,
    size: 20 + Math.round(Math.random() * 18),
    delay: idx * 0.065 + Math.random() * 0.08,
    duration: 2.2 + Math.random() * 1.1,
    driftX: Math.round((Math.random() - 0.5) * 90),
    scale: (0.95 + Math.random() * 0.55).toFixed(2),
    spin: Math.round((Math.random() - 0.5) * 44),
  }))
}

export default function App() {
  const {
    currentUser,
    userProfile,
    partnerProfile,
    couple,
    coupleId,
    partnerUid: contextPartnerUid,
    loading: coupleLoading,
    refreshCoupleContext,
  } = useCouple()

  const [demoUnlocked, setDemoUnlocked] = useState(() => {
    if (isFirebaseConfigured) return false
    try {
      return window.sessionStorage.getItem(DEMO_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [demoUid, setDemoUid] = useState(DEMO_PARTNERS[0].uid)
  const [demoState, setDemoState] = useState(() => loadLocalState())
  const [demoProfiles, setDemoProfiles] = useState(() => loadLocalProfiles())
  const [demoNames, setDemoNames] = useState({
    [DEMO_PARTNERS[0].uid]: DEMO_PARTNERS[0].name,
    [DEMO_PARTNERS[1].uid]: DEMO_PARTNERS[1].name,
  })

  const [syncError, setSyncError] = useState('')
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const [activeTab, setActiveTab] = useState('home')
  const [moods, setMoods] = useState(() => loadLocalMoods())
  const [memories, setMemories] = useState(() => loadMemories())
  const [letters, setLetters] = useState(() => loadLetters())
  const [importantDates, setImportantDates] = useState(() => loadImportantDates())
  const [jarNotes, setJarNotes] = useState(() => loadJarNotes())
  const [surpriseBox, setSurpriseBox] = useState(() => loadSurpriseBox())
  const [dailyAnswers, setDailyAnswers] = useState(() => loadDailyAnswers())
  const [quiz, setQuiz] = useState(() => loadQuiz())
  const [bucketList, setBucketList] = useState(() => loadBucketList())
  const [songs, setSongs] = useState(() => loadSongs())
  const [goodnight, setGoodnight] = useState(() => loadGoodnight())
  const [reasons, setReasons] = useState(() => loadReasons())
  const [showProfileModal, setShowProfileModal] = useState(false)

  const [hearts, setHearts] = useState([])
  const [toastMessage, setToastMessage] = useState('')
  const toastTimerRef = useRef(null)
  const heartTimersRef = useRef([])
  const notePushTimerRef = useRef(null)
  const lastPushedNoteRef = useRef('')
  const hasInitHugsRef = useRef(false)
  const lastSeenHugAtRef = useRef(null)
  const seededCoupleRef = useRef(null)

  const authReady = !isFirebaseConfigured || !coupleLoading
  const isUnlocked = isFirebaseConfigured ? Boolean(currentUser) : demoUnlocked
  const hasCoupleSpace = !isFirebaseConfigured || Boolean(coupleId)
  const cloudMode = isFirebaseConfigured && Boolean(currentUser) && Boolean(coupleId)

  // Dynamic identity & partner resolution
  const demoPartnerObj =
    DEMO_PARTNERS.find((p) => p.uid !== demoUid) || DEMO_PARTNERS[1]

  const myUid = isFirebaseConfigured ? currentUser?.uid || '' : demoUid
  const myName = isFirebaseConfigured
    ? userProfile?.name || currentUser?.displayName || 'You'
    : demoNames[demoUid] || 'You'
  const myEmail = isFirebaseConfigured
    ? userProfile?.email || currentUser?.email || ''
    : ''
  const myAvatarUrl = isFirebaseConfigured
    ? userProfile?.avatarUrl || ''
    : demoProfiles[demoUid]?.avatarUrl || ''
  const myTokens = isFirebaseConfigured ? userProfile?.fcmTokens || [] : []

  const partnerUid = isFirebaseConfigured ? contextPartnerUid : demoPartnerObj.uid
  const isPaired = isFirebaseConfigured
    ? Boolean(couple && Array.isArray(couple.memberIds) && couple.memberIds.length >= 2)
    : true
  const partnerName = isFirebaseConfigured
    ? partnerProfile?.name || 'Your Partner'
    : demoNames[demoPartnerObj.uid] || 'Partner'
  const partnerAvatarUrl = isFirebaseConfigured
    ? partnerProfile?.avatarUrl || ''
    : demoProfiles[demoPartnerObj.uid]?.avatarUrl || ''

  const anniversaryDate = isFirebaseConfigured
    ? couple?.anniversaryDate || demoState.anniversaryDate
    : demoState.anniversaryDate
  const nextMeetDate = isFirebaseConfigured
    ? couple?.nextMeetDate || demoState.nextMeetDate
    : demoState.nextMeetDate
  const hugStats = isFirebaseConfigured
    ? {
        hugCount: couple?.hugCount || 0,
        lastHugBy: couple?.lastHugBy || null,
        lastHugByName: couple?.lastHugByName || partnerName,
        lastHugAt: couple?.lastHugAt || null,
      }
    : {
        hugCount: demoState.hugCount || 0,
        lastHugBy: demoState.lastHugBy || null,
        lastHugByName: demoState.lastHugByName || partnerName,
        lastHugAt: demoState.lastHugAt || null,
      }

  const myUidRef = useRef(myUid)
  const partnerNameRef = useRef(partnerName)
  useEffect(() => {
    myUidRef.current = myUid
  }, [myUid])
  useEffect(() => {
    partnerNameRef.current = partnerName
  }, [partnerName])

  const triggerHeartBurst = useCallback(() => {
    const newBurst = createHeartBurst()
    const newIds = new Set(newBurst.map((h) => h.id))
    setHearts((prev) => [...prev, ...newBurst])

    const timerId = window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !newIds.has(h.id)))
    }, 4500)
    heartTimersRef.current.push(timerId)
  }, [])

  const showToast = useCallback((message) => {
    setToastMessage(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('')
    }, 3600)
  }, [])

  // Reset hug snapshot guard on sign-out or couple change
  useEffect(() => {
    if (!cloudMode) {
      hasInitHugsRef.current = false
      lastSeenHugAtRef.current = null
      seededCoupleRef.current = null
    }
  }, [cloudMode, coupleId])

  // Real-time hug notifications from live `couple` doc (via CoupleContext onSnapshot)
  useEffect(() => {
    if (!cloudMode || !couple) return
    const incomingAt = couple.lastHugAt || null
    if (!hasInitHugsRef.current) {
      hasInitHugsRef.current = true
      lastSeenHugAtRef.current = incomingAt
      return
    }
    if (incomingAt && incomingAt !== lastSeenHugAtRef.current) {
      lastSeenHugAtRef.current = incomingAt
      if (couple.lastHugBy && couple.lastHugBy !== myUidRef.current) {
        triggerHeartBurst()
        showToast(
          `${couple.lastHugByName || partnerNameRef.current} just sent you a warm hug.`
        )
      }
    }
  }, [cloudMode, couple, showToast, triggerHeartBurst])

  // Firestore real-time listeners scoped to `couples/{coupleId}`
  useEffect(() => {
    if (!cloudMode || !coupleId) return
    let unsubscribe = () => {}
    let cancelled = false

    const init = async () => {
      if (seededCoupleRef.current !== coupleId) {
        seededCoupleRef.current = coupleId
        try {
          await seedCoupleSpaceIfNeeded(coupleId, {
            myUid,
            myName,
            partnerName,
          })
        } catch (err) {
          if (!cancelled) {
            setSyncError(err?.message || 'Could not initialize your couple space.')
          }
        }
      }

      if (cancelled) return
      unsubscribe = subscribeToCoupleData(
        coupleId,
        {
          onMoods: (moodMap) => {
            setMoods(moodMap)
            setSyncError('')
          },
          onMemories: setMemories,
          onLetters: setLetters,
          onImportantDates: setImportantDates,
          onJarNotes: setJarNotes,
          onSurpriseBox: setSurpriseBox,
          onDailyAnswers: setDailyAnswers,
          onQuiz: (data) =>
            setQuiz({
              scores: data.scores && typeof data.scores === 'object' ? data.scores : {},
              answeredBy:
                data.answeredBy && typeof data.answeredBy === 'object'
                  ? data.answeredBy
                  : {},
              questions: Array.isArray(data.questions) ? data.questions : [],
            }),
          onBucketList: setBucketList,
          onSongs: setSongs,
          onGoodnight: setGoodnight,
          onReasons: setReasons,
        },
        (err) => {
          setSyncError(err?.message || 'Live sync paused. Check Firestore rules.')
        }
      )
    }

    init()

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [cloudMode, coupleId, myUid, myName, partnerName])

  // Foreground FCM messages (when app is open in active tab)
  useEffect(() => {
    if (!cloudMode) return
    let unsub = () => {}
    let cancelled = false

    subscribeToForegroundMessages((payload) => {
      const tag = payload?.data?.tag || ''
      if (tag === 'hug') return // Already displayed with floating hearts via onSnapshot
      const title = payload?.notification?.title || payload?.data?.title
      const body = payload?.notification?.body || payload?.data?.body
      if (title) {
        showToast(body ? `${title} — ${body}` : title)
      }
    }).then((fn) => {
      if (cancelled) {
        fn()
      } else {
        unsub = fn
      }
    })

    return () => {
      cancelled = true
      unsub()
    }
  }, [cloudMode, showToast])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      if (notePushTimerRef.current) window.clearTimeout(notePushTimerRef.current)
      heartTimersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const handleAuthenticated = useCallback(
    async ({ mode, partner, user }) => {
      if (mode === 'cloud') {
        await refreshCoupleContext(user)
      } else if (mode === 'demo') {
        if (partner) setDemoUid(partner)
        try {
          window.sessionStorage.setItem(DEMO_SESSION_KEY, '1')
        } catch {
          // Ignore session storage errors
        }
        setDemoUnlocked(true)
      }
    },
    [refreshCoupleContext]
  )

  const handleSignOut = useCallback(async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth)
    } else {
      try {
        window.sessionStorage.removeItem(DEMO_SESSION_KEY)
      } catch {
        // Ignore session storage errors
      }
      setDemoUnlocked(false)
    }
    setShowProfileModal(false)
    setActiveTab('home')
  }, [])

  const handleSelectTab = useCallback((tab) => {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const handleSwitchDemoUser = useCallback((nextUid) => {
    if (isFirebaseConfigured) return
    setDemoUid(nextUid)
  }, [])

  const handleChangeAnniversary = useCallback(
    (dateStr) => {
      if (cloudMode) {
        cloudPatchCouple(coupleId, { anniversaryDate: dateStr }).catch(() =>
          showToast('Could not sync anniversary date.')
        )
      } else {
        setDemoState((prev) => ({ ...prev, anniversaryDate: dateStr }))
        saveLocalAnniversary(dateStr)
      }
    },
    [cloudMode, coupleId, showToast]
  )

  const handleChangeNextMeet = useCallback(
    (dateStr) => {
      if (cloudMode) {
        cloudPatchCouple(coupleId, { nextMeetDate: dateStr }).catch(() =>
          showToast('Could not sync next meetup date.')
        )
      } else {
        setDemoState((prev) => ({ ...prev, nextMeetDate: dateStr }))
        saveLocalNextMeet(dateStr)
      }
    },
    [cloudMode, coupleId, showToast]
  )

  const handleSelectMood = useCallback(
    (targetUid, moodId) => {
      if (isFirebaseConfigured && targetUid !== myUid) return
      const updatedAt = new Date().toISOString()
      setMoods((prev) => {
        const updatedEntry = {
          ...(prev[targetUid] || EMPTY_MOOD),
          mood: moodId,
          updatedAt,
        }
        const nextMoods = { ...prev, [targetUid]: updatedEntry }
        if (cloudMode) {
          cloudUpdateUserMood(coupleId, targetUid, updatedEntry).catch(() =>
            showToast('Could not sync mood update.')
          )
        } else {
          saveLocalMoods(nextMoods)
        }
        return nextMoods
      })
    },
    [myUid, cloudMode, coupleId, showToast]
  )

  const handleChangeNote = useCallback(
    (targetUid, note) => {
      if (isFirebaseConfigured && targetUid !== myUid) return
      const updatedAt = new Date().toISOString()

      setMoods((prev) => {
        const updatedEntry = {
          ...(prev[targetUid] || EMPTY_MOOD),
          note,
          updatedAt,
          // Auto-clear saved reaction when author edits or clears their note
          reaction: null,
        }
        const nextMoods = { ...prev, [targetUid]: updatedEntry }
        if (cloudMode) {
          cloudUpdateUserMood(coupleId, targetUid, updatedEntry).catch(() => {})
          if (notePushTimerRef.current) window.clearTimeout(notePushTimerRef.current)
          const trimmed = note.trim()
          if (isPaired && trimmed && trimmed !== lastPushedNoteRef.current) {
            notePushTimerRef.current = window.setTimeout(() => {
              lastPushedNoteRef.current = trimmed
              sendPushNotification({
                coupleId,
                recipientUid: partnerUid,
                senderName: myName,
                title: `${myName} left you a little note`,
                body: trimmed.slice(0, 140),
                tag: 'note',
              })
            }, 2500)
          }
        } else {
          saveLocalMoods(nextMoods)
        }
        return nextMoods
      })
    },
    [myUid, myName, partnerUid, partnerName, isPaired, cloudMode, coupleId]
  )

  const handleReactToNote = useCallback(
    (noteOwnerUid, noteOwnerName, emoji) => {
      if (isFirebaseConfigured && noteOwnerUid === myUid) return

      setMoods((prev) => {
        const ownerEntry = prev[noteOwnerUid] || EMPTY_MOOD
        const currentEmoji = ownerEntry.reaction?.emoji || null
        const isRemoving = currentEmoji === emoji
        const nextReaction = isRemoving
          ? null
          : {
              emoji,
              byUid: myUid,
              byName: myName,
              updatedAt: new Date().toISOString(),
            }

        const nextMoods = {
          ...prev,
          [noteOwnerUid]: { ...ownerEntry, reaction: nextReaction },
        }

        if (cloudMode) {
          cloudSetNoteReaction(coupleId, noteOwnerUid, nextReaction).catch(() =>
            showToast('Could not save reaction.')
          )
          if (!isRemoving && isPaired && noteOwnerUid) {
            const noteText = (ownerEntry.note || '').trim()
            sendPushNotification({
              coupleId,
              recipientUid: noteOwnerUid,
              senderName: myName,
              title: `${myName} reacted ${emoji} to your note`,
              body: noteText ? `"${noteText.slice(0, 100)}"` : 'Open the app to see it.',
              tag: 'note-reaction',
            })
          }
        } else {
          saveLocalMoods(nextMoods)
        }

        return nextMoods
      })
    },
    [myUid, myName, isPaired, cloudMode, coupleId, showToast]
  )

  const handleSendHug = useCallback(() => {
    if (!isPaired) return
    const sentAt = new Date().toISOString()
    const nextHugs = {
      hugCount: (hugStats.hugCount || 0) + 1,
      lastHugBy: myUid,
      lastHugByName: myName,
      lastHugAt: sentAt,
    }

    // Mark as seen synchronously so the sender never receives the partner toast
    lastSeenHugAtRef.current = sentAt
    hasInitHugsRef.current = true

    if (cloudMode) {
      cloudPatchCouple(coupleId, nextHugs).catch(() => {})
      if (isPaired && partnerUid) {
        sendPushNotification({
          coupleId,
          recipientUid: partnerUid,
          senderName: myName,
          title: `${myName} sent you a warm hug`,
          body: 'Thinking of you right now.',
          tag: 'hug',
        })
      }
    } else {
      setDemoState((prev) => ({ ...prev, ...nextHugs }))
      saveLocalHugs(nextHugs)
    }

    triggerHeartBurst()
    showToast(`You just sent ${partnerName} a warm hug!`)
  }, [
    isPaired,
    hugStats.hugCount,
    myUid,
    myName,
    partnerUid,
    partnerName,
    cloudMode,
    coupleId,
    showToast,
    triggerHeartBurst,
  ])

  const handleAddMemory = useCallback(
    async (memory) => {
      if (cloudMode) {
        try {
          await cloudPutMemory(coupleId, memory)
          showToast('Memory saved & synced to both phones.')
          return true
        } catch {
          return false
        }
      }
      const next = [memory, ...memories]
      const saved = saveMemories(next)
      if (!saved) return false
      setMemories(next)
      showToast('Memory added to your scrapbook.')
      return true
    },
    [cloudMode, coupleId, memories, showToast]
  )

  const handleUpdateMemory = useCallback(
    async (id, updates) => {
      if (cloudMode) {
        try {
          await cloudUpdateMemory(coupleId, id, updates)
          setMemories((prev) =>
            prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
          )
          showToast('Memory updated & synced.')
          return true
        } catch {
          return false
        }
      }
      const next = memories.map((m) => (m.id === id ? { ...m, ...updates } : m))
      const saved = saveMemories(next)
      if (!saved) return false
      setMemories(next)
      showToast('Memory updated.')
      return true
    },
    [cloudMode, coupleId, memories, showToast]
  )

  const handleDeleteMemory = useCallback(
    (id) => {
      setMemories((prev) => {
        const next = prev.filter((m) => m.id !== id)
        if (!cloudMode) saveMemories(next)
        return next
      })
      if (cloudMode) {
        cloudRemoveMemory(coupleId, id).catch(() =>
          showToast('Could not remove memory.')
        )
      }
      showToast('Memory removed.')
    },
    [cloudMode, coupleId, showToast]
  )

  const handleOpenLetter = useCallback(
    (id) => {
      setLetters((prev) => {
        const next = prev.map((l) => (l.id === id ? { ...l, opened: true } : l))
        if (!cloudMode) saveLetters(next)
        return next
      })
      if (cloudMode) cloudMarkLetterOpened(coupleId, id).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleAddLetter = useCallback(
    (letter) => {
      setLetters((prev) => {
        const next = [letter, ...prev]
        if (!cloudMode) saveLetters(next)
        return next
      })
      if (cloudMode) {
        cloudPutLetter(coupleId, letter).catch(() =>
          showToast('Could not sync letter.')
        )
        if (isPaired && (letter.toUid || partnerUid)) {
          sendPushNotification({
            coupleId,
            recipientUid: letter.toUid || partnerUid,
            senderName: letter.fromName || myName,
            title: `New letter from ${letter.fromName || myName}`,
            body: letter.title,
            tag: 'letter',
          })
        }
      }
      showToast('Your letter is sealed and waiting.')
    },
    [cloudMode, coupleId, isPaired, myName, partnerUid, partnerName, showToast]
  )

  const handleDeleteLetter = useCallback(
    (id) => {
      setLetters((prev) => {
        const next = prev.filter((l) => l.id !== id)
        if (!cloudMode) saveLetters(next)
        return next
      })
      if (cloudMode) cloudRemoveLetter(coupleId, id).catch(() => {})
      showToast('Letter removed.')
    },
    [cloudMode, coupleId, showToast]
  )

  const handleAddDate = useCallback(
    (item) => {
      setImportantDates((prev) => {
        const next = [...prev, item]
        if (!cloudMode) saveImportantDates(next)
        return next
      })
      if (cloudMode) cloudPutImportantDate(coupleId, item).catch(() => {})
      showToast(`Added "${item.title}" to Important Dates.`)
    },
    [cloudMode, coupleId, showToast]
  )

  const handleDeleteDate = useCallback(
    (id) => {
      setImportantDates((prev) => {
        const next = prev.filter((d) => d.id !== id)
        if (!cloudMode) saveImportantDates(next)
        return next
      })
      if (cloudMode) cloudRemoveImportantDate(coupleId, id).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleAddJarNote = useCallback(
    (note) => {
      setJarNotes((prev) => {
        const next = [note, ...prev]
        if (!cloudMode) saveJarNotes(next)
        return next
      })
      if (cloudMode) cloudPutJarNote(coupleId, note).catch(() => {})
      showToast('Note folded and dropped into the jar.')
    },
    [cloudMode, coupleId, showToast]
  )

  const handleDeleteJarNote = useCallback(
    (id) => {
      setJarNotes((prev) => {
        const next = prev.filter((n) => n.id !== id)
        if (!cloudMode) saveJarNotes(next)
        return next
      })
      if (cloudMode) cloudRemoveJarNote(coupleId, id).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleUpdateSurpriseBox = useCallback(
    (nextBox) => {
      setSurpriseBox(nextBox)
      if (cloudMode) {
        cloudSaveSurpriseBox(coupleId, nextBox).catch(() =>
          showToast('Could not sync surprise box.')
        )
      } else {
        saveSurpriseBox(nextBox)
      }
      showToast('Surprise box updated.')
    },
    [cloudMode, coupleId, showToast]
  )

  const handleSubmitDailyAnswer = useCallback(
    (dateKey, submitUid, submitName, answerText) => {
      setDailyAnswers((prev) => {
        const currentDay = prev[dateKey] || {}
        const updatedDay = { ...currentDay, [submitUid]: answerText }
        const next = { ...prev, [dateKey]: updatedDay }
        if (cloudMode) {
          cloudSaveDailyAnswers(coupleId, next).catch(() => {})
        } else {
          saveDailyAnswers(next)
        }
        const otherUid = submitUid === myUid ? partnerUid : myUid
        if (otherUid && updatedDay[otherUid]?.trim()) {
          showToast('Both answers are in — revealed together!')
        } else {
          showToast(`${submitName}'s answer saved and sealed.`)
        }
        return next
      })
    },
    [cloudMode, coupleId, myUid, partnerUid, showToast]
  )

  const handleAnswerQuiz = useCallback(
    (questionId, playerUid, optionIndex) => {
      setQuiz((prev) => {
        if (typeof prev.answeredBy?.[questionId]?.[playerUid] === 'number') {
          return prev
        }
        const q = prev.questions.find((item) => item.id === questionId)
        if (!q) return prev
        const isCorrect = optionIndex === q.correctIndex
        const next = {
          ...prev,
          scores: {
            ...(prev.scores || {}),
            [playerUid]: (prev.scores?.[playerUid] || 0) + (isCorrect ? 1 : 0),
          },
          answeredBy: {
            ...(prev.answeredBy || {}),
            [questionId]: {
              ...(prev.answeredBy?.[questionId] || {}),
              [playerUid]: optionIndex,
            },
          },
        }
        if (cloudMode) {
          cloudSaveQuiz(coupleId, next).catch(() => {})
        } else {
          saveQuiz(next)
        }
        return next
      })
    },
    [cloudMode, coupleId]
  )

  const handleAddQuizQuestion = useCallback(
    (question) => {
      setQuiz((prev) => {
        const next = { ...prev, questions: [question, ...prev.questions] }
        if (cloudMode) {
          cloudSaveQuiz(coupleId, next).catch(() => {})
        } else {
          saveQuiz(next)
        }
        return next
      })
      showToast('Quiz question added.')
    },
    [cloudMode, coupleId, showToast]
  )

  const handleDeleteQuizQuestion = useCallback(
    (id) => {
      setQuiz((prev) => {
        const { [id]: _, ...restAnswered } = prev.answeredBy || {}
        const next = {
          ...prev,
          questions: prev.questions.filter((q) => q.id !== id),
          answeredBy: restAnswered,
        }
        if (cloudMode) {
          cloudSaveQuiz(coupleId, next).catch(() => {})
        } else {
          saveQuiz(next)
        }
        return next
      })
    },
    [cloudMode, coupleId]
  )

  const handleResetQuizScores = useCallback(() => {
    setQuiz((prev) => {
      const next = {
        ...prev,
        scores: {},
        answeredBy: {},
      }
      if (cloudMode) {
        cloudSaveQuiz(coupleId, next).catch(() => {})
      } else {
        saveQuiz(next)
      }
      return next
    })
    showToast('Quiz scores reset — ready for a fresh round!')
  }, [cloudMode, coupleId, showToast])

  const handleAddBucketItem = useCallback(
    (item) => {
      setBucketList((prev) => {
        const next = [item, ...prev]
        if (!cloudMode) saveBucketList(next)
        return next
      })
      if (cloudMode) cloudPutBucketItem(coupleId, item).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleToggleBucketItem = useCallback(
    (id) => {
      setBucketList((prev) => {
        const target = prev.find((i) => i.id === id)
        const nextDone = !target?.done
        const next = prev.map((i) => (i.id === id ? { ...i, done: nextDone } : i))
        if (cloudMode) {
          cloudToggleBucketItem(coupleId, id, nextDone).catch(() => {})
        } else {
          saveBucketList(next)
        }
        return next
      })
    },
    [cloudMode, coupleId]
  )

  const handleDeleteBucketItem = useCallback(
    (id) => {
      setBucketList((prev) => {
        const next = prev.filter((i) => i.id !== id)
        if (!cloudMode) saveBucketList(next)
        return next
      })
      if (cloudMode) cloudRemoveBucketItem(coupleId, id).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleAddSong = useCallback(
    (song) => {
      setSongs((prev) => {
        const next = [song, ...prev]
        if (!cloudMode) saveSongs(next)
        return next
      })
      if (cloudMode) cloudPutSong(coupleId, song).catch(() => {})
      showToast(`Added "${song.title}" to Our Song playlist.`)
    },
    [cloudMode, coupleId, showToast]
  )

  const handleTogglePinSong = useCallback(
    (id) => {
      setSongs((prev) => {
        const target = prev.find((s) => s.id === id)
        const next = prev.map((s) => ({
          ...s,
          pinned: s.id === id ? !target?.pinned : false,
        }))
        if (cloudMode) {
          cloudPinSong(coupleId, prev, id).catch(() => {})
        } else {
          saveSongs(next)
        }
        return next
      })
    },
    [cloudMode, coupleId]
  )

  const handleDeleteSong = useCallback(
    (id) => {
      setSongs((prev) => {
        const next = prev.filter((s) => s.id !== id)
        if (!cloudMode) saveSongs(next)
        return next
      })
      if (cloudMode) cloudRemoveSong(coupleId, id).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleSaveGoodnight = useCallback(
    (note) => {
      setGoodnight(note)
      if (cloudMode) {
        cloudSaveGoodnight(coupleId, note).catch(() => {})
        if (isPaired && partnerUid) {
          sendPushNotification({
            coupleId,
            recipientUid: partnerUid,
            senderName: myName,
            title: `Goodnight from ${myName}`,
            body: note.message.slice(0, 140),
            tag: 'goodnight',
          })
        }
      } else {
        saveGoodnight(note)
      }
      showToast('Goodnight note saved.')
    },
    [cloudMode, coupleId, isPaired, myName, partnerUid, partnerName, showToast]
  )

  const handleAddReason = useCallback(
    (reason) => {
      setReasons((prev) => {
        const next = [reason, ...prev]
        if (!cloudMode) saveReasons(next)
        return next
      })
      if (cloudMode) cloudPutReason(coupleId, reason).catch(() => {})
      showToast('Added a new reason I love you.')
    },
    [cloudMode, coupleId, showToast]
  )

  const handleDeleteReason = useCallback(
    (id) => {
      setReasons((prev) => {
        const next = prev.filter((r) => r.id !== id)
        if (!cloudMode) saveReasons(next)
        return next
      })
      if (cloudMode) cloudRemoveReason(coupleId, id).catch(() => {})
    },
    [cloudMode, coupleId]
  )

  const handleUpdateDisplayName = useCallback(
    async (newName) => {
      const trimmed = String(newName || '').trim()
      if (!trimmed) throw new Error('Please enter a name.')
      if (isFirebaseConfigured && currentUser) {
        await updateUserDisplayName(currentUser, trimmed)
        await refreshCoupleContext(currentUser)
      } else {
        setDemoNames((prev) => ({ ...prev, [myUid]: trimmed }))
      }
      showToast('Display name updated.')
    },
    [currentUser, myUid, refreshCoupleContext, showToast]
  )

  const handleUpdateAvatar = useCallback(
    async (url) => {
      if (isFirebaseConfigured && currentUser) {
        await updateUserAvatarUrl(currentUser.uid, url)
      } else {
        setDemoProfiles((prev) => {
          const next = { ...prev, [myUid]: { ...(prev[myUid] || {}), avatarUrl: url } }
          saveLocalProfiles(next)
          return next
        })
      }
      showToast(url ? 'Profile photo updated.' : 'Profile photo removed.')
    },
    [currentUser, myUid, showToast]
  )

  if (!authReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#FBF8F3]">
        <p className="font-serif italic text-lg text-[#6E655E]">
          Opening our journal...
        </p>
      </div>
    )
  }

  if (!isUnlocked) {
    return (
      <LoginScreen
        onAuthenticated={handleAuthenticated}
        onPasswordChangedToast={showToast}
      />
    )
  }

  if (isFirebaseConfigured && !hasCoupleSpace) {
    return (
      <PairPartnerScreen
        user={currentUser}
        userProfile={userProfile}
        onPaired={refreshCoupleContext}
        onSignOut={handleSignOut}
      />
    )
  }

  const showSetupBanner =
    !bannerDismissed && (!isFirebaseConfigured || !isCloudinaryConfigured)

  function renderActivePage() {
    switch (activeTab) {
      case 'memories':
        return (
          <Memories
            coupleId={coupleId}
            myUid={myUid}
            myName={myName}
            partnerName={partnerName}
            memories={memories}
            onAddMemory={handleAddMemory}
            onUpdateMemory={handleUpdateMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        )
      case 'letters':
        return (
          <Letters
            myUid={myUid}
            myName={myName}
            partnerUid={partnerUid}
            partnerName={partnerName}
            isProfileLocked={isFirebaseConfigured}
            letters={letters}
            onOpenLetter={handleOpenLetter}
            onAddLetter={handleAddLetter}
            onDeleteLetter={handleDeleteLetter}
          />
        )
      case 'love-jar':
        return (
          <LoveJar
            coupleId={coupleId}
            myUid={myUid}
            myName={myName}
            partnerUid={partnerUid}
            partnerName={partnerName}
            isPaired={isPaired}
            isProfileLocked={isFirebaseConfigured}
            notes={jarNotes}
            onAddNote={handleAddJarNote}
            onDeleteNote={handleDeleteJarNote}
            surpriseBox={surpriseBox}
            onUpdateSurpriseBox={handleUpdateSurpriseBox}
            songs={songs}
            onAddSong={handleAddSong}
            onTogglePinSong={handleTogglePinSong}
            onDeleteSong={handleDeleteSong}
          />
        )
      case 'play':
        return (
          <Play
            myUid={myUid}
            myName={myName}
            partnerUid={partnerUid}
            partnerName={partnerName}
            isPaired={isPaired}
            isProfileLocked={isFirebaseConfigured}
            dailyAnswers={dailyAnswers}
            onSubmitDailyAnswer={handleSubmitDailyAnswer}
            quiz={quiz}
            onAnswerQuiz={handleAnswerQuiz}
            onAddQuizQuestion={handleAddQuizQuestion}
            onDeleteQuizQuestion={handleDeleteQuizQuestion}
            onResetQuizScores={handleResetQuizScores}
            bucketList={bucketList}
            onAddBucketItem={handleAddBucketItem}
            onToggleBucketItem={handleToggleBucketItem}
            onDeleteBucketItem={handleDeleteBucketItem}
          />
        )
      case 'home':
      default:
        return (
          <Home
            myUid={myUid}
            myName={myName}
            myAvatarUrl={myAvatarUrl}
            partnerUid={partnerUid}
            partnerName={partnerName}
            partnerAvatarUrl={partnerAvatarUrl}
            isPaired={isPaired}
            inviteCode={couple?.inviteCode || ''}
            isProfileLocked={isFirebaseConfigured}
            onSwitchUser={handleSwitchDemoUser}
            onOpenProfile={() => setShowProfileModal(true)}
            onShowToast={showToast}
            anniversaryDate={anniversaryDate}
            nextMeetDate={nextMeetDate}
            onChangeAnniversary={handleChangeAnniversary}
            onChangeNextMeet={handleChangeNextMeet}
            moods={moods}
            onSelectMood={handleSelectMood}
            onChangeNote={handleChangeNote}
            onReactToNote={handleReactToNote}
            hugStats={hugStats}
            onSendHug={handleSendHug}
            importantDates={importantDates}
            onAddDate={handleAddDate}
            onDeleteDate={handleDeleteDate}
            goodnight={goodnight}
            onSaveGoodnight={handleSaveGoodnight}
            reasons={reasons}
            onAddReason={handleAddReason}
            onDeleteReason={handleDeleteReason}
          />
        )
    }
  }

  return (
    <div className="min-h-dvh flex">
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        myName={myName}
        partnerName={partnerName}
        myAvatarUrl={myAvatarUrl}
        isPaired={isPaired}
        onOpenProfile={() => setShowProfileModal(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 min-w-0 main-safe-bottom">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 md:pt-9">
          {/* Mobile avatar & lock/sign-out bar */}
          <div className="md:hidden flex items-center justify-end gap-2.5 mb-3">
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              aria-label="Open profile"
              className="rounded-full cursor-pointer"
            >
              <Avatar
                name={myName}
                url={myAvatarUrl}
                sizeClass="w-8 h-8 text-xs"
                isActive
                ringOffsetClass="ring-offset-[#FBF8F3]"
              />
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EDE6DC] text-[11px] font-medium text-[#6E655E] hover:text-[#B85D43] cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>{isFirebaseConfigured ? 'Sign out' : 'Lock'}</span>
            </button>
          </div>

          {/* Subtle fallback notice when .env keys are not filled in yet */}
          {(showSetupBanner || syncError) && (
            <div
              role="note"
              className="mb-5 flex items-start justify-between gap-3 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] px-4 py-3 text-xs text-[#6E655E]"
            >
              <div className="flex items-start gap-2.5">
                <CloudOff className="w-4 h-4 text-[#B85D43] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {syncError ? (
                    syncError
                  ) : (
                    <>
                      <span className="font-semibold text-[#1F1B18]">Local preview mode.</span>{' '}
                      Add{' '}
                      {!isFirebaseConfigured && !isCloudinaryConfigured
                        ? 'Firebase & Cloudinary'
                        : !isFirebaseConfigured
                          ? 'Firebase'
                          : 'Cloudinary'}{' '}
                      keys to <code className="text-[#B85D43]">.env</code> (see <code className="text-[#B85D43]">SETUP.md</code>) to sync permanently across both phones.
                    </>
                  )}
                </p>
              </div>
              {!syncError && (
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  aria-label="Dismiss notice"
                  className="p-1 rounded-full hover:bg-white text-[#8C8178] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {renderActivePage()}
        </div>
      </main>

      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      <FloatingHearts bursts={hearts} />
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
      {showProfileModal && (
        <ProfileModal
          myUid={myUid}
          myName={myName}
          myEmail={myEmail}
          myAvatarUrl={myAvatarUrl}
          myTokens={myTokens}
          partnerName={partnerName}
          partnerAvatarUrl={partnerAvatarUrl}
          isPaired={isPaired}
          onUpdateName={handleUpdateDisplayName}
          onUpdateAvatar={handleUpdateAvatar}
          onSignOut={handleSignOut}
          onShowToast={showToast}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  )
}
