export interface Campaign {
  id: string
  name: string
  link: string
  category: string
  description: string
  tags: string[]
  created_at: string
  created_by: string
}

export type CampaignInsert = Omit<Campaign, 'id' | 'created_at' | 'created_by'>
