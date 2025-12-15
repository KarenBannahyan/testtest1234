"use client"

import type React from "react"

import { useState } from "react"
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

interface AddWordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (original: string, translation: string) => void
}

export function AddWordDialog({ open, onOpenChange, onAdd }: AddWordDialogProps) {
  const [original, setOriginal] = useState("")
  const [translation, setTranslation] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!original.trim() || !translation.trim()) {
      setError("Both fields are required")
      return
    }

    onAdd(original.trim(), translation.trim())
    setOriginal("")
    setTranslation("")
    onOpenChange(false)
  }

  const handleClose = () => {
    setOriginal("")
    setTranslation("")
    setError("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Word</DialogTitle>
          <DialogDescription>Add a new word to your vocabulary collection</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="original">Original Word</Label>
              <Input
                id="original"
                placeholder="e.g., Hello"
                value={original}
                onChange={(e) => setOriginal(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="translation">Translation</Label>
              <Input
                id="translation"
                placeholder="e.g., Hola"
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Add Word</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
