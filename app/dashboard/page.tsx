"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { WordList } from "@/components/word-list"
import { AddWordDialog } from "@/components/add-word-dialog"
import { EditWordDialog } from "@/components/edit-word-dialog"
import { BookOpen, LogOut, Search, Plus, Play } from "lucide-react"

export interface Word {
  id: string
  original: string
  translation: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [words, setWords] = useState<Word[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingWord, setEditingWord] = useState<Word | null>(null)

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }

    const userData = JSON.parse(currentUser)
    setUser(userData)
    setWords(userData.words || [])
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/login")
  }

  const handleAddWord = (original: string, translation: string) => {
    const newWord: Word = {
      id: Date.now().toString(),
      original,
      translation,
    }

    const updatedWords = [...words, newWord]
    setWords(updatedWords)
    updateUserWords(updatedWords)
  }

  const handleEditWord = (id: string, original: string, translation: string) => {
    const updatedWords = words.map((word) => (word.id === id ? { ...word, original, translation } : word))
    setWords(updatedWords)
    updateUserWords(updatedWords)
    setEditingWord(null)
  }

  const handleDeleteWord = (id: string) => {
    const updatedWords = words.filter((word) => word.id !== id)
    setWords(updatedWords)
    updateUserWords(updatedWords)
  }

  const updateUserWords = (updatedWords: Word[]) => {
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const userIndex = users.findIndex((u: any) => u.id === user.id)

    if (userIndex !== -1) {
      users[userIndex].words = updatedWords
      localStorage.setItem("users", JSON.stringify(users))
      localStorage.setItem("currentUser", JSON.stringify(users[userIndex]))
    }
  }

  const filteredWords = words.filter(
    (word) =>
      word.original.toLowerCase().includes(searchQuery.toLowerCase()) ||
      word.translation.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleStartQuiz = () => {
    if (words.length < 3) {
      alert("You need at least 3 words to start a quiz")
      return
    }
    router.push("/quiz")
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">VocabLearn</h1>
              <p className="text-sm text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">My Vocabulary</h2>
              <p className="text-muted-foreground mt-1">
                {words.length} {words.length === 1 ? "word" : "words"} in your collection
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button onClick={handleStartQuiz} disabled={words.length < 3}>
                <Play className="h-4 w-4 mr-2" />
                Start Quiz
              </Button>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Word
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search words..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredWords.length === 0 && searchQuery && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No words match your search</p>
                </div>
              )}
              {filteredWords.length === 0 && !searchQuery && (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No words yet</h3>
                  <p className="text-muted-foreground mb-4">Start building your vocabulary by adding your first word</p>
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Word
                  </Button>
                </div>
              )}
              {filteredWords.length > 0 && (
                <WordList words={filteredWords} onEdit={setEditingWord} onDelete={handleDeleteWord} />
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <AddWordDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} onAdd={handleAddWord} />

      {editingWord && (
        <EditWordDialog
          word={editingWord}
          open={!!editingWord}
          onOpenChange={(open) => !open && setEditingWord(null)}
          onEdit={handleEditWord}
        />
      )}
    </div>
  )
}
