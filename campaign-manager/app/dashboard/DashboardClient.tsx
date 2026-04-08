'use client'

import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Campaign } from '@/types'
import CampaignModal from '@/components/CampaignModal'
import CampaignTable from '@/components/CampaignTable'
import StatsCard from '@/components/StatsCard'
import { createClient } from '@/lib/supabase/client'
import {
  Link2,
  Plus,
  Search,
  LogOut,
  LayoutGrid,
  TrendingUp,
  Tag,
  Filter,
  X,
} from 'lucide-react'

const CATEGORIES = ['All', 'Email', 'Social Media', 'Paid Ads', 'SEO', 'Affiliate', 'Influencer', 'Event', 'Other']

interface Props {
  initialCampaigns: Campaign[]
  userEmail: string
}

export default function DashboardClient({ initialCampaigns, userEmail }: Props) {
  const router = useRouter()
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedTag, setSelectedTag] = useState('')

  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const refreshCampaigns = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('campaigns')
      .select('*')
      .order('created_at', { ascending: false })
    setCampaigns(data ?? [])
  }, [])

  // Collect all tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    campaigns.forEach((c) => c.tags?.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet).sort()
  }, [campaigns])

  // Filtered campaigns
  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.link.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.tags?.some((t) => t.toLowerCase().includes(q))

      const matchCategory = selectedCategory === 'All' || c.category === selectedCategory
      const matchTag = !selectedTag || c.tags?.includes(selectedTag)

      return matchSearch && matchCategory && matchTag
    })
  }, [campaigns, search, selectedCategory, selectedTag])

  // Stats
  const stats = useMemo(() => {
    const categoryCount: Record<string, number> = {}
    campaigns.forEach((c) => {
      categoryCount[c.category] = (categoryCount[c.category] ?? 0) + 1
    })
    const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
    return { total: campaigns.length, topCategory, tags: allTags.length }
  }, [campaigns, allTags])

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Navbar */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Link2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold">CampaignLinks</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-500 text-sm hidden sm:block">{userEmail}</span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-white text-2xl font-bold">Campaigns</h1>
            <p className="text-gray-500 text-sm mt-1">
              Track and manage all your marketing campaign links
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            Add Campaign
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            label="Total Campaigns"
            value={stats.total}
            sub="All time"
            icon={<LayoutGrid className="w-5 h-5 text-indigo-400" />}
            color="bg-indigo-500/10"
          />
          <StatsCard
            label="Top Category"
            value={stats.topCategory}
            sub="Most used"
            icon={<TrendingUp className="w-5 h-5 text-emerald-400" />}
            color="bg-emerald-500/10"
          />
          <StatsCard
            label="Unique Tags"
            value={stats.tags}
            sub="Across all campaigns"
            icon={<Tag className="w-5 h-5 text-purple-400" />}
            color="bg-purple-500/10"
          />
        </div>

        {/* Filters */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-gray-800 flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campaigns, links, tags..."
                className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Category filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500 shrink-0" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tag filter pills */}
          {allTags.length > 0 && (
            <div className="px-4 py-3 border-b border-gray-800 flex flex-wrap gap-1.5">
              {selectedTag && (
                <button
                  onClick={() => setSelectedTag('')}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              )}
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                    selectedTag === tag
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/20'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* Results count */}
          <div className="px-4 py-2.5 bg-gray-800/30 border-b border-gray-800 flex items-center justify-between">
            <span className="text-gray-500 text-xs">
              {filtered.length} of {campaigns.length} campaigns
            </span>
            {(search || selectedCategory !== 'All' || selectedTag) && (
              <button
                onClick={() => {
                  setSearch('')
                  setSelectedCategory('All')
                  setSelectedTag('')
                }}
                className="text-indigo-400 hover:text-indigo-300 text-xs flex items-center gap-1 transition-colors"
              >
                <X className="w-3 h-3" />
                Clear filters
              </button>
            )}
          </div>

          {/* Table */}
          <CampaignTable campaigns={filtered} onDelete={refreshCampaigns} />
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <CampaignModal
          onClose={() => setShowModal(false)}
          onSuccess={refreshCampaigns}
        />
      )}
    </div>
  )
}
