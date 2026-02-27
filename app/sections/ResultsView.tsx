'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { copyToClipboard } from '@/lib/clipboard'
import {
  FiCopy, FiCheck, FiChevronDown, FiChevronUp,
  FiExternalLink, FiRefreshCw, FiTag, FiAlertCircle,
  FiArrowRight, FiFileText,
} from 'react-icons/fi'
import { HiLightBulb, HiBookOpen } from 'react-icons/hi'

interface Paper {
  title: string
  authors: string[]
  abstract: string
  publicationDate: string
  arxivUrl: string
}

interface PaperInsight {
  paperTitle: string
  summary: string
  keyFindings: string[]
  methodology: string
  significance: string
}

interface Citation {
  paperTitle: string
  apa: string
  mla: string
  chicago: string
}

interface ResearchGap {
  gap: string
  explanation: string
}

interface ResearchPackage {
  papers: Paper[]
  overallSynthesis: string
  commonThemes: string[]
  paperInsights: PaperInsight[]
  citations: Citation[]
  researchGaps: ResearchGap[]
  followUpQuestions: string[]
  coverageSummary: string
}

type TabState = 'papers' | 'insights' | 'citations' | 'strategy'

interface ResultsViewProps {
  results: ResearchPackage
  researchQuery: string
  onQueryChange: (q: string) => void
  onRerun: () => void
  isLoading: boolean
  onFollowUpClick: (question: string) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1" style={{ color: 'hsl(35, 20%, 85%)' }}>{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1" style={{ color: 'hsl(35, 20%, 85%)' }}>{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2" style={{ color: 'hsl(35, 20%, 85%)' }}>{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm" style={{ color: 'hsl(35, 18%, 80%)' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm" style={{ color: 'hsl(35, 18%, 80%)' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm" style={{ color: 'hsl(35, 18%, 80%)', lineHeight: '1.65' }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold" style={{ color: 'hsl(35, 20%, 85%)' }}>{part}</strong> : part
  )
}

function PapersTab({ papers, expandedPapers, togglePaper }: { papers: Paper[]; expandedPapers: Set<number>; togglePaper: (i: number) => void }) {
  const safePapers = Array.isArray(papers) ? papers : []
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <Badge style={{ background: 'hsl(30, 50%, 55%)', color: 'hsl(30, 15%, 8%)' }}>
          {safePapers.length} {safePapers.length === 1 ? 'paper' : 'papers'} found
        </Badge>
      </div>
      {safePapers.map((paper, i) => {
        const isExpanded = expandedPapers.has(i)
        return (
          <Card key={i} className="border transition-all duration-200" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <button onClick={() => togglePaper(i)} className="text-left w-full">
                    <h4 className="font-serif font-semibold text-sm leading-snug" style={{ color: 'hsl(35, 20%, 85%)' }}>
                      {paper?.title ?? 'Untitled'}
                    </h4>
                  </button>
                  <p className="text-xs mt-1.5" style={{ color: 'hsl(35, 12%, 50%)' }}>
                    {Array.isArray(paper?.authors) ? paper.authors.join(', ') : 'Unknown authors'}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs" style={{ color: 'hsl(35, 12%, 50%)' }}>
                      {paper?.publicationDate ?? 'Unknown date'}
                    </span>
                    {paper?.arxivUrl && (
                      <a
                        href={paper.arxivUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs flex items-center gap-1 transition-colors"
                        style={{ color: 'hsl(30, 50%, 55%)' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FiExternalLink className="w-3 h-3" />
                        ArXiv
                      </a>
                    )}
                  </div>
                </div>
                <button onClick={() => togglePaper(i)} className="flex-shrink-0 p-1" style={{ color: 'hsl(35, 12%, 50%)' }}>
                  {isExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                </button>
              </div>
              {isExpanded && paper?.abstract && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: 'hsl(30, 10%, 22%)' }}>
                  <p className="text-sm leading-relaxed" style={{ color: 'hsl(35, 18%, 80%)', lineHeight: '1.65' }}>
                    {paper.abstract}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
      {safePapers.length === 0 && (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: 'hsl(35, 12%, 50%)' }}>No papers found.</p>
        </div>
      )}
    </div>
  )
}

function InsightsTab({ results }: { results: ResearchPackage }) {
  const synthesis = results?.overallSynthesis ?? ''
  const themes = Array.isArray(results?.commonThemes) ? results.commonThemes : []
  const insights = Array.isArray(results?.paperInsights) ? results.paperInsights : []

  return (
    <div className="space-y-5">
      {synthesis && (
        <Card className="border-l-4" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)', borderLeftColor: 'hsl(20, 55%, 50%)' }}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-medium flex items-center gap-2" style={{ color: 'hsl(20, 55%, 50%)' }}>
              <HiLightBulb className="w-4 h-4" />
              Overall Synthesis
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {renderMarkdown(synthesis)}
          </CardContent>
        </Card>
      )}

      {themes.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2" style={{ color: 'hsl(35, 18%, 80%)' }}>
            <FiTag className="w-3.5 h-3.5" style={{ color: 'hsl(30, 50%, 55%)' }} />
            Common Themes
          </h4>
          <div className="flex flex-wrap gap-2">
            {themes.map((theme, i) => (
              <Badge key={i} variant="secondary" className="text-xs" style={{ background: 'hsl(30, 8%, 20%)', color: 'hsl(30, 50%, 55%)', borderColor: 'hsl(30, 10%, 22%)' }}>
                {theme}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {insights.map((insight, i) => (
        <Card key={i} className="border" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="font-serif text-sm font-semibold" style={{ color: 'hsl(35, 20%, 85%)' }}>
              {insight?.paperTitle ?? 'Untitled Paper'}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            {insight?.summary && (
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: 'hsl(35, 12%, 50%)' }}>Summary</p>
                {renderMarkdown(insight.summary)}
              </div>
            )}
            {Array.isArray(insight?.keyFindings) && insight.keyFindings.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: 'hsl(35, 12%, 50%)' }}>Key Findings</p>
                <ul className="space-y-1">
                  {insight.keyFindings.map((finding, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm" style={{ color: 'hsl(35, 18%, 80%)' }}>
                      <FiArrowRight className="w-3 h-3 mt-1 flex-shrink-0" style={{ color: 'hsl(30, 50%, 55%)' }} />
                      <span style={{ lineHeight: '1.65' }}>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {insight?.methodology && (
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: 'hsl(35, 12%, 50%)' }}>Methodology</p>
                <p className="text-sm" style={{ color: 'hsl(35, 18%, 80%)', lineHeight: '1.65' }}>{insight.methodology}</p>
              </div>
            )}
            {insight?.significance && (
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: 'hsl(35, 12%, 50%)' }}>Significance</p>
                <p className="text-sm" style={{ color: 'hsl(35, 18%, 80%)', lineHeight: '1.65' }}>{insight.significance}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
      {insights.length === 0 && !synthesis && (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: 'hsl(35, 12%, 50%)' }}>No insights available.</p>
        </div>
      )}
    </div>
  )
}

function CitationsTab({ citations, activeCitationStyle, onStyleChange }: {
  citations: Citation[]
  activeCitationStyle: 'apa' | 'mla' | 'chicago'
  onStyleChange: (style: 'apa' | 'mla' | 'chicago') => void
}) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)
  const safeCitations = Array.isArray(citations) ? citations : []

  const handleCopy = async (text: string, index: number) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    }
  }

  const handleCopyAll = async () => {
    const allCitations = safeCitations
      .map((c) => c?.[activeCitationStyle] ?? '')
      .filter(Boolean)
      .join('\n\n')
    const success = await copyToClipboard(allCitations)
    if (success) {
      setCopiedAll(true)
      setTimeout(() => setCopiedAll(false), 2000)
    }
  }

  const styleButtons = [
    { key: 'apa' as const, label: 'APA' },
    { key: 'mla' as const, label: 'MLA' },
    { key: 'chicago' as const, label: 'Chicago' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {styleButtons.map((style) => (
            <button
              key={style.key}
              onClick={() => onStyleChange(style.key)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200"
              style={{
                background: activeCitationStyle === style.key ? 'hsl(30, 50%, 55%)' : 'hsl(30, 10%, 16%)',
                color: activeCitationStyle === style.key ? 'hsl(30, 15%, 8%)' : 'hsl(35, 12%, 50%)',
              }}
            >
              {style.label}
            </button>
          ))}
        </div>
        {safeCitations.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            className="text-xs border"
            style={{ borderColor: 'hsl(30, 10%, 22%)', color: 'hsl(35, 18%, 80%)', background: 'transparent' }}
          >
            {copiedAll ? <FiCheck className="w-3 h-3 mr-1.5" /> : <FiCopy className="w-3 h-3 mr-1.5" />}
            {copiedAll ? 'Copied!' : 'Copy All'}
          </Button>
        )}
      </div>

      {safeCitations.map((citation, i) => {
        const text = citation?.[activeCitationStyle] ?? ''
        return (
          <Card key={i} className="border" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium mb-2" style={{ color: 'hsl(35, 12%, 50%)' }}>
                    {citation?.paperTitle ?? 'Untitled'}
                  </p>
                  <p className="font-mono text-sm leading-relaxed" style={{ color: 'hsl(35, 18%, 80%)', lineHeight: '1.65' }}>
                    {text}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(text, i)}
                  className="flex-shrink-0 p-1.5 rounded transition-colors"
                  style={{ color: copiedIndex === i ? 'hsl(120, 40%, 50%)' : 'hsl(35, 12%, 50%)' }}
                >
                  {copiedIndex === i ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
                </button>
              </div>
            </CardContent>
          </Card>
        )
      })}
      {safeCitations.length === 0 && (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: 'hsl(35, 12%, 50%)' }}>No citations available.</p>
        </div>
      )}
    </div>
  )
}

function StrategyTab({ results, onFollowUpClick }: { results: ResearchPackage; onFollowUpClick: (q: string) => void }) {
  const coverage = results?.coverageSummary ?? ''
  const gaps = Array.isArray(results?.researchGaps) ? results.researchGaps : []
  const questions = Array.isArray(results?.followUpQuestions) ? results.followUpQuestions : []

  return (
    <div className="space-y-5">
      {coverage && (
        <Card className="border" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-medium flex items-center gap-2" style={{ color: 'hsl(30, 50%, 55%)' }}>
              <HiBookOpen className="w-4 h-4" />
              Coverage Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {renderMarkdown(coverage)}
          </CardContent>
        </Card>
      )}

      {gaps.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2" style={{ color: 'hsl(35, 18%, 80%)' }}>
            <FiAlertCircle className="w-3.5 h-3.5" style={{ color: 'hsl(20, 55%, 50%)' }} />
            Research Gaps
          </h4>
          <div className="space-y-2">
            {gaps.map((gap, i) => (
              <Card key={i} className="border" style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-sm mb-1" style={{ color: 'hsl(20, 55%, 50%)' }}>
                    {gap?.gap ?? 'Unknown gap'}
                  </h5>
                  <p className="text-sm" style={{ color: 'hsl(35, 18%, 80%)', lineHeight: '1.65' }}>
                    {gap?.explanation ?? ''}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {questions.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-3" style={{ color: 'hsl(35, 18%, 80%)' }}>
            Follow-up Research Questions
          </h4>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, i) => (
              <button
                key={i}
                onClick={() => onFollowUpClick(q)}
                className="text-xs px-3 py-2 rounded-lg border text-left transition-all duration-200"
                style={{
                  background: 'hsl(30, 10%, 16%)',
                  borderColor: 'hsl(30, 10%, 22%)',
                  color: 'hsl(35, 18%, 80%)',
                }}
              >
                <span className="flex items-center gap-1.5">
                  <FiArrowRight className="w-3 h-3 flex-shrink-0" style={{ color: 'hsl(30, 50%, 55%)' }} />
                  {q}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!coverage && gaps.length === 0 && questions.length === 0 && (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: 'hsl(35, 12%, 50%)' }}>No strategy data available.</p>
        </div>
      )}
    </div>
  )
}

export default function ResultsView({ results, researchQuery, onQueryChange, onRerun, isLoading, onFollowUpClick }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<TabState>('papers')
  const [expandedPapers, setExpandedPapers] = useState<Set<number>>(new Set())
  const [activeCitationStyle, setActiveCitationStyle] = useState<'apa' | 'mla' | 'chicago'>('apa')

  const togglePaper = (index: number) => {
    setExpandedPapers((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }

  const paperCount = Array.isArray(results?.papers) ? results.papers.length : 0
  const insightCount = Array.isArray(results?.paperInsights) ? results.paperInsights.length : 0
  const citationCount = Array.isArray(results?.citations) ? results.citations.length : 0
  const gapCount = Array.isArray(results?.researchGaps) ? results.researchGaps.length : 0

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: 'hsl(30, 10%, 22%)', background: 'hsl(30, 13%, 9%)' }}>
        <Input
          value={researchQuery}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Refine your research query..."
          className="flex-1 h-9 text-sm border"
          style={{ background: 'hsl(30, 8%, 28%)', borderColor: 'hsl(30, 10%, 22%)', color: 'hsl(35, 20%, 85%)' }}
        />
        <Button
          onClick={onRerun}
          disabled={isLoading || !researchQuery.trim()}
          size="sm"
          className="h-9 px-4 text-xs font-medium"
          style={{ background: 'hsl(30, 50%, 55%)', color: 'hsl(30, 15%, 8%)' }}
        >
          <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Re-run
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[800px] mx-auto px-6 py-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabState)}>
            <TabsList className="w-full justify-start gap-1 rounded-lg p-1 mb-6" style={{ background: 'hsl(30, 10%, 16%)' }}>
              <TabsTrigger
                value="papers"
                className="text-xs font-medium rounded-md px-3 py-1.5 data-[state=active]:shadow-sm transition-all"
                style={{
                  color: activeTab === 'papers' ? 'hsl(30, 15%, 8%)' : 'hsl(35, 12%, 50%)',
                  background: activeTab === 'papers' ? 'hsl(30, 50%, 55%)' : 'transparent',
                }}
              >
                <FiFileText className="w-3.5 h-3.5 mr-1.5" />
                Papers ({paperCount})
              </TabsTrigger>
              <TabsTrigger
                value="insights"
                className="text-xs font-medium rounded-md px-3 py-1.5 data-[state=active]:shadow-sm transition-all"
                style={{
                  color: activeTab === 'insights' ? 'hsl(30, 15%, 8%)' : 'hsl(35, 12%, 50%)',
                  background: activeTab === 'insights' ? 'hsl(30, 50%, 55%)' : 'transparent',
                }}
              >
                <HiLightBulb className="w-3.5 h-3.5 mr-1.5" />
                Insights ({insightCount})
              </TabsTrigger>
              <TabsTrigger
                value="citations"
                className="text-xs font-medium rounded-md px-3 py-1.5 data-[state=active]:shadow-sm transition-all"
                style={{
                  color: activeTab === 'citations' ? 'hsl(30, 15%, 8%)' : 'hsl(35, 12%, 50%)',
                  background: activeTab === 'citations' ? 'hsl(30, 50%, 55%)' : 'transparent',
                }}
              >
                <FiCopy className="w-3.5 h-3.5 mr-1.5" />
                Citations ({citationCount})
              </TabsTrigger>
              <TabsTrigger
                value="strategy"
                className="text-xs font-medium rounded-md px-3 py-1.5 data-[state=active]:shadow-sm transition-all"
                style={{
                  color: activeTab === 'strategy' ? 'hsl(30, 15%, 8%)' : 'hsl(35, 12%, 50%)',
                  background: activeTab === 'strategy' ? 'hsl(30, 50%, 55%)' : 'transparent',
                }}
              >
                <FiAlertCircle className="w-3.5 h-3.5 mr-1.5" />
                Strategy ({gapCount})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="papers">
              <PapersTab papers={results?.papers ?? []} expandedPapers={expandedPapers} togglePaper={togglePaper} />
            </TabsContent>
            <TabsContent value="insights">
              <InsightsTab results={results} />
            </TabsContent>
            <TabsContent value="citations">
              <CitationsTab citations={results?.citations ?? []} activeCitationStyle={activeCitationStyle} onStyleChange={setActiveCitationStyle} />
            </TabsContent>
            <TabsContent value="strategy">
              <StrategyTab results={results} onFollowUpClick={onFollowUpClick} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
