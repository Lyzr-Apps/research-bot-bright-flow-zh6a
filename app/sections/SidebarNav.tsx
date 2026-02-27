'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { FiHome, FiClock, FiBookOpen } from 'react-icons/fi'

interface SidebarNavProps {
  currentView: 'dashboard' | 'results' | 'history'
  onNavigate: (view: 'dashboard' | 'results' | 'history') => void
  historyCount: number
}

export default function SidebarNav({ currentView, onNavigate, historyCount }: SidebarNavProps) {
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: FiHome },
    { id: 'history' as const, label: 'Research History', icon: FiClock },
  ]

  return (
    <aside className="w-[250px] min-h-screen flex flex-col border-r" style={{ background: 'hsl(30, 13%, 9%)', borderColor: 'hsl(30, 10%, 18%)' }}>
      <div className="p-5 flex items-center gap-3 border-b" style={{ borderColor: 'hsl(30, 10%, 18%)' }}>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'hsl(30, 50%, 55%)' }}>
          <FiBookOpen className="w-5 h-5" style={{ color: 'hsl(30, 15%, 8%)' }} />
        </div>
        <h1 className="font-serif text-lg font-semibold tracking-tight" style={{ color: 'hsl(35, 20%, 85%)' }}>
          ScholarFlow
        </h1>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = currentView === item.id || (item.id === 'dashboard' && currentView === 'results')
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
              style={{
                background: isActive ? 'hsl(30, 10%, 16%)' : 'transparent',
                color: isActive ? 'hsl(30, 50%, 55%)' : 'hsl(35, 12%, 50%)',
              }}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
              {item.id === 'history' && historyCount > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs px-1.5 py-0" style={{ background: 'hsl(30, 8%, 20%)', color: 'hsl(35, 12%, 50%)' }}>
                  {historyCount}
                </Badge>
              )}
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t" style={{ borderColor: 'hsl(30, 10%, 18%)' }}>
        <div className="text-xs space-y-1.5" style={{ color: 'hsl(35, 12%, 50%)' }}>
          <p className="font-medium" style={{ color: 'hsl(35, 18%, 80%)' }}>AI Research Pipeline</p>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(120, 40%, 50%)' }} />
            <span>Research Orchestrator</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(120, 40%, 50%)' }} />
            <span>Paper Discovery</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(120, 40%, 50%)' }} />
            <span>Insight & Summary</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(120, 40%, 50%)' }} />
            <span>Citation & Strategy</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
