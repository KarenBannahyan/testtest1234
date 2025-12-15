"use client"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Pencil, Trash2 } from "lucide-react"
import type { Word } from "@/app/dashboard/page"

interface WordListProps {
  words: Word[]
  onEdit: (word: Word) => void
  onDelete: (id: string) => void
}

export function WordList({ words, onEdit, onDelete }: WordListProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Original Word</TableHead>
          <TableHead>Translation</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {words.map((word) => (
          <TableRow key={word.id}>
            <TableCell className="font-medium">{word.original}</TableCell>
            <TableCell>{word.translation}</TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => onEdit(word)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(word.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
