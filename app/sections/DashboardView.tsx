'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { FiSearch, FiClock, FiFileText, FiTrash2 } from 'react-icons/fi'

type CitationFormat = 'APA' | 'MLA' | 'Chicago'

interface HistoryEntry {
  id: string
  query: string
  citationFormat: string
  results: any
  timestamp: string
  paperCount: number
}

interface DashboardViewProps {
  researchQuery: string
  onQueryChange: (query: string) => void
  citationFormat: CitationFormat
  onCitationFormatChange: (format: CitationFormat) => void
  onSubmit: () => void
  isLoading: boolean
  researchHistory: HistoryEntry[]
  onLoadHistory: (entry: HistoryEntry) => void
  onDeleteHistory: (id: string) => void
  showSampleData: boolean
  onToggleSampleData: (val: boolean) => void
}

const SAMPLE_QUERIES = [
  'Transformer architectures for natural language processing',
  'Reinforcement learning applications in robotics',
  'Graph neural networks for drug discovery',
]

export default function DashboardView({
  researchQuery,
  onQueryChange,
  citationFormat,
  onCitationFormatChange,
  onSubmit,
  isLoading,
  researchHistory,
  onLoadHistory,
  onDeleteHistory,
  showSampleData,
  onToggleSampleData,
}: DashboardViewProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[720px] mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35, 20%, 85%)' }}>
              Research Assistant
            </h2>
            <p className="text-sm mt-1" style={{ color: 'hsl(35, 12%, 50%)' }}>
              Discover papers, extract insights, and generate citations automatically
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs" style={{ color: 'hsl(35, 12%, 50%)' }}>
              Sample Data
            </Label>
            <Switch
              id="sample-toggle"
              checked={showSampleData}
              onCheckedChange={onToggleSampleData}
            />
          </div>
        </div>

        <Card className="border shadow-lg" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}>
          <CardContent className="p-6 space-y-5">
            <div>
              <label className="text-sm font-medium mb-2 block" style={{ color: 'hsl(35, 18%, 80%)' }}>
                Research Topic or Assignment Prompt
              </label>
              <Textarea
                placeholder="Paste your assignment prompt or research topic..."
                value={researchQuery}
                onChange={(e) => onQueryChange(e.target.value)}
                rows={5}
                className="resize-none border text-sm"
                style={{
                  background: 'hsl(30, 8%, 28%)',
                  borderColor: 'hsl(30, 10%, 22%)',
                  color: 'hsl(35, 20%, 85%)',
                  lineHeight: '1.65',
                }}
              />
            </div>

            {showSampleData && (
              <div className="space-y-2">
                <p className="text-xs font-medium" style={{ color: 'hsl(35, 12%, 50%)' }}>Try a sample topic:</p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_QUERIES.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => onQueryChange(q)}
                      className="text-xs px-3 py-1.5 rounded-md border transition-colors duration-200"
                      style={{
                        background: 'hsl(30, 8%, 20%)',
                        borderColor: 'hsl(30, 10%, 22%)',
                        color: 'hsl(35, 18%, 80%)',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-2 block" style={{ color: 'hsl(35, 18%, 80%)' }}>
                Citation Format
              </label>
              <Select value={citationFormat} onValueChange={(val) => onCitationFormatChange(val as CitationFormat)}>
                <SelectTrigger className="w-full border" style={{ background: 'hsl(30, 8%, 28%)', borderColor: 'hsl(30, 10%, 22%)', color: 'hsl(35, 20%, 85%)' }}>
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)', color: 'hsl(35, 20%, 85%)' }}>
                  <SelectItem value="APA">APA (7th Edition)</SelectItem>
                  <SelectItem value="MLA">MLA (9th Edition)</SelectItem>
                  <SelectItem value="Chicago">Chicago (17th Edition)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={onSubmit}
              disabled={isLoading || !researchQuery.trim()}
              className="w-full h-11 font-medium text-sm transition-all duration-200"
              style={{
                background: researchQuery.trim() ? 'hsl(30, 50%, 55%)' : 'hsl(30, 8%, 20%)',
                color: researchQuery.trim() ? 'hsl(30, 15%, 8%)' : 'hsl(35, 12%, 50%)',
              }}
            >
              <FiSearch className="w-4 h-4 mr-2" />
              Research This
            </Button>
          </CardContent>
        </Card>

        {researchHistory.length > 0 && (
          <div className="mt-10">
            <h3 className="font-serif text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'hsl(35, 20%, 85%)' }}>
              <FiClock className="w-4 h-4" style={{ color: 'hsl(30, 50%, 55%)' }} />
              Recent Research
            </h3>
            <div className="space-y-2">
              {researchHistory.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 group"
                  style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}
                  onClick={() => onLoadHistory(entry)}
                >
                  <FiFileText className="w-4 h-4 flex-shrink-0" style={{ color: 'hsl(30, 50%, 55%)' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'hsl(35, 20%, 85%)' }}>
                      {entry.query}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'hsl(35, 12%, 50%)' }}>
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs" style={{ background: 'hsl(30, 8%, 20%)', color: 'hsl(30, 50%, 55%)' }}>
                      {entry.paperCount} papers
                    </Badge>
                    <Badge variant="secondary" className="text-xs" style={{ background: 'hsl(30, 8%, 20%)', color: 'hsl(35, 12%, 50%)' }}>
                      {entry.citationFormat}
                    </Badge>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDeleteHistory(entry.id); }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded"
                      style={{ color: 'hsl(0, 55%, 50%)' }}
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
