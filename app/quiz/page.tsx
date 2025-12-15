"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Home, RotateCcw } from "lucide-react"
import type { Word } from "@/app/dashboard/page"

interface QuizQuestion {
  word: Word
  options: string[]
  correctAnswer: string
}

interface QuizResult {
  question: QuizQuestion
  userAnswer: string
  isCorrect: boolean
}

export default function QuizPage() {
  const router = useRouter()
  const [words, setWords] = useState<Word[]>([])
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [results, setResults] = useState<QuizResult[]>([])
  const [quizCompleted, setQuizCompleted] = useState(false)

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    const userWords = userData.words || []

    if (userWords.length < 3) {
      router.push("/dashboard")
      return
    }

    setWords(userWords)
    generateQuiz(userWords)
  }, [router])

  const generateQuiz = (userWords: Word[]) => {
    // Shuffle words and take up to 10
    const shuffled = [...userWords].sort(() => Math.random() - 0.5).slice(0, Math.min(10, userWords.length))

    const quizQuestions: QuizQuestion[] = shuffled.map((word) => {
      // Generate wrong options
      const otherWords = userWords.filter((w) => w.id !== word.id)
      const wrongOptions = otherWords
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((w) => w.translation)

      // Combine and shuffle all options
      const allOptions = [...wrongOptions, word.translation].sort(() => Math.random() - 0.5)

      return {
        word,
        options: allOptions,
        correctAnswer: word.translation,
      }
    })

    setQuestions(quizQuestions)
  }

  const handleAnswerSelect = (answer: string) => {
    if (showResult) return
    setSelectedAnswer(answer)
  }

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) return

    const currentQuestion = questions[currentQuestionIndex]
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer

    setResults([
      ...results,
      {
        question: currentQuestion,
        userAnswer: selectedAnswer,
        isCorrect,
      },
    ])

    setShowResult(true)
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      setQuizCompleted(true)
    }
  }

  const handleRestartQuiz = () => {
    generateQuiz(words)
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setResults([])
    setQuizCompleted(false)
  }

  if (questions.length === 0) {
    return null
  }

  if (quizCompleted) {
    const correctAnswers = results.filter((r) => r.isCorrect).length
    const percentage = Math.round((correctAnswers / results.length) * 100)

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-semibold">Quiz Results</h1>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto space-y-6">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-3xl mb-2">Quiz Complete!</CardTitle>
                <p className="text-muted-foreground">Here's how you did</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="text-6xl font-bold text-primary mb-2">{percentage}%</div>
                  <p className="text-muted-foreground">
                    {correctAnswers} out of {results.length} correct
                  </p>
                </div>

                <div className="space-y-4">
                  {results.map((result, index) => (
                    <Card key={index} className={result.isCorrect ? "border-green-500/50" : "border-red-500/50"}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium mb-1">{result.question.word.original}</p>
                            <p className="text-sm text-muted-foreground">
                              Your answer:{" "}
                              <span className={result.isCorrect ? "text-green-500" : "text-red-500"}>
                                {result.userAnswer}
                              </span>
                            </p>
                            {!result.isCorrect && (
                              <p className="text-sm text-muted-foreground">
                                Correct answer: <span className="text-green-500">{result.question.correctAnswer}</span>
                              </p>
                            )}
                          </div>
                          <div className={`text-2xl ${result.isCorrect ? "text-green-500" : "text-red-500"}`}>
                            {result.isCorrect ? "✓" : "✗"}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button onClick={handleRestartQuiz} className="flex-1">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Try Again
                  </Button>
                  <Button onClick={() => router.push("/dashboard")} variant="outline" className="flex-1">
                    <Home className="h-4 w-4 mr-2" />
                    Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="text-lg font-semibold">Vocabulary Quiz</h1>
            </div>
            <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
              Exit Quiz
            </Button>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-center">What is the translation of:</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary mb-6">{currentQuestion.word.original}</p>
              </div>

              <div className="grid gap-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === option
                  const isCorrect = option === currentQuestion.correctAnswer
                  const showCorrect = showResult && isCorrect
                  const showIncorrect = showResult && isSelected && !isCorrect

                  return (
                    <Button
                      key={index}
                      variant={isSelected && !showResult ? "default" : "outline"}
                      className={`h-auto py-4 text-lg ${
                        showCorrect
                          ? "border-green-500 bg-green-500/10 text-green-600 hover:bg-green-500/20"
                          : showIncorrect
                            ? "border-red-500 bg-red-500/10 text-red-600 hover:bg-red-500/20"
                            : ""
                      }`}
                      onClick={() => handleAnswerSelect(option)}
                      disabled={showResult}
                    >
                      {option}
                      {showCorrect && " ✓"}
                      {showIncorrect && " ✗"}
                    </Button>
                  )
                })}
              </div>

              <div className="flex gap-3">
                {!showResult ? (
                  <Button onClick={handleSubmitAnswer} disabled={!selectedAnswer} className="w-full">
                    Submit Answer
                  </Button>
                ) : (
                  <Button onClick={handleNextQuestion} className="w-full">
                    {currentQuestionIndex < questions.length - 1 ? "Next Question" : "View Results"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
