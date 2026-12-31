import type { Exercise } from '../types'

/**
 * All exercise text lives here so it can be reviewed and edited without touching the app.
 *
 * Status: DRAFT, awaiting clinical review.
 *
 * Titles, prompts and rationale can be changed freely. Keep each exercise `id` and step `id`
 * as they are once people have started writing, because saved entries refer to them.
 */
export const exercises: Exercise[] = [
  // ---------------------------------------------------------------- Thoughts
  {
    id: 'mind-map',
    theme: 'thoughts',
    title: 'What’s on my mind',
    summary: 'Map what is occupying you, then look for the concern underneath.',
    minutes: 10,
    depth: 'Gentle',
    why: 'Worries tend to circle when they stay in our heads. Putting them on a map lets you see them side by side, so you can look at your thoughts instead of only looking through them. Working outward from a center also lets connections appear that a list would hide.',
    steps: [
      {
        id: 'map',
        kind: 'cluster',
        title: 'Make the map',
        prompt:
          'Put a word for this moment in the center. Add whatever is taking up room in your mind, in any order. Then give each one a few offshoots: details, worries, wishes.',
        center: 'Right now',
      },
      {
        id: 'beneath',
        kind: 'text',
        title: 'Look underneath',
        prompt:
          'Which part of the map has the most energy? If that preoccupation could speak, what would it say it is really worried about, or really hoping for?',
      },
    ],
    reflection: 'Looking at the whole map, what surprises you?',
  },
  {
    id: 'self-beliefs',
    theme: 'thoughts',
    title: 'What I believe about myself',
    summary: 'List the thoughts you have about yourself, then see which stick and which float off.',
    minutes: 15,
    depth: 'Moderate',
    why: 'Thoughts about ourselves often work in the background, and some stick more easily than others, whether or not they are true. Writing them all down before judging any of them lets you see what sticks like glue and what pops like a bubble. The answer can change, so this is a good one to repeat.',
    steps: [
      {
        id: 'thoughts',
        kind: 'list',
        title: 'List the thoughts',
        prompt:
          'What thoughts do you have about yourself? Write down whatever comes. There’s no need to decide what kind of thought each one is, or whether it’s true.',
        placeholder: 'I am…',
      },
      {
        id: 'sorted',
        kind: 'sort',
        from: 'thoughts',
        title: 'Glue or bubble?',
        prompt:
          'Glue thoughts stick. Bubble thoughts float up and pop. Go by what each thought does, not by what you wish it did.',
      },
      {
        id: 'practice',
        kind: 'choose',
        from: 'sorted',
        affirmations: true,
        title: 'Bubbles you’d like to be glue',
        prompt:
          'Mark any bubble you wish would stick. Choose ones that are true enough for your brain to believe, even if they need practice. They’ll be saved as affirmations beside your daily journal.',
      },
    ],
    retiredSteps: [
      {
        id: 'hard',
        kind: 'list',
        title: 'The critical beliefs',
        prompt: 'What do you tend to believe about yourself on a difficult day?',
        placeholder: 'I am…',
      },
      {
        id: 'kind',
        kind: 'list',
        title: 'The kinder beliefs',
        prompt: 'What do you believe about yourself on a good day?',
        placeholder: 'I am…',
      },
      {
        id: 'stick',
        kind: 'text',
        title: 'What sticks, and why',
        prompt: 'What makes one belief stick while the other slides away?',
      },
      {
        id: 'fair',
        kind: 'text',
        title: 'A fairer sentence',
        prompt: 'Write one sentence about yourself that is both honest and kind.',
      },
    ],
    reflection: [
      'What kind of thoughts stick? What kind burst?',
      'Is that surprising, or what you expected?',
      'How does your body feel when you look at the list?',
      'If you’ve done this before, what has changed?',
    ],
  },
  {
    id: 'the-rulebook',
    theme: 'thoughts',
    title: 'The rulebook',
    summary: 'Uncover the “shoulds” you live by, and decide which ones you still want.',
    minutes: 15,
    depth: 'Moderate',
    why: 'Many of us follow rules we never chose. They often began as a sensible way to be loved, safe or accepted. Naming a rule, and what it once protected, gives you more freedom to keep it, soften it or set it down.',
    steps: [
      {
        id: 'shoulds',
        kind: 'list',
        title: 'List your shoulds',
        prompt:
          'Write down the rules you live by, as many or as few as come to mind, without judging them.',
        placeholder: 'I should always…',
      },
      {
        id: 'rule',
        kind: 'choose',
        from: 'shoulds',
        title: 'Choose one rule',
        prompt:
          'Pick one to explore now, perhaps the one that weighs the most. When you finish, you can come back to the others one at a time.',
      },
      {
        id: 'origin',
        kind: 'text',
        title: 'Whose voice is it?',
        prompt: 'When did you learn this rule? Whose voice do you hear it in?',
      },
      {
        id: 'protects',
        kind: 'text',
        title: 'What it’s meant to help with',
        prompt:
          'What is this rule meant to help you with? Maybe it protects you from some kind of danger. There is always something adaptive about our “shoulds”: they helped us survive childhood, even if they are less adaptive now.',
      },
      {
        id: 'cost',
        kind: 'text',
        title: 'What it costs',
        prompt:
          'What does keeping this rule cost you now? What do you fear would happen if you broke it?',
      },
      {
        id: 'rewrite',
        kind: 'text',
        title: 'Rewrite it',
        prompt:
          'Rewrite the rule as something you choose. For example, “I should never let anyone down” might become “I care about being reliable, and I’m allowed to have limits.”',
      },
    ],
    reflection: 'How does your body respond to the old rule, and to the new one?',
  },
  {
    id: 'critic-and-friend',
    theme: 'thoughts',
    title: 'The critic and the friend',
    summary: 'Let your critical side and your compassionate side talk to each other.',
    minutes: 15,
    depth: 'Moderate',
    why: 'A harsh inner voice is often trying to prevent something: failure, rejection, embarrassment. Giving it a line in a dialogue lets you hear its fear without taking its word as truth, and gives your compassionate side practice in answering.',
    steps: [
      {
        id: 'situation',
        kind: 'text',
        title: 'Set the scene',
        prompt:
          'What have you been hard on yourself about lately? Describe it in a few plain sentences.',
      },
      {
        id: 'dialogue',
        kind: 'dialogue',
        title: 'Let them talk',
        prompt:
          'Start with the critic. Let the compassionate voice reply the way you would to someone you love. If you get stuck, have it ask the critic: what are you afraid would happen if you stopped?',
        voices: ['Critic', 'Compassionate self'],
      },
      {
        id: 'close',
        kind: 'text',
        title: 'One thing to keep',
        prompt: 'Which line from the compassionate voice would you like to remember this week?',
      },
    ],
    reflection: 'What is the critic trying to protect you from?',
  },

  // ---------------------------------------------------------------- Feelings
  {
    id: 'finding-the-word',
    theme: 'feelings',
    title: 'Finding the word',
    summary: 'Move from “fine” or “bad” to something more exact.',
    minutes: 8,
    depth: 'Gentle',
    why: 'Putting a specific name to a feeling can make it easier to hold and to respond to. Noticing where it shows up in the body gives you a second way in when words are slow to come.',
    steps: [
      {
        id: 'words',
        kind: 'feelings',
        title: 'Choose your words',
        prompt:
          'Pick any that fit, even if they seem to contradict each other. Add your own if the right word isn’t here.',
      },
      {
        id: 'body',
        kind: 'body',
        title: 'Find it in your body',
        prompt:
          'Take a slow breath and scan from head to feet. Where do you notice something? Describe it simply: tight, warm, heavy, buzzing, empty. It’s fine to skip this one.',
      },
      {
        id: 'about',
        kind: 'text',
        title: 'Stay with one',
        prompt:
          'Choose the word that feels most true. What is this feeling about? What does it need from you?',
      },
    ],
    reflection: 'What changed, if anything, once you found a more exact word?',
  },
  {
    id: 'the-visitor',
    theme: 'feelings',
    title: 'The visitor',
    summary: 'Imagine a feeling as a character who has come to your door.',
    minutes: 15,
    depth: 'Moderate',
    why: 'Imagining a feeling as someone separate creates a little distance. You are not the feeling; you are the one who has opened the door. From there it is easier to be curious about it.',
    steps: [
      {
        id: 'arrival',
        kind: 'text',
        title: 'At the door',
        prompt:
          'Choose a feeling that has been around lately. It knocks. What does it look like? How old is it? What is it wearing or carrying? How does it speak?',
      },
      {
        id: 'talk',
        kind: 'dialogue',
        title: 'Invite it in',
        prompt: 'Ask why it came today, how long it has known you, and what it wants you to know.',
        voices: ['Me', 'The visitor'],
      },
      {
        id: 'leaving',
        kind: 'text',
        title: 'Before it goes',
        prompt: 'How do you part? What does it leave behind, and what would you like to say to it?',
      },
    ],
    reflection: 'How do you usually treat this visitor when it arrives?',
  },
  {
    id: 'beneath-the-feeling',
    theme: 'feelings',
    title: 'Beneath the feeling',
    summary: 'Find out whether one emotion is standing guard over another.',
    minutes: 15,
    depth: 'Deep',
    why: 'The first feeling we notice isn’t always the first one we had. Anger can cover hurt; numbness can cover fear. Some feelings protect us from others that seem less acceptable. Seeing the layers can help you respond to what you most need.',
    care: 'This one can reach tender places. Go only as far as feels manageable, and stop whenever you like.',
    steps: [
      {
        id: 'moment',
        kind: 'text',
        title: 'The moment',
        prompt: 'Describe a recent moment when your reaction felt big, sudden or confusing.',
      },
      {
        id: 'surface',
        kind: 'feelings',
        title: 'On the surface',
        prompt: 'What feeling showed first, to you or to others?',
      },
      {
        id: 'under',
        kind: 'feelings',
        title: 'Underneath',
        prompt: 'If that feeling was protecting another one, what might be underneath?',
      },
      {
        id: 'beliefs',
        kind: 'text',
        title: 'What is allowed',
        prompt:
          'Growing up, which of these feelings were acceptable, and which were not? What happened when you showed them?',
      },
      {
        id: 'impulse',
        kind: 'stems',
        title: 'Feeling, urge, choice',
        prompt: 'Finish each sentence.',
        stems: [
          'When I felt this, I wanted to…',
          'What I actually did was…',
          'What I needed was…',
          'Next time, I could try…',
        ],
      },
    ],
    reflection: 'What does the protective feeling do for you?',
  },
  {
    id: 'captured-moment',
    theme: 'feelings',
    title: 'A captured moment',
    summary: 'Slow down one good moment so you can return to it.',
    minutes: 8,
    depth: 'Gentle',
    why: 'Good moments pass quickly, and our attention is drawn to problems. Lingering on the sensory detail of something pleasant helps it register, and gives you an inner resource to come back to.',
    steps: [
      {
        id: 'senses',
        kind: 'stems',
        title: 'Gather the details',
        prompt: 'Bring to mind a moment, however small, when you felt at ease, glad or alive.',
        stems: [
          'I could see…',
          'I could hear…',
          'I could smell or taste…',
          'On my skin I felt…',
          'Inside, I felt…',
        ],
      },
      {
        id: 'scene',
        kind: 'text',
        title: 'Write the scene',
        prompt:
          'Write it in the present tense, as if it is happening now. Stay in the moment as long as you like.',
      },
      {
        id: 'part',
        kind: 'text',
        title: 'Your part in it',
        prompt: 'What did you do, choose or allow that made room for this moment?',
      },
    ],
    reflection: 'What does this moment tell you about what matters to you?',
  },

  // ---------------------------------------------------------------- Relationships
  {
    id: 'unsent-letter',
    theme: 'relationships',
    title: 'The unsent letter',
    summary: 'Say what you haven’t said, with no need to send it.',
    minutes: 20,
    depth: 'Deep',
    why: 'Knowing that a letter won’t be sent takes away the need to be fair, careful or persuasive. That can make room for what is unfinished: anger, love, regret, thanks.',
    care: 'If the letter is to someone who harmed you, or someone you have lost, consider writing it at a time when you have support nearby.',
    steps: [
      {
        id: 'letter',
        kind: 'text',
        title: 'Write the letter',
        prompt:
          'Begin with “Dear…”. The person can be living or not, close or distant, or an earlier version of you. Say the thing you usually leave out.',
      },
      {
        id: 'stems',
        kind: 'stems',
        title: 'What’s left',
        prompt: 'If there is more, these may help.',
        stems: [
          'What I wish you knew is…',
          'What I still carry is…',
          'What I want to thank you for is…',
        ],
      },
      {
        id: 'reply',
        kind: 'text',
        title: 'The reply you needed',
        prompt:
          'If it feels right, write the reply you would have needed to receive. It doesn’t have to be the reply they would give.',
      },
    ],
    reflection: 'What were you most surprised to find yourself writing?',
  },
  {
    id: 'relationship-stones',
    theme: 'relationships',
    title: 'The story of us',
    summary: 'Trace one relationship through its turning points.',
    minutes: 20,
    depth: 'Moderate',
    why: 'We often judge a relationship by how it feels today. Laying out its turning points shows movement: closeness and distance, rupture and repair, and the part each person has played.',
    steps: [
      {
        id: 'points',
        kind: 'timeline',
        title: 'Turning points',
        prompt:
          'Choose one relationship. Note six to ten moments when something shifted between you.',
        whenLabel: 'When',
        whatLabel: 'What shifted',
      },
      {
        id: 'pattern',
        kind: 'text',
        title: 'The dance',
        prompt:
          'When things get difficult between you, what do you tend to do? What do they do in response? What happens next?',
      },
      {
        id: 'next',
        kind: 'text',
        title: 'The next stone',
        prompt:
          'If you could place the next stone, what would it be? Which part of that is yours to do?',
      },
    ],
    reflection: 'Does this pattern remind you of any other relationship, past or present?',
  },
  {
    id: 'the-other-side',
    theme: 'relationships',
    title: 'From the other chair',
    summary: 'Write a character sketch, then tell one scene from their side.',
    minutes: 15,
    depth: 'Moderate',
    why: 'Imagining another person’s inner life loosens the certainty that we know why they did what they did. Taking their perspective does not mean agreeing with them or excusing harm.',
    care: 'Skip this one for relationships where you were or are unsafe. Your own perspective comes first there.',
    steps: [
      {
        id: 'sketch',
        kind: 'text',
        title: 'Character sketch',
        prompt:
          'Describe this person as a novelist might: gestures, habits, what they avoid, what lights them up, what they may be afraid of.',
      },
      {
        id: 'mine',
        kind: 'text',
        title: 'The scene, from your side',
        prompt: 'Pick one moment of tension. Tell it briefly as you lived it.',
      },
      {
        id: 'theirs',
        kind: 'text',
        title: 'The scene, from theirs',
        prompt: 'Now tell the same moment in their voice, using “I”.',
      },
    ],
    reflection: 'What do you know, and what are you guessing?',
  },
  {
    id: 'who-i-become',
    theme: 'relationships',
    title: 'Who I become with you',
    summary: 'Notice how different people bring out different sides of you.',
    minutes: 12,
    depth: 'Gentle',
    why: 'We are not the same person in every room. Seeing which relationships bring out ease, caution, humor or smallness can show you what you respond to, and which sides of you want more space.',
    steps: [
      {
        id: 'people',
        kind: 'timeline',
        title: 'People and selves',
        prompt:
          'List a few people from different parts of your life. Beside each, describe the you that shows up.',
        whenLabel: 'With…',
        whatLabel: 'I become…',
      },
      {
        id: 'drawn',
        kind: 'text',
        title: 'What draws you',
        prompt:
          'What kinds of people are you drawn to? What do they offer that feels familiar, or that was missing?',
      },
      {
        id: 'more',
        kind: 'text',
        title: 'The you that wants room',
        prompt: 'Which version of you would you like to see more of? Who helps that happen?',
      },
    ],
    reflection: 'Which version of you takes the most effort?',
  },

  // ---------------------------------------------------------------- Decisions
  {
    id: 'push-and-pull',
    theme: 'decisions',
    title: 'Push and pull',
    summary: 'Map the desires, fears and loyalties around a choice.',
    minutes: 12,
    depth: 'Moderate',
    why: 'Being torn usually means that different parts of you want different, legitimate things. A map gives each of them a place, so the quieter motives can be heard alongside the loud ones.',
    steps: [
      {
        id: 'map',
        kind: 'cluster',
        title: 'Map the choice',
        prompt:
          'Put the decision in the center. Add branches such as what I want, what I fear, who I might disappoint, what I would lose. Fill in each one honestly.',
        center: 'The decision',
      },
      {
        id: 'sides',
        kind: 'dialogue',
        title: 'Let both sides speak',
        prompt: 'Let the part that wants to go and the part that wants to stay talk it over.',
        voices: ['The part that leans toward', 'The part that holds back'],
      },
      {
        id: 'both',
        kind: 'text',
        title: 'What both sides care about',
        prompt: 'What is each part trying to take care of? Is there anything they agree on?',
      },
    ],
    reflection: 'Which part of you usually wins, and which rarely gets heard?',
  },
  {
    id: 'future-entries',
    theme: 'decisions',
    title: 'A page from the future',
    summary: 'Write tomorrow’s journal from two different lives.',
    minutes: 20,
    depth: 'Moderate',
    why: 'A list of pros and cons speaks to reasoning. Imagining an ordinary day after each choice brings in your feelings and body as well. This isn’t a prediction. It’s a way to hear how you respond to each path.',
    steps: [
      {
        id: 'choice',
        kind: 'text',
        title: 'Name the choice',
        prompt: 'What are you deciding, and what are the two paths you are considering most?',
      },
      {
        id: 'first',
        kind: 'text',
        title: 'One year on, first path',
        prompt:
          'It is an ordinary day a year from now and you took the first path. Write that day’s journal entry: waking up, what fills the day, what you miss.',
      },
      {
        id: 'second',
        kind: 'text',
        title: 'One year on, second path',
        prompt:
          'Now write the same day on the second path, with the same honesty about what is good and what is hard.',
      },
      {
        id: 'body',
        kind: 'body',
        title: 'Check with your body',
        prompt: 'Reread each page slowly. What did you notice in your body, and with which one?',
      },
    ],
    reflection: 'Which page was easier to write, and what might that mean?',
  },
  {
    id: 'values-compass',
    theme: 'decisions',
    title: 'What this choice serves',
    summary: 'Hold a decision up against what matters most to you.',
    minutes: 12,
    depth: 'Gentle',
    why: 'Values are directions rather than goals: honesty, closeness, creativity, rest. Connecting a choice to them can steady you when no option is free of discomfort.',
    steps: [
      {
        id: 'values',
        kind: 'list',
        title: 'What matters',
        prompt:
          'List what you most want your life to stand for in this season. Then keep your top three in mind.',
        placeholder: 'For example: being present with my children',
      },
      {
        id: 'fit',
        kind: 'text',
        title: 'Hold it up',
        prompt:
          'For each option you are weighing, which of these values does it serve? Which does it ask you to set aside?',
      },
      {
        id: 'discomfort',
        kind: 'text',
        title: 'Worth it',
        prompt:
          'Which discomfort would you be willing to have, because of what it is in service of?',
      },
    ],
    reflection: 'Are any of these values ones you feel you should have, rather than ones you do?',
  },
  {
    id: 'crossroads-past',
    theme: 'decisions',
    title: 'Crossroads I’ve known',
    summary: 'Look back at how you have chosen before.',
    minutes: 15,
    depth: 'Moderate',
    why: 'Most of us have a style of deciding: quickly, by waiting, by asking everyone, by pleasing someone. Seeing yours across several choices gives you more say in the next one.',
    steps: [
      {
        id: 'crossroads',
        kind: 'timeline',
        title: 'Three or four crossroads',
        prompt: 'List some past decisions, large or small, and how you came to each.',
        whenLabel: 'The choice',
        whatLabel: 'How I decided',
      },
      {
        id: 'drivers',
        kind: 'text',
        title: 'What was driving',
        prompt:
          'What was the strongest motive each time? What did you know that you ignored, and what did you trust that served you?',
      },
      {
        id: 'advice',
        kind: 'text',
        title: 'What you have learned',
        prompt:
          'What does the person who made those choices have to teach the one facing the next?',
      },
    ],
    reflection: 'What strength shows up in the way you have handled choices?',
  },

  // ---------------------------------------------------------------- Past
  {
    id: 'life-stones',
    theme: 'past',
    title: 'Stepping stones',
    summary: 'Mark the moments that carried you from there to here.',
    minutes: 20,
    depth: 'Moderate',
    why: 'Choosing a handful of significant moments, instead of telling everything, shows how you make sense of your life. The list will differ each time you make it, and the differences are informative.',
    care: 'You decide what goes on the list. You can leave out anything you don’t want to visit today.',
    steps: [
      {
        id: 'stones',
        kind: 'timeline',
        title: 'Place the stones',
        prompt:
          'Choose a thread, such as home, work, courage or belonging. Place eight or so stones, from the earliest to today. A phrase for each is enough.',
        whenLabel: 'Age or year',
        whatLabel: 'The moment',
      },
      {
        id: 'one',
        kind: 'text',
        title: 'Stand on one',
        prompt: 'Pick the stone that calls to you. “It was a time when…” Continue from there.',
      },
      {
        id: 'now',
        kind: 'text',
        title: 'From there to here',
        prompt: 'How does that time still show up in how you think, feel or act today?',
      },
    ],
    reflection: 'If this path had a title, what would it be?',
  },
  {
    id: 'memory-through-the-senses',
    theme: 'past',
    title: 'A memory through the senses',
    summary: 'Enter one memory through what you saw, heard and felt.',
    minutes: 15,
    depth: 'Deep',
    why: 'Memory is stored in smells, light and texture as much as in story. Small details can bring back a moment’s feeling, and looking at it again as the person you are now can add something the younger you didn’t have.',
    care: 'Choose a memory you feel able to be with today. The hardest memories are best explored together with your therapist.',
    steps: [
      {
        id: 'senses',
        kind: 'stems',
        title: 'Step inside',
        prompt: 'Picture where you are. Stay with details before meaning.',
        stems: [
          'I am standing in…',
          'The light is…',
          'I can hear…',
          'It smells of…',
          'My hands are…',
          'What nobody says is…',
        ],
      },
      {
        id: 'story',
        kind: 'text',
        title: 'Let it unfold',
        prompt: 'Write what happens, in the present tense.',
      },
      {
        id: 'witness',
        kind: 'text',
        title: 'Walk in as you are now',
        prompt:
          'Imagine entering the scene at your present age. What do you see that you couldn’t see then? What would you say or do?',
      },
    ],
    reflection: 'What did you understand differently this time?',
  },
  {
    id: 'what-i-carry',
    theme: 'past',
    title: 'What I carry',
    summary: 'Unpack the bag: the burdens and the gifts.',
    minutes: 15,
    depth: 'Moderate',
    why: 'The past leaves us with weight and with resources, often from the same people. Seeing both keeps the story whole, and lets you choose what to go on carrying.',
    steps: [
      {
        id: 'heavy',
        kind: 'list',
        title: 'What is heavy',
        prompt: 'What have you been carrying that weighs on you? Whose was it first?',
        placeholder: 'For example: the feeling that I have to hold it together',
      },
      {
        id: 'gifts',
        kind: 'list',
        title: 'What sustains you',
        prompt:
          'What have you been given, or found, that still helps? Think of people, sayings, skills, places, stubbornness.',
        placeholder: 'For example: my grandmother’s sense of humor',
      },
      {
        id: 'repack',
        kind: 'text',
        title: 'Repack the bag',
        prompt:
          'What would you like to set down, even for a while? What do you want within easy reach?',
      },
    ],
    reflection: 'Did any item belong on both lists?',
  },
  {
    id: 'i-come-from',
    theme: 'past',
    title: 'Where I come from',
    summary: 'A short structured poem, then ten minutes of free writing.',
    minutes: 18,
    depth: 'Gentle',
    why: 'A simple form takes away the pressure to be poetic, and images can say what explanation can’t. Free writing afterward, without stopping to edit, helps you get past what you already planned to say.',
    steps: [
      {
        id: 'poem',
        kind: 'stems',
        title: 'Build the poem',
        prompt:
          'Complete each line with something concrete: an object, a phrase, a food, a street.',
        stems: [
          'I come from…',
          'from the smell of…',
          'from people who always said…',
          'and never said…',
          'I come from…',
          'and I am still…',
        ],
      },
      {
        id: 'free',
        kind: 'text',
        minutes: 10,
        title: 'Keep the pen moving',
        prompt:
          'Take one line from the poem and write without stopping. Don’t correct anything. If you run dry, write “what I really want to say is…”',
      },
    ],
    reflection: 'Which line holds the most feeling?',
  },

  // ---------------------------------------------------------------- Integration
  {
    id: 'after-a-session',
    theme: 'integration',
    title: 'After a session',
    summary: 'Catch what stayed with you before it fades.',
    minutes: 8,
    depth: 'Gentle',
    why: 'Much of therapy happens between sessions. A few lines written soon afterward help you hold on to what mattered, and give you a starting point for next time.',
    steps: [
      {
        id: 'stayed',
        kind: 'text',
        title: 'What stayed',
        prompt: 'What moment, phrase or image from the session is still with you?',
      },
      {
        id: 'stirred',
        kind: 'feelings',
        title: 'What it stirred',
        prompt: 'What are you feeling as you think back on it?',
      },
      {
        id: 'unsaid',
        kind: 'stems',
        title: 'Loose threads',
        prompt: 'Finish any that fit.',
        stems: [
          'Something I didn’t say was…',
          'Something I’m unsure about is…',
          'Something I want to come back to is…',
        ],
      },
    ],
    reflection: 'Where might this show up in your life in the coming week?',
  },
  {
    id: 'insight-to-step',
    theme: 'integration',
    title: 'From insight to one small step',
    summary: 'Turn something you’ve understood into something you can try.',
    minutes: 10,
    depth: 'Gentle',
    why: 'Understanding a pattern doesn’t change it by itself. Deciding ahead of time exactly when and where you’ll try something new makes it more likely that you’ll remember to in the moment.',
    steps: [
      {
        id: 'insight',
        kind: 'text',
        title: 'The insight',
        prompt:
          'What have you come to understand recently? Say it in your own words, in one or two sentences.',
      },
      {
        id: 'moment',
        kind: 'text',
        title: 'Where it lives',
        prompt:
          'In what ordinary situation does this pattern usually appear? What is the first sign that it has started?',
      },
      {
        id: 'plan',
        kind: 'stems',
        title: 'The small step',
        prompt: 'Keep it small enough to do on a tired day.',
        stems: ['When I notice…', 'I will try…', 'If it doesn’t go to plan, I will tell myself…'],
      },
    ],
    reflection: 'What might get in the way, and what in you could help?',
  },
  {
    id: 'letter-to-then',
    theme: 'integration',
    title: 'Then and now',
    summary: 'Look back on an earlier season and recognize what has changed.',
    minutes: 15,
    depth: 'Moderate',
    why: 'Change is hard to see from the inside, because we get used to it. Comparing yourself with an earlier you, not with an ideal, makes growth visible.',
    steps: [
      {
        id: 'then',
        kind: 'text',
        title: 'Who you were',
        prompt:
          'Choose a time in the past year, or reread an old entry. What was that you struggling with, and hoping for?',
      },
      {
        id: 'changes',
        kind: 'stems',
        title: 'What has moved',
        prompt: 'Small changes count.',
        stems: ['I used to…', 'Now I sometimes…', 'I still…', 'I no longer need to…'],
      },
      {
        id: 'letter',
        kind: 'text',
        title: 'A note back',
        prompt: 'Write a few lines to that earlier you. What would you thank them for?',
      },
    ],
    reflection: 'What helped the change happen?',
  },
]

export const exerciseById = new Map(exercises.map((e) => [e.id, e]))
