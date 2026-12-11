
export interface DevotionalScripture {
  id: string
  reference: string
  scripture_text: string
  translation: "KJV"
  is_primary: boolean
  display_order: number
}

export interface PublishedDevotional {
  id: string
  title: string
  slug: string
  reflection: string
  practical_application: string
  prayer: string
  published_at: string
  scriptures: DevotionalScripture[]
}
