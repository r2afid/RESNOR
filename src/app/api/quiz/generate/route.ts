import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: Request) {
  try {
    const { topic_id, difficulty, num_questions } = await request.json()
    const topic = await db.topic.findUnique({
      where: { id: topic_id },
      include: { materials: true, course: true },
    })
    if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 })

    // Try LLM generation
    try {
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'assistant',
            content: `Generate ${num_questions || 5} multiple-choice questions about "${topic.name}" at ${difficulty || 'medium'} difficulty. Return ONLY valid JSON: {"questions":[{"question":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctKey":"A","explanation":"..."}]}`,
          },
          { role: 'user', content: `Generate questions about ${topic.name}.` },
        ],
        thinking: { type: 'disabled' },
      })

      const content = completion.choices[0]?.message?.content || ''
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const quizContent = JSON.parse(jsonMatch[0])
        const quiz = await db.quiz.create({
          data: { topicId: topic_id, title: `${topic.name} Quiz`, difficulty: difficulty || 'medium', timeLimit: 600 },
        })
        for (const q of quizContent.questions) {
          await db.quizQuestion.create({
            data: {
              quizId: quiz.id, question: q.question,
              optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD,
              correctKey: q.correctKey, explanation: q.explanation,
            },
          })
        }
        const questions = await db.quizQuestion.findMany({ where: { quizId: quiz.id } })
        return NextResponse.json({ quiz_id: quiz.id, questions, title: quiz.title })
      }
    } catch { /* fallback to existing */ }

    // Fallback: return existing questions
    const existingQuiz = await db.quiz.findFirst({
      where: { topicId: topic_id },
      include: { questions: true },
    })
    if (existingQuiz) {
      return NextResponse.json({ quiz_id: existingQuiz.id, questions: existingQuiz.questions, title: existingQuiz.title })
    }
    return NextResponse.json({ error: 'Failed to generate questions' }, { status: 500 })
  } catch (error) {
    console.error('Quiz generate error:', error)
    return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const { quiz_id, answers, student_id, time_spent } = await request.json()
    const sid = student_id || 'stu_001'
    const questions = await db.quizQuestion.findMany({ where: { quizId: quiz_id } })
    let correctCount = 0

    const attempt = await db.quizAttempt.create({
      data: { studentId: sid, quizId: quiz_id, totalQuestions: questions.length, correctCount: 0, score: 0, timeSpent: time_spent || 0 },
    })

    for (const q of questions) {
      const selectedKey = answers[q.id]
      const isCorrect = selectedKey === q.correctKey
      if (isCorrect) correctCount++
      await db.quizAnswer.create({
        data: { attemptId: attempt.id, questionId: q.id, selectedKey: selectedKey || '', isCorrect },
      })
    }

    const score = questions.length > 0 ? (correctCount / questions.length) * 100 : 0
    await db.quizAttempt.update({ where: { id: attempt.id }, data: { score, correctCount } })

    return NextResponse.json({
      attempt_id: attempt.id, score: Math.round(score * 10) / 10,
      correct: correctCount, total: questions.length,
    })
  } catch (error) {
    console.error('Quiz submit error:', error)
    return NextResponse.json({ error: 'Failed to submit quiz' }, { status: 500 })
  }
}
