import { SEED_PHOTOS } from './seedMedia'

export const DEMO_PARTNERS = [
  { uid: 'demo-me', name: 'You' },
  { uid: 'demo-partner', name: 'Partner' },
]

export const EMPTY_MOOD = {
  mood: 'missing',
  note: '',
  updatedAt: null,
  reaction: null,
}

export const MOODS = [
  {
    id: 'happy',
    label: 'Happy',
    emoji: '😊',
    activeClass: 'bg-[#EEF5F1] border-[#9EC5B2] text-[#224A38] ring-1 ring-[#9EC5B2]/60',
    badgeClass: 'bg-[#EEF5F1] text-[#2E6B50] border-[#D3E5DC]',
  },
  {
    id: 'missing',
    label: 'Missing you',
    emoji: '🥺',
    activeClass: 'bg-[#F8EFEA] border-[#D49A86] text-[#6E3422] ring-1 ring-[#D49A86]/60',
    badgeClass: 'bg-[#F8EFEA] text-[#9E4D36] border-[#E7CFC3]',
  },
  {
    id: 'stressed',
    label: 'Stressed',
    emoji: '😭',
    activeClass: 'bg-[#F2F0EC] border-[#C2B8AA] text-[#3F3934] ring-1 ring-[#C2B8AA]/60',
    badgeClass: 'bg-[#F2F0EC] text-[#5C534C] border-[#DED6CA]',
  },
  {
    id: 'angry',
    label: 'Angry',
    emoji: '😤',
    activeClass: 'bg-[#F7EEE6] border-[#CEA07E] text-[#6B4126] ring-1 ring-[#CEA07E]/60',
    badgeClass: 'bg-[#F7EEE6] text-[#8B5733] border-[#E4D0BC]',
  },
  {
    id: 'hug',
    label: 'Need a hug',
    emoji: '🫂',
    activeClass: 'bg-[#B85D43]/10 border-[#B85D43]/60 text-[#7A3826] ring-1 ring-[#B85D43]/30',
    badgeClass: 'bg-[#F8EFEA] text-[#B85D43] border-[#E6CEC3]',
  },
]

export const MEMORY_ALBUMS = [
  'All',
  'First Meeting',
  'First Date',
  'Best Moments',
  'Screenshots',
]

export const DATE_CATEGORIES = ['Birthday', 'Anniversary', 'Milestone']

export const BUCKET_CATEGORIES = ['All', 'Travel', 'Movies', 'Food', 'Dates']

export const DAILY_QUESTIONS = [
  "What's your favourite memory of us so far?",
  'Where in the world should we travel next together?',
  "What's a tiny habit of mine that quietly makes you smile?",
  'Which song instantly reminds you of us?',
  'If we had a completely free Sunday together tomorrow, how would we spend it?',
  'What was the exact moment you knew I was special to you?',
  "What's one meal we haven't tried together yet that you're craving?",
  "What's your favourite photo or screenshot of us and why?",
  'What small routine do you want us to share once distance ends?',
  'Which movie or show should be our next cozy watch-party pick?',
  "What's one thing you're most proud of about the other person this year?",
  'How would you describe our love in three honest words?',
  'What silly inside joke of ours still makes you laugh every time?',
  'What café, park, or city street feels the most like "us"?',
  "What's a promise you want to make to our future selves?",
  'What do you miss the very most during our busy weeks apart?',
  "What's the sweetest thing I've ever said or written to you?",
  'If we wrote a bucket-list postcard for next year, what goes at the top?',
]

const STORAGE_KEYS = {
  anniversaryDate: 'us_anniversary_date',
  nextMeetDate: 'us_next_meet_date',
  moods: 'us_moods_v2',
  hugs: 'us_hug_stats_v2',
  memories: 'us_memories',
  letters: 'us_letters',
  importantDates: 'us_important_dates',
  loveJar: 'us_love_jar_notes',
  surpriseBox: 'us_surprise_box',
  dailyAnswers: 'us_daily_question_answers_v2',
  quiz: 'us_couple_quiz_v2',
  bucketList: 'us_bucket_list',
  songs: 'us_our_songs',
  goodnight: 'us_goodnight_note',
  reasons: 'us_reasons_i_love_you',
  profiles: 'us_profiles_v2',
}

export const DEFAULT_MEMORIES = [
  {
    id: 'mem-first-meeting',
    image: SEED_PHOTOS.sunset,
    caption: 'The golden hour when distance paused for the first time.',
    date: '2024-02-14',
    location: 'Where our story started',
    album: 'First Meeting',
  },
  {
    id: 'mem-first-date',
    image: SEED_PHOTOS.coffeeDate,
    caption: 'Two warm lattes that went cold because we could not stop talking.',
    date: '2024-02-18',
    location: 'Our little corner café',
    album: 'First Date',
  },
  {
    id: 'mem-best-moment',
    image: SEED_PHOTOS.moonlight,
    caption: 'Promising to look at the same moon whenever we are miles apart.',
    date: '2025-07-04',
    location: 'Under the night sky',
    album: 'Best Moments',
  },
  {
    id: 'mem-screenshot',
    image: SEED_PHOTOS.videoCall,
    caption: 'Over two hours on video call and still saying "just five more minutes".',
    date: '2026-11-28',
    location: 'Across the miles',
    album: 'Screenshots',
  },
]

export const DEFAULT_LETTERS = [
  {
    id: 'let-miss-me',
    title: 'Open when you miss me',
    date: '2026-12-12',
    opened: false,
    body: `If you're opening this right now, I hope you can feel me reaching through the screen to pull you close.

I know the miles feel extra heavy on days like this. Close your eyes for a second and remember the sound of my laugh, the way time stops when we finally meet, and how completely you have my heart — no matter how many cities sit between us.

You are my first thought in the morning and the calmest part of my night. Text me "miss you", call me if you can, and remember: every single passing day is one day closer to holding you for real.`,
  },
  {
    id: 'let-sad',
    title: "Open when you're sad",
    date: '2026-12-10',
    opened: false,
    body: `Take a deep, slow breath for me, my love. You don't have to be strong or figure everything out right this second.

Whatever made today feel heavy doesn't define you, and you never have to carry it alone. Even from far away, I'm right in your corner — listening, cheering softly for you, and wishing I could hand you your favourite warm drink and a blanket.

Be gentle with yourself tonight. Tomorrow can be softer, and I'm always just one call away.`,
  },
  {
    id: 'let-angry',
    title: "Open when you're angry with me",
    date: '2026-12-08',
    opened: false,
    body: `First, I'm really sorry if I hurt you, frustrated you, or made you feel unheard. Your feelings always matter to me more than being right.

Take all the space you need to cool down — I'm not going anywhere. When you're ready, let's talk it through gently, side by side on the same team, the way we always do.

Even when we stumble over words, I still love you fiercely and I'm always willing to listen, learn, and make things right between us.`,
  },
  {
    id: 'let-cant-sleep',
    title: "Open when you can't sleep",
    date: '2026-12-05',
    opened: false,
    body: `Hey sleepyhead, put the worrying down for a little while. The night is quiet, the stars are watching over both of us, and you're safe right here.

Try picturing the moment we finally see each other again — the easiest smile, the longest hug, and zero alarms tomorrow morning. Breathe in slowly for four counts, hold for four, and let your shoulders drop.

If you're still wide awake, send me a tiny message. Otherwise, drift off knowing you are deeply loved.`,
  },
  {
    id: 'let-birthday',
    title: 'Open on your birthday',
    date: '2026-12-01',
    opened: false,
    body: `Happy Birthday to the brightest, warmest, most unforgettable person in my whole life!

Thank you for bringing so much laughter, patience, and softness into my days. Celebrating you from a distance makes me appreciate you even more — because every tiny detail about you is worth counting down the days for.

I hope this new year wraps you in gentle mornings, proud milestones, endless cake, and so many moments where we finally get to celebrate side by side. Here's to you, my favourite human.`,
  },
]

export const DEFAULT_IMPORTANT_DATES = [
  {
    id: 'date-anniversary',
    title: 'Our Anniversary',
    date: '2024-02-14',
    category: 'Anniversary',
    recurring: true,
  },
  {
    id: 'date-first-call',
    title: 'First Late-Night Video Call',
    date: '2024-03-01',
    category: 'Milestone',
    recurring: true,
  },
]

export const DEFAULT_JAR_NOTES = [
  {
    id: 'jar-1',
    text: 'I love how easy it feels to be completely myself with you, even over a tiny phone screen.',
    tag: 'Love',
    createdAt: '2026-12-01',
  },
  {
    id: 'jar-2',
    text: 'Your laugh is still my favourite sound in the entire world. Instant mood reset every single time.',
    tag: 'Smile',
    createdAt: '2026-12-03',
  },
  {
    id: 'jar-3',
    text: 'One day soon, "goodnight" will stop being a text message and start being a forehead kiss.',
    tag: 'Promise',
    createdAt: '2026-12-06',
  },
  {
    id: 'jar-4',
    text: 'I still smile remembering how our very first coffee went completely cold because neither of us wanted to pause talking.',
    tag: 'Memory',
    createdAt: '2026-12-09',
  },
  {
    id: 'jar-5',
    text: 'Thank you for checking in on my tired days and making ordinary evenings feel soft and safe.',
    tag: 'Love',
    createdAt: '2026-12-12',
  },
  {
    id: 'jar-6',
    text: 'No matter how busy life gets, you are still the first person I want to tell every little thing to.',
    tag: 'Love',
    createdAt: '2026-12-16',
  },
]

export const DEFAULT_SURPRISE_BOX = {
  title: 'A Little Promise Waiting for You',
  unlockDate: '2027-02-14',
  message:
    "When we finally close the distance for a whole weekend, I've planned a slow morning coffee walk, our favourite dessert place, and zero alarms. Consider this your official handwritten coupon — redeemable with endless hugs.",
  fromName: 'Your Partner',
  imageUrl: '',
}

export const DEFAULT_QUIZ = {
  scores: {},
  answeredBy: {},
  questions: [
    {
      id: 'quiz-1',
      about: 'Partner B',
      prompt: 'What is their instant comfort treat after a long day?',
      options: ['Warm chai & biscuits', 'Ice cream', 'Spicy noodles', 'Chocolate cake'],
      correctIndex: 0,
    },
    {
      id: 'quiz-2',
      about: 'Partner A',
      prompt: 'When do they feel the happiest and most relaxed?',
      options: ['Early morning', 'Late-night calls', 'Lazy rainy afternoon', 'Sunset walk'],
      correctIndex: 1,
    },
    {
      id: 'quiz-3',
      about: 'Partner B',
      prompt: 'Which kind of date do they love the most?',
      options: ['Quiet café talk', 'Long scenic drive', 'Cozy movie night', 'Street food hunt'],
      correctIndex: 0,
    },
    {
      id: 'quiz-4',
      about: 'Partner A',
      prompt: 'What tiny thing always catches them smiling at their phone?',
      options: ['A random meme', 'A sleepy selfie', 'A long voice note', 'Good food photos'],
      correctIndex: 2,
    },
  ],
}

export const DEFAULT_BUCKET_LIST = [
  { id: 'bl-1', title: 'Watch the sunrise together by the hills', category: 'Travel', done: false },
  { id: 'bl-2', title: 'Plan a cozy weekend getaway with zero itinerary', category: 'Travel', done: false },
  { id: 'bl-3', title: 'Finish a Studio Ghibli movie marathon', category: 'Movies', done: true },
  { id: 'bl-4', title: 'Cook homemade pasta from scratch on video call', category: 'Food', done: false },
  { id: 'bl-5', title: 'Go on a late-night street food & chai walk', category: 'Food', done: false },
  { id: 'bl-6', title: 'Have a quiet bookstore + coffee date', category: 'Dates', done: true },
  { id: 'bl-7', title: 'Take a disposable-camera photo strip together', category: 'Dates', done: false },
]

export const DEFAULT_SONGS = [
  {
    id: 'song-1',
    title: 'Until I Found You',
    artist: 'Stephen Sanchez',
    url: 'https://open.spotify.com/search/Until%20I%20Found%20You%20Stephen%20Sanchez',
    note: 'The song we played softly during our very first long video call.',
    pinned: true,
  },
  {
    id: 'song-2',
    title: 'Lover',
    artist: 'Taylor Swift',
    url: 'https://open.spotify.com/search/Lover%20Taylor%20Swift',
    note: 'Feels exactly like slow dancing in our own quiet little room.',
    pinned: false,
  },
  {
    id: 'song-3',
    title: 'Tum Se Hi',
    artist: 'Mohit Chauhan',
    url: 'https://www.youtube.com/results?search_query=Tum+Se+Hi+Mohit+Chauhan',
    note: 'Every late-night walk reminds me of this melody and you.',
    pinned: false,
  },
]

export const DEFAULT_GOODNIGHT = {
  message:
    'Sleep softly tonight, my love. Thank you for making even the quiet days feel warm. Same moon, always — see you in the morning.',
  fromName: 'Your Partner',
  fromUid: null,
  updatedAt: null,
}

export const DEFAULT_REASONS = [
  {
    id: 'reason-1',
    text: 'The way you always check if I got home safely and remembered to eat.',
  },
  {
    id: 'reason-2',
    text: 'Your laugh makes even the longest, hardest day feel effortless.',
  },
  {
    id: 'reason-3',
    text: 'How we can sit in comfortable silence on a call and still feel close.',
  },
  {
    id: 'reason-4',
    text: 'You remember tiny details I mentioned once weeks ago.',
  },
  {
    id: 'reason-5',
    text: 'No matter how far apart we are, you always feel like home to me.',
  },
  {
    id: 'reason-6',
    text: 'The gentleness and patience you bring into every single conversation.',
  },
]

export const DEFAULT_STATE = {
  anniversaryDate: '2024-02-14',
  nextMeetDate: '',
  hugCount: 0,
  lastHugBy: null,
  lastHugByName: null,
  lastHugAt: null,
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadLocalState() {
  return {
    anniversaryDate:
      readJson(STORAGE_KEYS.anniversaryDate, DEFAULT_STATE.anniversaryDate) ||
      DEFAULT_STATE.anniversaryDate,
    nextMeetDate:
      readJson(STORAGE_KEYS.nextMeetDate, DEFAULT_STATE.nextMeetDate) ||
      DEFAULT_STATE.nextMeetDate,
    ...(readJson(STORAGE_KEYS.hugs, {}) || {}),
  }
}

export function saveLocalAnniversary(dateStr) {
  return writeJson(STORAGE_KEYS.anniversaryDate, dateStr)
}

export function saveLocalNextMeet(dateStr) {
  return writeJson(STORAGE_KEYS.nextMeetDate, dateStr)
}

export function saveLocalHugs(hugs) {
  return writeJson(STORAGE_KEYS.hugs, hugs)
}

export function loadLocalMoods() {
  return (
    readJson(STORAGE_KEYS.moods, {
      'demo-me': {
        mood: 'missing',
        note: 'Counting down until our late-night call. Don’t forget to drink water today.',
        updatedAt: null,
        reaction: null,
      },
      'demo-partner': {
        mood: 'happy',
        note: 'Saw the prettiest sunset and immediately wished you were right here next to me.',
        updatedAt: null,
        reaction: null,
      },
    }) || {}
  )
}

export function saveLocalMoods(moods) {
  return writeJson(STORAGE_KEYS.moods, moods)
}

const SEED_IMAGE_BY_ID = {
  'mem-first-meeting': SEED_PHOTOS.sunset,
  'mem-first-date': SEED_PHOTOS.coffeeDate,
  'mem-best-moment': SEED_PHOTOS.moonlight,
  'mem-screenshot': SEED_PHOTOS.videoCall,
}

export function loadMemories() {
  const saved = readJson(STORAGE_KEYS.memories, null)
  if (!Array.isArray(saved)) return DEFAULT_MEMORIES
  return saved.map((item) => {
    const freshSeed = SEED_IMAGE_BY_ID[item?.id]
    if (
      freshSeed &&
      typeof item.image === 'string' &&
      item.image.startsWith('data:image/svg+xml')
    ) {
      return { ...item, image: freshSeed }
    }
    return item
  })
}

export function saveMemories(memories) {
  return writeJson(STORAGE_KEYS.memories, memories)
}

export function loadLetters() {
  const saved = readJson(STORAGE_KEYS.letters, null)
  return Array.isArray(saved) ? saved : DEFAULT_LETTERS
}

export function saveLetters(letters) {
  return writeJson(STORAGE_KEYS.letters, letters)
}

export function loadImportantDates() {
  const saved = readJson(STORAGE_KEYS.importantDates, null)
  return Array.isArray(saved) ? saved : DEFAULT_IMPORTANT_DATES
}

export function saveImportantDates(dates) {
  return writeJson(STORAGE_KEYS.importantDates, dates)
}

export function loadJarNotes() {
  const saved = readJson(STORAGE_KEYS.loveJar, null)
  return Array.isArray(saved) ? saved : DEFAULT_JAR_NOTES
}

export function saveJarNotes(notes) {
  return writeJson(STORAGE_KEYS.loveJar, notes)
}

export function loadSurpriseBox() {
  const saved = readJson(STORAGE_KEYS.surpriseBox, null)
  return saved && typeof saved === 'object'
    ? { ...DEFAULT_SURPRISE_BOX, ...saved }
    : DEFAULT_SURPRISE_BOX
}

export function saveSurpriseBox(box) {
  return writeJson(STORAGE_KEYS.surpriseBox, box)
}

export function loadDailyAnswers() {
  const saved = readJson(STORAGE_KEYS.dailyAnswers, null)
  return saved && typeof saved === 'object' ? saved : {}
}

export function saveDailyAnswers(answers) {
  return writeJson(STORAGE_KEYS.dailyAnswers, answers)
}

export function loadQuiz() {
  const saved = readJson(STORAGE_KEYS.quiz, null)
  if (!saved || typeof saved !== 'object' || !Array.isArray(saved.questions)) {
    return DEFAULT_QUIZ
  }
  return {
    scores: saved.scores && typeof saved.scores === 'object' ? saved.scores : {},
    answeredBy: saved.answeredBy && typeof saved.answeredBy === 'object' ? saved.answeredBy : {},
    questions: saved.questions,
  }
}

export function saveQuiz(quiz) {
  return writeJson(STORAGE_KEYS.quiz, quiz)
}

export function loadBucketList() {
  const saved = readJson(STORAGE_KEYS.bucketList, null)
  return Array.isArray(saved) ? saved : DEFAULT_BUCKET_LIST
}

export function saveBucketList(items) {
  return writeJson(STORAGE_KEYS.bucketList, items)
}

export function loadSongs() {
  const saved = readJson(STORAGE_KEYS.songs, null)
  return Array.isArray(saved) ? saved : DEFAULT_SONGS
}

export function saveSongs(songs) {
  return writeJson(STORAGE_KEYS.songs, songs)
}

export function loadGoodnight() {
  const saved = readJson(STORAGE_KEYS.goodnight, null)
  return saved && typeof saved === 'object'
    ? { ...DEFAULT_GOODNIGHT, ...saved }
    : DEFAULT_GOODNIGHT
}

export function saveGoodnight(note) {
  return writeJson(STORAGE_KEYS.goodnight, note)
}

export function loadReasons() {
  const saved = readJson(STORAGE_KEYS.reasons, null)
  return Array.isArray(saved) ? saved : DEFAULT_REASONS
}

export function saveReasons(reasons) {
  return writeJson(STORAGE_KEYS.reasons, reasons)
}

export function loadLocalProfiles() {
  return (
    readJson(STORAGE_KEYS.profiles, {
      'demo-me': { avatarUrl: '' },
      'demo-partner': { avatarUrl: '' },
    }) || {}
  )
}

export function saveLocalProfiles(profiles) {
  return writeJson(STORAGE_KEYS.profiles, profiles)
}
