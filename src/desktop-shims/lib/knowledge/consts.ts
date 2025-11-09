export const TAG_SLOT_CONFIG = {
  text: {
    slots: ['tag1', 'tag2', 'tag3'] as const,
    maxSlots: 3,
  },
} as const

export const SUPPORTED_FIELD_TYPES = Object.keys(TAG_SLOT_CONFIG) as Array<
  keyof typeof TAG_SLOT_CONFIG
>

export const TAG_SLOTS = TAG_SLOT_CONFIG.text.slots

export const MAX_TAG_SLOTS = TAG_SLOT_CONFIG.text.maxSlots

export type TagSlot = (typeof TAG_SLOTS)[number]

export function getSlotsForFieldType(_fieldType: string): readonly string[] {
  return TAG_SLOTS
}




