import type { Answer, AppData, Entry, Reflection } from '../types'
import { addDays, fromKey, todayKey } from './dates'

/** A fictional writer's journal, dated relative to today, so the demo opens mid-use. */

const text = (t: string): Answer => ({ kind: 'text', text: t })
const list = (...items: string[]): Answer => ({ kind: 'list', items })
const feel = (...words: string[]): Answer => ({ kind: 'feelings', words })
const stems = (...answers: string[]): Answer => ({ kind: 'stems', answers })

export function sampleData(): AppData {
  const day = (ago: number) => addDays(todayKey(), -ago)
  const at = (ago: number) => {
    const d = fromKey(day(ago))
    d.setHours(19, 30)
    return d.toISOString()
  }

  const entry = (
    ago: number,
    what: { exercise: string } | 'daily',
    answers: Entry['answers'],
    reflection: Partial<Reflection>,
    more: Partial<Entry> = {}
  ): Entry => ({
    id: what === 'daily' ? `daily-${day(ago)}` : `sample-${what.exercise}`,
    kind: what === 'daily' ? 'daily' : 'exercise',
    exerciseId: what === 'daily' ? undefined : what.exercise,
    date: what === 'daily' ? day(ago) : undefined,
    createdAt: at(ago),
    updatedAt: at(ago),
    finished: true,
    answers,
    reflection: { noticed: '', familiar: '', strength: '', threads: [], ...reflection },
    bookmarked: false,
    links: [],
    laterNotes: [],
    sample: true,
    ...more,
  })

  return {
    version: 1,
    entries: [
      entry(
        44,
        { exercise: 'the-rulebook' },
        {
          shoulds: list(
            'I should always answer right away',
            'I should be the one who stays calm',
            'I should not need help with things I’m good at',
            'I should finish everything before I rest',
            'I should know what people need without being told'
          ),
          rule: { kind: 'choose', items: ['I should finish everything before I rest'] },
          origin: text(
            'It’s my mother’s kitchen. Nobody sat down until the counters were done, and she never sat down.'
          ),
          protects: text(
            'Not being called lazy. If everything was done, nobody could be disappointed in me.'
          ),
          cost: text('Evenings. I’m in the room, but I’m still working in my head.'),
          rewrite: text('I like leaving things in good order, and rest doesn’t have to be earned.'),
        },
        {
          noticed:
            'The rules are all about other people being comfortable. None of them are about me.',
          familiar:
            'Same thing at work. I’m the last to leave and I’m proud of it, and also angry.',
          strength: 'I do care. The rule is a clumsy form of caring.',
          threads: ['being the capable one', 'rest'],
          after: 'mixed',
        },
        {
          links: ['sample-what-i-carry'],
          laterNotes: [
            {
              at: at(12),
              text: 'Reading this a month later: I sat down twice this week with dishes in the sink. Nothing happened.',
            },
          ],
        }
      ),
      entry(
        36,
        'daily',
        {
          page: text(
            'Said yes to covering Dana’s project before she had even finished the sentence. I felt useful for about ten minutes, and then heavy all afternoon.'
          ),
          feelings: feel('proud', 'resentful', 'tired'),
          moment: text('The tall trees on the walk home, all moving at once.'),
        },
        {
          noticed: 'The yes came out before I had checked with myself.',
          threads: ['saying yes too fast'],
          after: 'mixed',
        }
      ),
      entry(
        29,
        { exercise: 'beneath-the-feeling' },
        {
          moment: text(
            'My brother asked if I’d “sorted out” Dad’s appointment, and I snapped at him.'
          ),
          surface: feel('irritated', 'resentful'),
          under: feel('lonely', 'hurt'),
          beliefs: text(
            'Being annoyed was allowed if you were funny about it. Being hurt made everyone uncomfortable, so I learned to tidy it away.'
          ),
          impulse: stems(
            'hang up',
            'make a joke and book the appointment anyway',
            'to be asked how I was doing',
            'saying “I could use a hand with this”'
          ),
        },
        {
          noticed: 'I was not angry about the appointment. I was lonely in it.',
          familiar:
            'This is how it goes at work too: I take it on, then I’m hurt that nobody noticed.',
          strength: 'I could hear the hurt this time without tidying it away.',
          threads: ['being the capable one', 'asking for help'],
          after: 'stirred',
        },
        { bookmarked: true }
      ),
      entry(
        21,
        { exercise: 'captured-moment' },
        {
          senses: stems(
            'steam on the window and the yellow lamp',
            'the radio two rooms away',
            'onions and cumin',
            'the warm handle of the spoon',
            'unhurried'
          ),
          scene: text(
            'I am making soup for no one in particular. It doesn’t have to be good. I taste it, add salt, and stand there. Nobody needs me for twenty minutes.'
          ),
          part: text('I left my phone in the other room.'),
        },
        {
          noticed: 'The ease came from not being on call.',
          strength: 'I made the conditions for this myself. I can do it again.',
          threads: ['rest'],
          after: 'settled',
        }
      ),
      entry(
        15,
        { exercise: 'what-i-carry' },
        {
          heavy: list(
            'The job of keeping everyone okay',
            'My mother’s tiredness',
            'The idea that asking is the same as failing'
          ),
          gifts: list(
            'My grandmother’s way of laughing at herself',
            'Being able to walk into a messy situation and find the first step',
            'Two friends who tell me the truth'
          ),
          repack: text(
            'I’d like to put down my mother’s tiredness. I can love her without carrying it. I want the two friends in the front pocket.'
          ),
        },
        {
          noticed: 'Being capable is on both lists. It’s a gift that got heavy.',
          familiar: 'The kitchen again. It’s where I learned that love looks like work.',
          strength: 'I have more support than I act as if I have.',
          threads: ['being the capable one', 'asking for help'],
          after: 'settled',
        },
        { bookmarked: true, links: ['sample-the-rulebook'] }
      ),
      entry(
        8,
        'daily',
        {
          page: text(
            'Told Dana I’d think about it and get back to her tomorrow. My heart was pounding, over a calendar invite. She said “sure, no rush.”'
          ),
          feelings: feel('anxious', 'relieved', 'proud'),
          moment: text('Dana’s “no rush.” I had been so sure there was a rush.'),
        },
        {
          noticed: 'The urgency was mine, not hers.',
          strength: 'I waited, even with my heart pounding.',
          threads: ['saying yes too fast'],
          after: 'settled',
        }
      ),
      entry(
        3,
        { exercise: 'mind-map' },
        {
          map: {
            kind: 'cluster',
            center: 'This week',
            branches: [
              { text: 'Dad’s move', children: ['who will help?', 'the boxes', 'his face'] },
              { text: 'Work review', children: ['too much on my plate', 'say so?'] },
              { text: 'My brother', children: ['call him first', 'not a joke this time'] },
              { text: 'Sunday', children: ['nothing planned', 'keep it that way'] },
            ],
          },
          beneath: text(
            'Dad’s move has the most energy. It’s worried that I’ll do it all alone and be angry about it. It’s hoping I’ll ask before I’m angry.'
          ),
        },
        {
          noticed: '“Who will help?” is a real question. I’ve been treating it as a complaint.',
          familiar: 'The appointment with Dad. I waited to be offered help and never asked.',
          threads: ['asking for help', 'being the capable one'],
          after: 'mixed',
        }
      ),
    ],
    insights: [
      {
        id: 'sample-insight-1',
        text: 'When I’m irritated, it’s worth checking whether I’m lonely.',
        createdAt: at(29),
        entryId: 'sample-beneath-the-feeling',
        sample: true,
      },
      {
        id: 'sample-insight-2',
        text: 'Being capable is a gift that got heavy. I can set it down without losing it.',
        createdAt: at(15),
        entryId: 'sample-what-i-carry',
        sample: true,
      },
      {
        id: 'sample-insight-3',
        text: '“Who will help?” is a question I’m allowed to ask out loud.',
        createdAt: at(3),
        entryId: 'sample-mind-map',
        sample: true,
      },
    ],
    topics: [
      {
        id: 'sample-topic-1',
        text: 'How I go quiet and then get angry when I need help',
        createdAt: at(29),
        discussed: false,
        entryId: 'sample-beneath-the-feeling',
        sample: true,
      },
      {
        id: 'sample-topic-2',
        text: 'My mother never sitting down',
        createdAt: at(44),
        discussed: true,
        entryId: 'sample-the-rulebook',
        sample: true,
      },
    ],
    intentions: [
      {
        id: 'sample-intention-1',
        text: 'Pause before I say yes',
        nextStep: 'When someone asks for something, say “let me get back to you tomorrow.”',
        createdAt: at(34),
        revisitOn: day(1),
        status: 'active',
        checkIns: [
          { at: at(26), closeness: 'hardly', note: 'Forgot until afterward.' },
          { at: at(17), closeness: 'somewhat', note: 'Managed it with email, not in person.' },
          { at: at(8), closeness: 'mostly', note: 'Did it with Dana.' },
        ],
        sample: true,
      },
      {
        id: 'sample-intention-2',
        text: 'Ask my brother for help before I’m angry',
        nextStep: 'Call him on Saturday about the boxes.',
        createdAt: at(3),
        revisitOn: day(-4),
        status: 'active',
        checkIns: [],
        entryId: 'sample-mind-map',
        sample: true,
      },
    ],
  }
}
