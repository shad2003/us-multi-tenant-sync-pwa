import { Heart } from 'lucide-react'
import { DailyQuestion } from '../components/play/DailyQuestion'
import { CoupleQuiz } from '../components/play/CoupleQuiz'
import { BucketList } from '../components/play/BucketList'

export function Play({
  myUid,
  myName,
  partnerUid,
  partnerName,
  isPaired = true,
  isProfileLocked = false,
  dailyAnswers,
  onSubmitDailyAnswer,
  quiz,
  onAnswerQuiz,
  onAddQuizQuestion,
  onDeleteQuizQuestion,
  onResetQuizScores,
  bucketList,
  onAddBucketItem,
  onToggleBucketItem,
  onDeleteBucketItem,
}) {
  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="animate-fade-up">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1B18] flex items-center gap-2.5">
          <span>Play &amp; Connect</span>
          <Heart className="w-5 h-5 text-[#B85D43] fill-[#B85D43]" />
        </h1>
        <p className="mt-1 text-sm text-[#6E655E]">
          Little rituals, playful quizzes, and dreams we&apos;re building together.
        </p>
      </header>

      <DailyQuestion
        myUid={myUid}
        myName={myName}
        partnerUid={partnerUid}
        partnerName={partnerName}
        isPaired={isPaired}
        isProfileLocked={isProfileLocked}
        dailyAnswers={dailyAnswers}
        onSubmitAnswer={onSubmitDailyAnswer}
      />

      <CoupleQuiz
        myUid={myUid}
        myName={myName}
        partnerUid={partnerUid}
        partnerName={partnerName}
        isPaired={isPaired}
        isProfileLocked={isProfileLocked}
        quiz={quiz}
        onAnswerQuestion={onAnswerQuiz}
        onAddQuestion={onAddQuizQuestion}
        onDeleteQuestion={onDeleteQuizQuestion}
        onResetScores={onResetQuizScores}
      />

      <BucketList
        items={bucketList}
        onAddItem={onAddBucketItem}
        onToggleItem={onToggleBucketItem}
        onDeleteItem={onDeleteBucketItem}
      />
    </div>
  )
}
