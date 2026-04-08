'use client'

import { useState } from 'react'
import { Campaign } from '@/types'
import {
  ExternalLink,
  Copy,
  Check,
  Tag,
  Trash2,
  ChevronUp,
  ChevronDown,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const CATEGORY_COLORS: Record<string, string> = {
  Email: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  'Social Media': 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  'Paid Ads': 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  SEO: 'bg-green-500/15 text-green-300 border-green-500/30',
  Affiliate: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
  Influencer: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  Event: 'bg-red-500/15 text-red-300 border-red-500/30',
  Other: 'bg-gray-500/15 text-gray-300 border-gray-500/30',
}

type SortField = 'name' | 'category' | 'created_at'
type SortDir = 'asc' | 'desc'

interface Props {
  campaigns: Campaign[]
  onDelete: () => void
}

export default function CampaignTable({ campaigns, onDelete }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  async function copyLink(campaign: Campaign) {
    await navigator.clipboard.writeText(campaign.link)
    setCopiedId(campaign.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  async function deleteCampaign(id: string) {
    if (!confirm('Delete this campaign?')) return
    const supabase = createClient()
    await supabase.from('campaigns').delete().eq('id', id)
    onDelete()
  }

  const sorted = [...campaigns].sort((a, b) => {
    let av = a[sortField] ?? ''
    let bv = b[sortField] ?? ''
    if (sortDir === 'desc') [av, bv] = [bv, av]
    return av < bv ? -1 : av > bv ? 1 : 0
  })

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field)
      return <ChevronUp className="w-3.5 h-3.5 text-gray-600" />
    return sortDir === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-indigo-400" />
    )
  }

  if (campaigns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="bg-gray-800 rounded-full p-4 mb-4">
          <Tag className="w-8 h-8 text-gray-500" />
        </div>
        <p className="text-gray-400 font-medium">No campaigns found</p>
        <p className="text-gray-600 text-sm mt-1">Add your first campaign to get started</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800">
            {[
              { label: 'Name', field: 'name' as SortField },
              { label: 'Category', field: 'category' as SortField },
              { label: 'Description', field: null },
              { label: 'Tags', field: null },
              { label: 'Created', field: 'created_at' as SortField },
              { label: 'Actions', field: null },
            ].map(({ label, field }) => (
              <th
                key={label}
                className={`text-left text-gray-500 font-medium px-4 py-3 ${field ? 'cursor-pointer hover:text-gray-300 select-none' : ''}`}
                onClick={() => field && handleSort(field)}
              >
                <div className="flex items-center gap-1">
                  {label}
                  {field && <SortIcon field={field} />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800/60">
          {sorted.map((c) => (
            <tr key={c.id} className="group hover:bg-gray-800/40 transition-colors">
              {/* Name */}
              <td className="px-4 py-3.5">
                <a
                  href={c.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white font-medium hover:text-indigo-400 transition-colors flex items-center gap-1.5 group/link"
                >
                  {c.name}
                  <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                </a>
                <p className="text-gray-500 text-xs mt-0.5 truncate max-w-[220px]">{c.link}</p>
              </td>

              {/* Category */}
              <td className="px-4 py-3.5">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    CATEGORY_COLORS[c.category] ?? CATEGORY_COLORS['Other']
                  }`}
                >
                  {c.category}
                </span>
              </td>

              {/* Description */}
              <td className="px-4 py-3.5 max-w-[200px]">
                <p className="text-gray-400 text-xs truncate" title={c.description}>
                  {c.description || <span className="text-gray-600 italic">—</span>}
                </p>
              </td>

              {/* Tags */}
              <td className="px-4 py-3.5">
                <div className="flex flex-wrap gap-1">
                  {c.tags?.length > 0 ? (
                    c.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="bg-indigo-500/15 text-indigo-300 text-xs px-2 py-0.5 rounded-full border border-indigo-500/25"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-600 text-xs italic">—</span>
                  )}
                  {c.tags?.length > 3 && (
                    <span className="text-gray-500 text-xs">+{c.tags.length - 3}</span>
                  )}
                </div>
              </td>

              {/* Created */}
              <td className="px-4 py-3.5 text-gray-500 text-xs whitespace-nowrap">
                {new Date(c.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </td>

              {/* Actions */}
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => copyLink(c)}
                    title="Copy link"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                  >
                    {copiedId === c.id ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteCampaign(c.id)}
                    title="Delete"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
