import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'
import {
  DEFAULT_BUCKET_LIST,
  DEFAULT_GOODNIGHT,
  DEFAULT_IMPORTANT_DATES,
  DEFAULT_JAR_NOTES,
  DEFAULT_LETTERS,
  DEFAULT_MEMORIES,
  DEFAULT_QUIZ,
  DEFAULT_REASONS,
  DEFAULT_SONGS,
  DEFAULT_SURPRISE_BOX,
} from './storage'

function sortByOrderField(docs) {
  return [...docs].sort((a, b) => (b.order ?? 0) - (a.order ?? 0))
}

function coupleDoc(coupleId, ...segments) {
  return doc(db, 'couples', coupleId, ...segments)
}

function coupleCol(coupleId, name) {
  return collection(db, 'couples', coupleId, name)
}

/**
 * Seeds starter content inside a brand-new `couples/{coupleId}` space once.
 */
export async function seedCoupleSpaceIfNeeded(coupleId, { myUid, myName, partnerName }) {
  if (!db || !coupleId) return

  const surpriseRef = coupleDoc(coupleId, 'state', 'surpriseBox')
  const snap = await getDoc(surpriseRef)
  if (snap.exists()) return

  const batch = writeBatch(db)
  const now = Date.now()
  const safeMyName = myName || 'You'
  const safePartnerName = partnerName || 'Your Partner'

  batch.set(surpriseRef, {
    ...DEFAULT_SURPRISE_BOX,
    fromUid: myUid || null,
    fromName: safeMyName,
  })
  batch.set(coupleDoc(coupleId, 'state', 'dailyAnswers'), {})
  batch.set(coupleDoc(coupleId, 'state', 'quiz'), {
    scores: {},
    answeredBy: {},
    questions: DEFAULT_QUIZ.questions.map((q) => ({
      ...q,
      about: q.about === 'Partner A' ? safeMyName : safePartnerName,
    })),
  })
  batch.set(coupleDoc(coupleId, 'state', 'goodnight'), {
    ...DEFAULT_GOODNIGHT,
    fromUid: myUid || null,
    fromName: safeMyName,
  })

  if (myUid) {
    batch.set(coupleDoc(coupleId, 'moods', myUid), {
      mood: 'missing',
      note: '',
      updatedAt: null,
      reaction: null,
    })
  }

  DEFAULT_MEMORIES.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'memories', item.id), {
      ...item,
      authorUid: myUid || null,
      authorName: safeMyName,
      order: now - i,
    })
  })
  DEFAULT_LETTERS.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'letters', item.id), {
      ...item,
      authorUid: myUid || null,
      authorName: safeMyName,
      fromName: safeMyName,
      toName: safePartnerName,
      order: now - i,
    })
  })
  DEFAULT_IMPORTANT_DATES.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'importantDates', item.id), {
      ...item,
      order: now - i,
    })
  })
  DEFAULT_JAR_NOTES.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'jarNotes', item.id), {
      ...item,
      authorUid: myUid || null,
      authorName: safeMyName,
      order: now - i,
    })
  })
  DEFAULT_BUCKET_LIST.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'bucketList', item.id), {
      ...item,
      order: now - i,
    })
  })
  DEFAULT_SONGS.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'songs', item.id), {
      ...item,
      authorUid: myUid || null,
      authorName: safeMyName,
      order: now - i,
    })
  })
  DEFAULT_REASONS.forEach((item, i) => {
    batch.set(coupleDoc(coupleId, 'reasons', item.id), {
      ...item,
      authorUid: myUid || null,
      authorName: safeMyName,
      order: now - i,
    })
  })

  await batch.commit()
}

/**
 * Attaches real-time Firestore listeners scoped strictly to `couples/{coupleId}`.
 */
export function subscribeToCoupleData(coupleId, handlers, onError) {
  if (!db || !coupleId) return () => {}

  const handleErr = (err) => {
    if (onError) onError(err)
  }

  const unsubs = [
    onSnapshot(
      coupleCol(coupleId, 'moods'),
      (snap) => {
        const moodMap = {}
        snap.docs.forEach((d) => {
          moodMap[d.id] = d.data()
        })
        handlers.onMoods(moodMap)
      },
      handleErr
    ),
    onSnapshot(
      coupleDoc(coupleId, 'state', 'surpriseBox'),
      (snap) => {
        if (snap.exists()) handlers.onSurpriseBox(snap.data())
      },
      handleErr
    ),
    onSnapshot(
      coupleDoc(coupleId, 'state', 'dailyAnswers'),
      (snap) => {
        if (snap.exists()) handlers.onDailyAnswers(snap.data())
      },
      handleErr
    ),
    onSnapshot(
      coupleDoc(coupleId, 'state', 'quiz'),
      (snap) => {
        if (snap.exists()) handlers.onQuiz(snap.data())
      },
      handleErr
    ),
    onSnapshot(
      coupleDoc(coupleId, 'state', 'goodnight'),
      (snap) => {
        if (snap.exists()) handlers.onGoodnight(snap.data())
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'memories'),
      (snap) => {
        handlers.onMemories(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'letters'),
      (snap) => {
        handlers.onLetters(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'importantDates'),
      (snap) => {
        handlers.onImportantDates(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'jarNotes'),
      (snap) => {
        handlers.onJarNotes(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'bucketList'),
      (snap) => {
        handlers.onBucketList(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'songs'),
      (snap) => {
        handlers.onSongs(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
    onSnapshot(
      coupleCol(coupleId, 'reasons'),
      (snap) => {
        handlers.onReasons(
          sortByOrderField(snap.docs.map((d) => ({ ...d.data(), id: d.id })))
        )
      },
      handleErr
    ),
  ]

  return () => {
    unsubs.forEach((fn) => fn())
  }
}

/* ---- Write helpers scoped to couples/{coupleId} ---- */

export const cloudPatchCouple = (coupleId, partial) =>
  setDoc(doc(db, 'couples', coupleId), partial, { merge: true })

export const cloudUpdateUserMood = (coupleId, uid, entry) =>
  setDoc(coupleDoc(coupleId, 'moods', uid), entry, { merge: true })

export const cloudSetNoteReaction = (coupleId, targetUid, reaction) =>
  setDoc(coupleDoc(coupleId, 'moods', targetUid), { reaction }, { merge: true })

export const cloudPutMemory = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'memories', item.id), { ...item, order: Date.now() })

export const cloudUpdateMemory = (coupleId, id, updates) =>
  setDoc(coupleDoc(coupleId, 'memories', id), updates, { merge: true })

export const cloudRemoveMemory = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'memories', id))

export const cloudPutLetter = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'letters', item.id), { ...item, order: Date.now() })

export const cloudMarkLetterOpened = (coupleId, id) =>
  updateDoc(coupleDoc(coupleId, 'letters', id), { opened: true })

export const cloudRemoveLetter = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'letters', id))

export const cloudPutImportantDate = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'importantDates', item.id), { ...item, order: Date.now() })

export const cloudRemoveImportantDate = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'importantDates', id))

export const cloudPutJarNote = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'jarNotes', item.id), { ...item, order: Date.now() })

export const cloudRemoveJarNote = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'jarNotes', id))

export const cloudSaveSurpriseBox = (coupleId, box) =>
  setDoc(coupleDoc(coupleId, 'state', 'surpriseBox'), box)

export const cloudSaveDailyAnswers = (coupleId, answers) =>
  setDoc(coupleDoc(coupleId, 'state', 'dailyAnswers'), answers)

export const cloudSaveQuiz = (coupleId, quiz) =>
  setDoc(coupleDoc(coupleId, 'state', 'quiz'), quiz)

export const cloudPutBucketItem = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'bucketList', item.id), { ...item, order: Date.now() })

export const cloudToggleBucketItem = (coupleId, id, done) =>
  updateDoc(coupleDoc(coupleId, 'bucketList', id), { done })

export const cloudRemoveBucketItem = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'bucketList', id))

export const cloudPutSong = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'songs', item.id), { ...item, order: Date.now() })

export const cloudRemoveSong = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'songs', id))

export async function cloudPinSong(coupleId, songs, targetId) {
  const batch = writeBatch(db)
  const target = songs.find((s) => s.id === targetId)
  songs.forEach((s) => {
    const pinned = s.id === targetId ? !target?.pinned : false
    batch.update(coupleDoc(coupleId, 'songs', s.id), { pinned })
  })
  await batch.commit()
}

export const cloudSaveGoodnight = (coupleId, note) =>
  setDoc(coupleDoc(coupleId, 'state', 'goodnight'), note)

export const cloudPutReason = (coupleId, item) =>
  setDoc(coupleDoc(coupleId, 'reasons', item.id), { ...item, order: Date.now() })

export const cloudRemoveReason = (coupleId, id) =>
  deleteDoc(coupleDoc(coupleId, 'reasons', id))
