'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { FiSearch, FiClock, FiFileText, FiTrash2 } from 'react-icons/fi'

import SidebarNav from './sections/SidebarNav'
import DashboardView from './sections/DashboardView'
import LoadingOverlay from './sections/LoadingOverlay'
import ResultsView from './sections/ResultsView'

// ---- Types ----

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

interface HistoryEntry {
  id: string
  query: string
  citationFormat: string
  results: ResearchPackage
  timestamp: string
  paperCount: number
}

type CitationFormat = 'APA' | 'MLA' | 'Chicago'
type ViewState = 'dashboard' | 'results' | 'history'

// ---- Constants ----

const AGENT_ID = '69a19165beee285d4ecc5fc1'
const STORAGE_KEY = 'scholarflow_history'

const LOADING_MESSAGES = [
  'Discovering relevant papers on ArXiv...',
  'Extracting key insights and findings...',
  'Formatting citations and analyzing gaps...',
  'Assembling your research package...',
]

const SAMPLE_RESULTS: ResearchPackage = {
  papers: [
    {
      title: 'Attention Is All You Need',
      authors: ['Ashish Vaswani', 'Noam Shazeer', 'Niki Parmar', 'Jakob Uszkoreit'],
      abstract: 'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.',
      publicationDate: '2017-06-12',
      arxivUrl: 'https://arxiv.org/abs/1706.03762',
    },
    {
      title: 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding',
      authors: ['Jacob Devlin', 'Ming-Wei Chang', 'Kenton Lee', 'Kristina Toutanova'],
      abstract: 'We introduce a new language representation model called BERT, which stands for Bidirectional Encoder Representations from Transformers. Unlike recent language representation models, BERT is designed to pre-train deep bidirectional representations from unlabeled text by jointly conditioning on both left and right context in all layers.',
      publicationDate: '2018-10-11',
      arxivUrl: 'https://arxiv.org/abs/1810.04805',
    },
    {
      title: 'Language Models are Few-Shot Learners',
      authors: ['Tom Brown', 'Benjamin Mann', 'Nick Ryder', 'Melanie Subbiah'],
      abstract: 'Recent work has demonstrated substantial gains on many NLP tasks and benchmarks by pre-training on a large corpus of text followed by fine-tuning on a specific task. We show that scaling up language models greatly improves task-agnostic, few-shot performance, sometimes even reaching competitiveness with prior state-of-the-art fine-tuning approaches.',
      publicationDate: '2020-05-28',
      arxivUrl: 'https://arxiv.org/abs/2005.14165',
    },
  ],
  overallSynthesis: 'The research landscape in transformer architectures for NLP has evolved rapidly from the foundational **Attention Is All You Need** paper through **BERT** and **GPT-3**, each building upon the self-attention mechanism. Key trends include:\n\n- Scaling model parameters for improved performance\n- Pre-training on diverse corpora followed by task-specific fine-tuning\n- Movement toward few-shot and zero-shot learning capabilities\n\nThese developments have fundamentally transformed how language understanding systems are designed and deployed.',
  commonThemes: [
    'Self-attention mechanisms',
    'Pre-training and fine-tuning',
    'Scaling laws',
    'Transfer learning',
    'Few-shot learning',
  ],
  paperInsights: [
    {
      paperTitle: 'Attention Is All You Need',
      summary: 'Introduces the Transformer architecture that replaces recurrence with multi-head self-attention, achieving state-of-the-art results on machine translation.',
      keyFindings: [
        'Multi-head attention allows the model to attend to information from different representation subspaces',
        'Positional encodings compensate for the lack of recurrence',
        'Training is significantly more parallelizable than recurrent models',
      ],
      methodology: 'Encoder-decoder architecture with stacked self-attention and point-wise fully connected layers, trained on WMT 2014 English-to-German and English-to-French translation tasks.',
      significance: 'Foundational paper that spawned the entire modern NLP revolution, enabling BERT, GPT, and all subsequent large language models.',
    },
    {
      paperTitle: 'BERT: Pre-training of Deep Bidirectional Transformers',
      summary: 'Proposes bidirectional pre-training using masked language modeling and next sentence prediction, setting new benchmarks across 11 NLP tasks.',
      keyFindings: [
        'Bidirectional context significantly outperforms left-to-right or right-to-left approaches',
        'Masked language model pre-training enables deep bidirectional representations',
        'Fine-tuning with minimal task-specific architecture changes achieves state-of-the-art results',
      ],
      methodology: 'Pre-training on BooksCorpus and English Wikipedia using MLM and NSP objectives, followed by fine-tuning on GLUE, SQuAD, and SWAG benchmarks.',
      significance: 'Demonstrated that pre-trained representations can substantially reduce the need for task-specific architectures, democratizing NLP.',
    },
    {
      paperTitle: 'Language Models are Few-Shot Learners',
      summary: 'Shows that scaling language models to 175B parameters enables strong few-shot performance across many tasks without fine-tuning.',
      keyFindings: [
        'GPT-3 achieves competitive results on benchmarks with just a few examples in the prompt',
        'Scaling provides smooth improvements in few-shot performance',
        'In-context learning emerges as a capability at sufficient scale',
      ],
      methodology: 'Autoregressive language model trained on a filtered version of Common Crawl, evaluated on dozens of NLP benchmarks in zero-shot, one-shot, and few-shot settings.',
      significance: 'Pioneered the in-context learning paradigm and demonstrated that scale alone can unlock new capabilities.',
    },
  ],
  citations: [
    {
      paperTitle: 'Attention Is All You Need',
      apa: 'Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, L., & Polosukhin, I. (2017). Attention is all you need. Advances in Neural Information Processing Systems, 30, 5998-6008.',
      mla: 'Vaswani, Ashish, et al. "Attention is all you need." Advances in Neural Information Processing Systems 30 (2017): 5998-6008.',
      chicago: 'Vaswani, Ashish, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, and Illia Polosukhin. "Attention Is All You Need." In Advances in Neural Information Processing Systems, 30:5998-6008, 2017.',
    },
    {
      paperTitle: 'BERT',
      apa: 'Devlin, J., Chang, M.-W., Lee, K., & Toutanova, K. (2019). BERT: Pre-training of deep bidirectional transformers for language understanding. In Proceedings of NAACL-HLT (pp. 4171-4186).',
      mla: 'Devlin, Jacob, et al. "BERT: Pre-training of deep bidirectional transformers for language understanding." Proceedings of NAACL-HLT. 2019.',
      chicago: 'Devlin, Jacob, Ming-Wei Chang, Kenton Lee, and Kristina Toutanova. "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding." In Proceedings of NAACL-HLT, 4171-4186, 2019.',
    },
    {
      paperTitle: 'Language Models are Few-Shot Learners',
      apa: 'Brown, T., Mann, B., Ryder, N., Subbiah, M., et al. (2020). Language models are few-shot learners. Advances in Neural Information Processing Systems, 33, 1877-1901.',
      mla: 'Brown, Tom, et al. "Language models are few-shot learners." Advances in Neural Information Processing Systems 33 (2020): 1877-1901.',
      chicago: 'Brown, Tom, Benjamin Mann, Nick Ryder, Melanie Subbiah, et al. "Language Models Are Few-Shot Learners." In Advances in Neural Information Processing Systems, 33:1877-1901, 2020.',
    },
  ],
  researchGaps: [
    {
      gap: 'Computational Efficiency',
      explanation: 'While transformers achieve strong results, the quadratic complexity of self-attention with respect to sequence length remains a significant barrier for processing long documents. Efficient transformer variants like Longformer and BigBird address this partially.',
    },
    {
      gap: 'Multilingual Performance Parity',
      explanation: 'Most foundational transformer research focuses on English. Performance disparities across languages, especially low-resource languages, remain underexplored.',
    },
  ],
  followUpQuestions: [
    'How do efficient attention mechanisms compare in long-document tasks?',
    'What are the environmental costs of training large transformer models?',
    'How does retrieval-augmented generation change the transformer paradigm?',
    'What role do mixture-of-experts architectures play in scaling transformers?',
  ],
  coverageSummary: 'This research package covers the foundational transformer architecture and its two most influential successors in NLP. The papers span from 2017 to 2020 and trace the evolution from machine translation to general-purpose language understanding. Coverage is strong on architecture design and pre-training strategies but lighter on practical deployment considerations and efficiency optimizations.',
}

// ---- ErrorBoundary ----

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(30, 15%, 8%)', color: 'hsl(35, 20%, 85%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm mb-4" style={{ color: 'hsl(35, 12%, 50%)' }}>{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 rounded-md text-sm"
              style={{ background: 'hsl(30, 50%, 55%)', color: 'hsl(30, 15%, 8%)' }}
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- History View (inline) ----

function HistoryView({
  researchHistory,
  onLoadHistory,
  onDeleteHistory,
}: {
  researchHistory: HistoryEntry[]
  onLoadHistory: (entry: HistoryEntry) => void
  onDeleteHistory: (id: string) => void
}) {
  const [filterText, setFilterText] = useState('')

  const filtered = researchHistory.filter((entry) =>
    entry.query.toLowerCase().includes(filterText.toLowerCase())
  )

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[720px] mx-auto px-6 py-10">
        <h2 className="font-serif text-2xl font-semibold mb-2" style={{ color: 'hsl(35, 20%, 85%)' }}>
          Research History
        </h2>
        <p className="text-sm mb-6" style={{ color: 'hsl(35, 12%, 50%)' }}>
          Browse and reload your past research sessions
        </p>

        <div className="mb-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'hsl(35, 12%, 50%)' }} />
            <Input
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter by keyword..."
              className="pl-9 h-9 text-sm border"
              style={{ background: 'hsl(30, 8%, 28%)', borderColor: 'hsl(30, 10%, 22%)', color: 'hsl(35, 20%, 85%)' }}
            />
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <FiClock className="w-8 h-8 mx-auto mb-3" style={{ color: 'hsl(35, 12%, 50%)' }} />
            <p className="text-sm" style={{ color: 'hsl(35, 12%, 50%)' }}>
              {researchHistory.length === 0 ? 'No research history yet. Start by running your first research query.' : 'No matching results found.'}
            </p>
          </div>
        )}

        <div className="space-y-2">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all duration-200 group"
              style={{ background: 'hsl(30, 12%, 11%)', borderColor: 'hsl(30, 10%, 22%)' }}
              onClick={() => onLoadHistory(entry)}
            >
              <FiFileText className="w-5 h-5 flex-shrink-0" style={{ color: 'hsl(30, 50%, 55%)' }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium" style={{ color: 'hsl(35, 20%, 85%)' }}>
                  {entry.query}
                </p>
                <p className="text-xs mt-1" style={{ color: 'hsl(35, 12%, 50%)' }}>
                  {new Date(entry.timestamp).toLocaleDateString()} at {new Date(entry.timestamp).toLocaleTimeString()}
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
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded"
                  style={{ color: 'hsl(0, 55%, 50%)' }}
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- Main Page ----

export default function Page() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard')
  const [isLoading, setIsLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0])
  const [researchQuery, setResearchQuery] = useState('')
  const [citationFormat, setCitationFormat] = useState<CitationFormat>('APA')
  const [results, setResults] = useState<ResearchPackage | null>(null)
  const [researchHistory, setResearchHistory] = useState<HistoryEntry[]>([])
  const [showSampleData, setShowSampleData] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const queryRef = useRef(researchQuery)
  const formatRef = useRef(citationFormat)

  // Keep refs in sync
  useEffect(() => {
    queryRef.current = researchQuery
  }, [researchQuery])

  useEffect(() => {
    formatRef.current = citationFormat
  }, [citationFormat])

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setResearchHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((history: HistoryEntry[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // ignore storage errors
    }
  }, [])

  // Rotate loading messages
  useEffect(() => {
    if (isLoading) {
      let idx = 0
      loadingIntervalRef.current = setInterval(() => {
        idx = (idx + 1) % LOADING_MESSAGES.length
        setLoadingMessage(LOADING_MESSAGES[idx])
      }, 3000)
    } else {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current)
        loadingIntervalRef.current = null
      }
    }
    return () => {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current)
      }
    }
  }, [isLoading])

  // Handle sample data toggle
  const handleToggleSampleData = useCallback((val: boolean) => {
    setShowSampleData(val)
    if (val) {
      setResearchQuery('Transformer architectures for natural language processing')
      setResults(SAMPLE_RESULTS)
      setCurrentView('results')
    } else {
      setResults(null)
      setCurrentView('dashboard')
    }
  }, [])

  // Run research
  const handleResearch = useCallback(async () => {
    const currentQuery = queryRef.current
    const currentFormat = formatRef.current
    if (!currentQuery.trim()) return

    setIsLoading(true)
    setErrorMessage(null)
    setShowSampleData(false)

    const message = `Research Topic: ${currentQuery}\n\nPreferred Citation Format: ${currentFormat}\n\nPlease find relevant academic papers, extract key insights, generate formatted citations, and identify research gaps.`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response?.result) {
        let data = result.response.result as any
        // Handle stringified JSON
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data)
          } catch {
            // not JSON string
          }
        }

        const researchData = data as ResearchPackage
        setResults(researchData)
        setCurrentView('results')

        // Save to history
        const paperCount = Array.isArray(researchData?.papers) ? researchData.papers.length : 0
        const entry: HistoryEntry = {
          id: Date.now().toString(),
          query: currentQuery,
          citationFormat: currentFormat,
          results: researchData,
          timestamp: new Date().toISOString(),
          paperCount,
        }
        setResearchHistory((prev) => {
          const updated = [entry, ...prev].slice(0, 20)
          saveHistory(updated)
          return updated
        })
      } else {
        setErrorMessage(result.error ?? result.response?.message ?? 'Research failed. Please try again.')
        setCurrentView('dashboard')
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred.')
      setCurrentView('dashboard')
    } finally {
      setIsLoading(false)
    }
  }, [saveHistory])

  // Load from history
  const handleLoadHistory = useCallback((entry: HistoryEntry) => {
    setResearchQuery(entry.query)
    setCitationFormat(entry.citationFormat as CitationFormat)
    setResults(entry.results)
    setCurrentView('results')
    setShowSampleData(false)
  }, [])

  // Delete history entry
  const handleDeleteHistory = useCallback((id: string) => {
    setResearchHistory((prev) => {
      const updated = prev.filter((e) => e.id !== id)
      saveHistory(updated)
      return updated
    })
  }, [saveHistory])

  // Navigate
  const handleNavigate = useCallback((view: ViewState) => {
    if (view === 'dashboard') {
      setCurrentView('dashboard')
      setResults(null)
      setShowSampleData(false)
    } else {
      setCurrentView(view)
    }
  }, [])

  // Follow-up question click
  const handleFollowUpClick = useCallback((question: string) => {
    setResearchQuery(question)
    queryRef.current = question
    // Trigger research after setting query
    setTimeout(() => {
      handleResearch()
    }, 0)
  }, [handleResearch])

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex font-sans" style={{ background: 'hsl(30, 15%, 8%)', color: 'hsl(35, 20%, 85%)', lineHeight: '1.65' }}>
        <SidebarNav
          currentView={currentView}
          onNavigate={handleNavigate}
          historyCount={researchHistory.length}
        />

        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Error banner */}
          {errorMessage && (
            <div className="px-6 py-3 text-sm flex items-center justify-between" style={{ background: 'hsl(0, 30%, 15%)', color: 'hsl(0, 55%, 70%)' }}>
              <span>{errorMessage}</span>
              <button onClick={() => setErrorMessage(null)} className="text-xs underline">
                Dismiss
              </button>
            </div>
          )}

          {/* Loading */}
          {isLoading && <LoadingOverlay loadingMessage={loadingMessage} />}

          {/* Dashboard */}
          {!isLoading && currentView === 'dashboard' && (
            <DashboardView
              researchQuery={researchQuery}
              onQueryChange={setResearchQuery}
              citationFormat={citationFormat}
              onCitationFormatChange={setCitationFormat}
              onSubmit={handleResearch}
              isLoading={isLoading}
              researchHistory={researchHistory}
              onLoadHistory={handleLoadHistory}
              onDeleteHistory={handleDeleteHistory}
              showSampleData={showSampleData}
              onToggleSampleData={handleToggleSampleData}
            />
          )}

          {/* Results */}
          {!isLoading && currentView === 'results' && results && (
            <ResultsView
              results={results}
              researchQuery={researchQuery}
              onQueryChange={setResearchQuery}
              onRerun={handleResearch}
              isLoading={isLoading}
              onFollowUpClick={handleFollowUpClick}
            />
          )}

          {/* History */}
          {!isLoading && currentView === 'history' && (
            <HistoryView
              researchHistory={researchHistory}
              onLoadHistory={handleLoadHistory}
              onDeleteHistory={handleDeleteHistory}
            />
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
