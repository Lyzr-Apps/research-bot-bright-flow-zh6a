'use client'

import React from 'react'
import { FiLoader } from 'react-icons/fi'

interface LoadingOverlayProps {
  loadingMessage: string
}

export default function LoadingOverlay({ loadingMessage }: LoadingOverlayProps) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center max-w-sm mx-auto px-6">
        <div className="mb-6">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ background: 'hsl(30, 10%, 16%)' }}>
            <FiLoader className="w-7 h-7 animate-spin" style={{ color: 'hsl(30, 50%, 55%)' }} />
          </div>
        </div>
        <h3 className="font-serif text-lg font-semibold mb-2" style={{ color: 'hsl(35, 20%, 85%)' }}>
          Researching...
        </h3>
        <p className="text-sm mb-6" style={{ color: 'hsl(35, 12%, 50%)' }}>
          {loadingMessage}
        </p>
        <div className="flex justify-center gap-1.5">
          <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(30, 50%, 55%)', animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(30, 50%, 55%)', animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(30, 50%, 55%)', animationDelay: '300ms' }} />
        </div>
        <div className="mt-8 rounded-lg p-3" style={{ background: 'hsl(30, 10%, 16%)' }}>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'hsl(30, 50%, 55%)' }} />
              <span className="text-xs" style={{ color: 'hsl(35, 12%, 50%)' }}>Paper Discovery Agent</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'hsl(30, 50%, 55%)', animationDelay: '500ms' }} />
              <span className="text-xs" style={{ color: 'hsl(35, 12%, 50%)' }}>Insight & Summary Agent</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'hsl(30, 50%, 55%)', animationDelay: '1000ms' }} />
              <span className="text-xs" style={{ color: 'hsl(35, 12%, 50%)' }}>Citation & Strategy Agent</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
