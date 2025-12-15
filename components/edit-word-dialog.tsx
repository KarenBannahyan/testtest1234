"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Word } from "@/app/dashboard/page"

interface EditWordDialogProps {
  word: Word
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (id: string, original: string, translation: string) => void
}

export function EditWordDialog({ word, open, onOpenChange, onEdit }: EditWordDialogProps) {
  const [original, setOriginal] = useState(word.original)
  const [translation, setTranslation] = useState(word.translation)
  const [error, setError] = useState("")

  useEffect(() => {
    setOriginal(word.original)
    setTranslation(word.translation)
  }, [word])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!original.trim() || !translation.trim()) {
      setError("Both fields are required")
      return
    }

    onEdit(word.id, original.trim(), translation.trim())
  }

  const handleClose = () => {
    setOriginal(word.original)
    setTranslation(word.translation)
    setError("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Word</DialogTitle>
          <DialogDescription>Update your vocabulary entry</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-original">Original Word</Label>
              <Input id="edit-original" value={original} onChange={(e) => setOriginal(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-translation">Translation</Label>
              <Input id="edit-translation" value={translation} onChange={(e) => setTranslation(e.target.value)} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
