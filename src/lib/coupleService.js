import { updateProfile } from 'firebase/auth'
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'

// Omits visually ambiguous characters: 0, O, I, 1
const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function normalizeInviteCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6)
}

export function generateInviteCode(length = 6) {
  const bytes = new Uint8Array(length)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256)
    }
  }
  let code = ''
  for (let i = 0; i < length; i++) {
    code += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length]
  }
  return code
}

async function generateUniqueInviteCode(maxAttempts = 8) {
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = generateInviteCode(6)
    const snap = await getDoc(doc(db, 'inviteCodes', candidate))
    if (!snap.exists()) return candidate
  }
  throw new Error('Could not generate a unique invite code. Please try again.')
}

/**
 * Creates or updates `users/{uid}` without overwriting existing coupleId,
 * avatarUrl, or fcmTokens.
 */
export async function ensureUserProfile(user, displayName) {
  if (!db || !user?.uid) return null

  const userRef = doc(db, 'users', user.uid)
  const snap = await getDoc(userRef)
  const normalizedEmail = (user.email || '').trim().toLowerCase()
  const fallbackName =
    (displayName || user.displayName || normalizedEmail.split('@')[0] || 'Partner').trim()

  if (!snap.exists()) {
    const newProfile = {
      uid: user.uid,
      name: fallbackName,
      email: normalizedEmail,
      avatarUrl: '',
      coupleId: null,
      fcmTokens: [],
      createdAt: new Date().toISOString(),
    }
    await setDoc(userRef, newProfile)
    return newProfile
  }

  const existing = snap.data()
  const patch = {}
  if (displayName && displayName.trim() && displayName.trim() !== existing.name) {
    patch.name = displayName.trim()
  }
  if (normalizedEmail && normalizedEmail !== existing.email) {
    patch.email = normalizedEmail
  }
  if (Object.keys(patch).length > 0) {
    await setDoc(userRef, patch, { merge: true })
    return { ...existing, ...patch }
  }
  return existing
}

/**
 * Creates a brand-new `couples/{coupleId}` document with a unique 6-character
 * invite code and links `users/{user.uid}.coupleId`.
 */
export async function createCoupleSpace(user, anniversaryDate = null) {
  if (!db || !user?.uid) {
    throw new Error('You must be signed in to create a couple space.')
  }

  const userRef = doc(db, 'users', user.uid)
  const userSnap = await getDoc(userRef)
  const existingCoupleId = userSnap.exists() ? userSnap.data()?.coupleId : null

  if (existingCoupleId) {
    const existingCoupleSnap = await getDoc(doc(db, 'couples', existingCoupleId))
    if (existingCoupleSnap.exists()) {
      return {
        coupleId: existingCoupleId,
        inviteCode: existingCoupleSnap.data()?.inviteCode || '',
      }
    }
  }

  const inviteCode = await generateUniqueInviteCode()
  const coupleRef = doc(collection(db, 'couples'))
  const coupleId = coupleRef.id
  const inviteRef = doc(db, 'inviteCodes', inviteCode)
  const createdAt = new Date().toISOString()

  const batch = writeBatch(db)
  batch.set(coupleRef, {
    memberIds: [user.uid],
    inviteCode,
    anniversaryDate: anniversaryDate || null,
    hugCount: 0,
    lastHugBy: null,
    lastHugByName: null,
    lastHugAt: null,
    createdAt,
  })
  batch.set(inviteRef, {
    coupleId,
    ownerUid: user.uid,
    createdAt,
  })
  batch.set(userRef, { coupleId }, { merge: true })
  await batch.commit()

  return { coupleId, inviteCode }
}

/**
 * Validates and joins an existing couple space by its 6-character invite code.
 * Uses the exact-match `inviteCodes/{code}` index so `couples` cannot be listed.
 */
export async function joinCoupleSpace(user, rawInviteCode) {
  if (!db || !user?.uid) {
    throw new Error('You must be signed in to join a couple space.')
  }

  const code = normalizeInviteCode(rawInviteCode)
  if (code.length !== 6) {
    throw new Error('Please enter a valid 6-character invite code.')
  }

  const inviteSnap = await getDoc(doc(db, 'inviteCodes', code))
  if (!inviteSnap.exists()) {
    throw new Error('No space found for that invite code. Please check and try again.')
  }

  const { coupleId, ownerUid } = inviteSnap.data() || {}
  if (!coupleId) {
    throw new Error('This invite code is invalid. Please ask your partner for a new one.')
  }

  const coupleRef = doc(db, 'couples', coupleId)
  const userRef = doc(db, 'users', user.uid)

  if (ownerUid === user.uid) {
    await setDoc(userRef, { coupleId }, { merge: true })
    return { coupleId, inviteCode: code }
  }

  try {
    await updateDoc(coupleRef, {
      memberIds: arrayUnion(user.uid),
    })
  } catch (err) {
    if (err?.code === 'permission-denied') {
      // Check if this user is already the second member retrying the same code
      try {
        const existingSnap = await getDoc(coupleRef)
        const existingMembers = existingSnap.exists()
          ? existingSnap.data()?.memberIds || []
          : []
        if (existingMembers.includes(user.uid)) {
          await setDoc(userRef, { coupleId }, { merge: true })
          return { coupleId, inviteCode: code }
        }
      } catch {
        // Not a member — space is already full
      }
      throw new Error('This couple space is already full (2 partners max).')
    }
    throw err
  }

  await setDoc(userRef, { coupleId }, { merge: true })
  return { coupleId, inviteCode: code }
}

/**
 * Fetches the signed-in user profile, their couple document (if paired),
 * and their partner's profile (if joined).
 */
export async function getCoupleContext(uid) {
  if (!db || !uid) {
    return {
      userProfile: null,
      couple: null,
      coupleId: null,
      partnerProfile: null,
    }
  }

  const userSnap = await getDoc(doc(db, 'users', uid))
  const userProfile = userSnap.exists() ? { ...userSnap.data(), uid: userSnap.id } : null
  const coupleId = userProfile?.coupleId || null

  if (!coupleId) {
    return {
      userProfile,
      couple: null,
      coupleId: null,
      partnerProfile: null,
    }
  }

  const coupleSnap = await getDoc(doc(db, 'couples', coupleId))
  if (!coupleSnap.exists()) {
    return {
      userProfile,
      couple: null,
      coupleId: null,
      partnerProfile: null,
    }
  }

  const couple = { ...coupleSnap.data(), id: coupleSnap.id }
  const memberIds = Array.isArray(couple.memberIds) ? couple.memberIds : []
  const partnerUid = memberIds.find((id) => id !== uid) || null

  let partnerProfile = null
  if (partnerUid) {
    const partnerSnap = await getDoc(doc(db, 'users', partnerUid))
    if (partnerSnap.exists()) {
      partnerProfile = { ...partnerSnap.data(), uid: partnerSnap.id }
    }
  }

  return { userProfile, couple, coupleId, partnerProfile }
}

export async function updateUserDisplayName(user, newName) {
  const trimmed = String(newName || '').trim()
  if (!trimmed) {
    throw new Error('Please enter a display name.')
  }
  if (!user?.uid || !db) {
    throw new Error('You must be signed in to update your name.')
  }

  await updateProfile(user, { displayName: trimmed })
  await setDoc(doc(db, 'users', user.uid), { name: trimmed }, { merge: true })
  return trimmed
}

export async function updateUserAvatarUrl(uid, url) {
  if (!uid || !db) {
    throw new Error('You must be signed in to update your photo.')
  }
  await setDoc(doc(db, 'users', uid), { avatarUrl: url || '' }, { merge: true })
}

export async function saveUserFcmToken(uid, token) {
  if (!uid || !db || !token) return
  await setDoc(
    doc(db, 'users', uid),
    { fcmTokens: arrayUnion(token) },
    { merge: true }
  )
}
