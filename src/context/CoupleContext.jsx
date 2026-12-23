import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../lib/firebase'
import { ensureUserProfile, getCoupleContext } from '../lib/coupleService'

const CoupleContext = createContext({
  currentUser: null,
  userProfile: null,
  partnerProfile: null,
  couple: null,
  coupleId: null,
  partnerUid: null,
  loading: false,
  refreshCoupleContext: async () => {},
})

export function CoupleProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [partnerProfile, setPartnerProfile] = useState(null)
  const [couple, setCouple] = useState(null)
  const [coupleId, setCoupleId] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  const partnerUid =
    couple && currentUser?.uid && Array.isArray(couple.memberIds)
      ? couple.memberIds.find((id) => id !== currentUser.uid) || null
      : null

  const refreshCoupleContext = useCallback(async (userOverride) => {
    const targetUser = userOverride || auth?.currentUser
    if (!isFirebaseConfigured || !targetUser?.uid) {
      setUserProfile(null)
      setPartnerProfile(null)
      setCouple(null)
      setCoupleId(null)
      return null
    }

    await ensureUserProfile(targetUser)
    const ctx = await getCoupleContext(targetUser.uid)
    setUserProfile(ctx.userProfile)
    setCouple(ctx.couple)
    setCoupleId(ctx.coupleId)
    setPartnerProfile(ctx.partnerProfile)
    return ctx
  }, [])

  // Subscribe to Firebase Auth changes
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return undefined
    }

    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user || null)
      if (!user) {
        setUserProfile(null)
        setPartnerProfile(null)
        setCouple(null)
        setCoupleId(null)
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        await refreshCoupleContext(user)
      } catch (err) {
        console.warn('[CoupleContext] Could not load couple context:', err?.message)
      } finally {
        setLoading(false)
      }
    })

    return unsub
  }, [refreshCoupleContext])

  // Real-time listener on my own users/{uid} doc
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !currentUser?.uid) return undefined
    const unsub = onSnapshot(
      doc(db, 'users', currentUser.uid),
      (snap) => {
        if (snap.exists()) {
          const data = { ...snap.data(), uid: snap.id }
          setUserProfile(data)
          if (data.coupleId !== coupleId) {
            setCoupleId(data.coupleId || null)
          }
        }
      },
      () => {}
    )
    return unsub
  }, [currentUser?.uid, coupleId])

  // Real-time listener on couples/{coupleId}
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !coupleId) {
      if (!coupleId) setCouple(null)
      return undefined
    }

    const unsub = onSnapshot(
      doc(db, 'couples', coupleId),
      (snap) => {
        if (snap.exists()) {
          setCouple({ ...snap.data(), id: snap.id })
        }
      },
      () => {}
    )
    return unsub
  }, [coupleId])

  // Real-time listener on partner's users/{partnerUid} doc (instant name & avatar sync)
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !partnerUid) {
      setPartnerProfile(null)
      return undefined
    }

    const unsub = onSnapshot(
      doc(db, 'users', partnerUid),
      (snap) => {
        if (snap.exists()) {
          setPartnerProfile({ ...snap.data(), uid: snap.id })
        }
      },
      () => {}
    )
    return unsub
  }, [partnerUid])

  return (
    <CoupleContext.Provider
      value={{
        currentUser,
        userProfile,
        partnerProfile,
        couple,
        coupleId,
        partnerUid,
        loading,
        refreshCoupleContext,
      }}
    >
      {children}
    </CoupleContext.Provider>
  )
}

export function useCouple() {
  return useContext(CoupleContext)
}
