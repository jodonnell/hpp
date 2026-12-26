import type { Theme, ThemeId } from '../types'

export const APP_NAME = 'Stepping Stones'

export const themes: Theme[] = [
  {
    id: 'thoughts',
    name: 'Thoughts',
    tagline: 'Explore the mental landscape',
    description:
      'Get to know your inner dialogue: what occupies you, the beliefs you hold about yourself, and the rules you live by.',
  },
  {
    id: 'feelings',
    name: 'Feelings',
    tagline: 'Develop emotional awareness',
    description:
      'Find words for what you feel, notice where it lives in your body, and learn what it may be asking for. Pleasant feelings count too.',
  },
  {
    id: 'relationships',
    name: 'Relationships',
    tagline: 'Understand what happens between people',
    description:
      'Look at family, friends, partners and colleagues, and at who you become with each of them.',
  },
  {
    id: 'decisions',
    name: 'Decisions',
    tagline: 'Navigate choices and crossroads',
    description:
      'Go beyond pros and cons. The aim is a choice made with more self-awareness, not a single right answer.',
  },
  {
    id: 'past',
    name: 'Revisiting the past',
    tagline: 'Connect then and now',
    description:
      'Return to meaningful moments and periods, and see how they still shape you, both the weight and the gifts.',
  },
  {
    id: 'integration',
    name: 'Integration',
    tagline: 'Move from insight to action',
    description:
      'Take what you discover in writing and in therapy, and give it a place in your everyday life.',
  },
]

export const themeById = Object.fromEntries(themes.map((t) => [t.id, t])) as Record<ThemeId, Theme>

/** "Start from what's happening": what someone might be experiencing, and an exercise for it. */
export const doorways: { says: string; exerciseId: string }[] = [
  { says: 'My mind is full', exerciseId: 'mind-map' },
  { says: 'I’m being hard on myself', exerciseId: 'critic-and-friend' },
  { says: 'I feel something I can’t name', exerciseId: 'finding-the-word' },
  { says: 'I reacted more strongly than I expected', exerciseId: 'beneath-the-feeling' },
  { says: 'There’s something I never said', exerciseId: 'unsent-letter' },
  { says: 'I’m torn between two things', exerciseId: 'push-and-pull' },
  { says: 'An old memory keeps coming back', exerciseId: 'memory-through-the-senses' },
  { says: 'Something good happened', exerciseId: 'captured-moment' },
  { says: 'I just came from therapy', exerciseId: 'after-a-session' },
]
