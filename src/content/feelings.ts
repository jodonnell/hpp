/** The feeling bank. Pleasant and difficult feelings are deliberately given equal room. */
export const feelingBank: { family: string; words: string[] }[] = [
  { family: 'Joy', words: ['happy', 'delighted', 'playful', 'amused', 'proud', 'elated'] },
  { family: 'Calm', words: ['peaceful', 'content', 'relieved', 'rested', 'safe', 'steady'] },
  { family: 'Warmth', words: ['loving', 'grateful', 'tender', 'moved', 'connected', 'trusting'] },
  { family: 'Aliveness', words: ['curious', 'hopeful', 'inspired', 'eager', 'brave', 'awed'] },
  { family: 'Sadness', words: ['sad', 'disappointed', 'lonely', 'grieving', 'tired', 'hopeless'] },
  {
    family: 'Fear',
    words: ['anxious', 'worried', 'overwhelmed', 'uneasy', 'insecure', 'panicked'],
  },
  { family: 'Anger', words: ['irritated', 'frustrated', 'resentful', 'hurt', 'bitter', 'furious'] },
  {
    family: 'Shame',
    words: ['embarrassed', 'guilty', 'ashamed', 'inadequate', 'exposed', 'small'],
  },
  {
    family: 'In between',
    words: ['ambivalent', 'numb', 'restless', 'nostalgic', 'confused', 'envious'],
  },
]

export const bodyAreas = [
  'Head',
  'Face and jaw',
  'Throat',
  'Shoulders',
  'Chest',
  'Stomach',
  'Back',
  'Arms and hands',
  'Legs and feet',
]
