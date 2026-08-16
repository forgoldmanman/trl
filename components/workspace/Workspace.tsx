'use client'

import {
  Grid3X3,
  List,
  SlidersHorizontal,
  Image as ImageIcon,
  BarChart3,
  FileText,
  Database,
  MoreHorizontal,
} from 'lucide-react'

const resources = [
  {
    id: 1,
    name: 'equity_curve.png',
    type: 'chart',
    size: '1.8 MB',
  },
  {
    id: 2,
    name: 'drawdown_analysis.png',
    type: 'chart',
    size: '924 KB',
  },
  {
    id: 3,
    name: 'session_1567_report.pdf',
    type: 'report',
    size: '2.4 MB',
  },
  {
    id: 4,
    name: 'monte_carlo.png',
    type: 'chart',
    size: '1.1 MB',
  },
  {
    id: 5,
    name: 'trade_distribution.png',
    type: 'chart',
    size: '756 KB',
  },
  {
    id: 6,
    name: 'risk_analysis.pdf',
    type: 'report',
    size: '1.3 MB',
  },
]

function ResourceIcon({ type }: { type: string }) {
  if (type === 'chart') {
    return <BarChart3 size={22} />
  }

  if (type === 'report') {
    return <FileText size={22} />
  }

  return <Database size={22} />
}

export function Workspace() {
  return (
    <div className="h-full flex flex-col">

      {/* Workspace header */}
      <div className="shrink-0 border-b border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.015]">

        <div className="px-4 sm:px-6 py-4">

          <div className="flex items-center justify-between gap-4">

            <div className="min-w-0">

              <div className="text-xs text-slate-400 mb-1">
                Strategies / Trend Following / Sessions
              </div>

              <h1 className="text-xl sm:text-2xl font-semibold truncate">
                Session 1567
              </h1>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Algorithm evaluation · 34 instruments · 2022–2026
              </p>

            </div>

            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10">
              <MoreHorizontal size={20} />
            </button>

          </div>

        </div>

        {/* Toolbar */}
        <div className="px-4 sm:px-6 pb-3 flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <button className="px-3 py-1.5 rounded-lg text-sm bg-indigo-500/10 text-indigo-500">
              All
            </button>

            <button className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5">
              Charts
            </button>

            <button className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5">
              Reports
            </button>

          </div>

          <div className="flex items-center gap-1">

            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10">
              <SlidersHorizontal size={17} />
            </button>

            <button className="p-2 rounded-lg bg-slate-100 dark:bg-white/10">
              <Grid3X3 size={17} />
            </button>

            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10">
              <List size={17} />
            </button>

          </div>

        </div>

      </div>

      {/* Resources */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">

          {resources.map(resource => (

            <div
              key={resource.id}
              className="
                group
                rounded-xl
                overflow-hidden
                border border-slate-200 dark:border-white/10
                bg-white dark:bg-white/[0.025]
                hover:border-indigo-500/50
                hover:shadow-xl hover:shadow-indigo-500/5
                transition-all duration-200
                cursor-pointer
              "
            >

              {/* Preview */}
              <div className="
                aspect-[4/3]
                bg-slate-100 dark:bg-[#111522]
                flex items-center justify-center
                text-slate-400
                relative
              ">

                {resource.type === 'chart' ? (
                  <div className="flex flex-col items-center gap-2">
                    <ImageIcon size={34} strokeWidth={1.2} />
                    <span className="text-xs">
                      GRAPH PREVIEW
                    </span>
                  </div>
                ) : (
                  <ResourceIcon type={resource.type} />
                )}

              </div>

              {/* Metadata */}
              <div className="p-3">

                <div className="font-medium text-sm truncate">
                  {resource.name}
                </div>

                <div className="mt-1 text-xs text-slate-400">
                  {resource.size}
                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  )
}