import { CEFR_LEVELS, DECK_THEMES, STORY_GENRES } from '../config/theme'
import type {
  CardCategory,
  CardUsageCheck,
  CategoryEvaluation,
  CefrLevel,
  EvaluationCategoryId,
  GameModeId,
  GrammarIssue,
  SelectedCard,
  StoryEvaluation,
  StoryGenreId,
} from '../types'

// ---------------------------------------------------------------------------
// Public Analysis Types
// ---------------------------------------------------------------------------

export interface GrammarAndSenseAnalysis {
  issues: GrammarIssue[]
  senseScore: number
  grammarScore: number
  senseSummary: string
  hasLazyDeathEnding: boolean
  connectorCount: number
  hasDialogue: boolean
}

export interface EvaluateStoryParams {
  storyText: string
  title: string
  selectedCards: SelectedCard[]
  modeId: GameModeId
  level: CefrLevel
  genres?: StoryGenreId[]
}

export interface GenerateSparksParams {
  storyText: string
  selectedCards: SelectedCard[]
  modeId: GameModeId
  level: CefrLevel
  genres?: StoryGenreId[]
}

// ---------------------------------------------------------------------------
// Canonical Category Metadata
// ---------------------------------------------------------------------------

interface CategoryMeta {
  id: EvaluationCategoryId
  label: string
  medalName: string
  medalEmoji: string
}

const CATEGORY_META: Record<EvaluationCategoryId, CategoryMeta> = {
  card_mastery: {
    id: 'card_mastery',
    label: 'Card Mastery',
    medalName: 'Deck Master',
    medalEmoji: '🃏',
  },
  story_sense: {
    id: 'story_sense',
    label: 'Story Sense & Flow',
    medalName: 'Plot Architect',
    medalEmoji: '🧭',
  },
  grammar_accuracy: {
    id: 'grammar_accuracy',
    label: 'Grammar & Accuracy',
    medalName: 'Grammar Guardian',
    medalEmoji: '🛡️',
  },
  vocabulary_spark: {
    id: 'vocabulary_spark',
    label: 'Vocabulary Spark',
    medalName: 'Word Alchemist',
    medalEmoji: '✨',
  },
  imagination_twists: {
    id: 'imagination_twists',
    label: 'Imagination & Twists',
    medalName: 'Twist Weaver',
    medalEmoji: '⚡',
  },
  show_dont_tell: {
    id: 'show_dont_tell',
    label: "Show, Don't Tell",
    medalName: 'Scene Painter',
    medalEmoji: '🎨',
  },
  voice_style: {
    id: 'voice_style',
    label: 'Voice & Style',
    medalName: 'Master Storyteller',
    medalEmoji: '✍️',
  },
}

// ---------------------------------------------------------------------------
// Lexical Resources & Stemming Helpers
// ---------------------------------------------------------------------------

const WORD_REGEX = /[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu

const STOPWORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'in', 'is', 'it', 'its', "it's", 'on', 'at',
  'by', 'for', 'with', 'from', 'as', 'or', 'and', 'but', 'be', 'are', 'was',
  'were', 'been', 'being', 'has', 'have', 'had', 'do', 'does', 'did', 'this',
  'that', 'these', 'those', 'into', 'out', 'up', 'down', 'about', 'over',
  'under', 'very', 'just', 'not', 'no', 'so', 'if', 'then', 'than', 'too',
  'someone', 'something', "someone's", 'somebody', 'anyone', 'anything',
  'everyone', 'everything', 'there', 'here', 'my', 'your', 'his', 'her',
  'our', 'their', 'me', 'him', 'us', 'them', 'i', 'you', 'he', 'she', 'we',
  'they', 'all', 'some', 'any', 'one', 'every', 'can', 'could', 'will',
  'would', 'should', 'must', 'may', 'might', 'get', 'got', 'go', 'goes',
])

/** Generic adjectives/nouns that shouldn't alone satisfy a multi-word character/object card. */
const GENERIC_CARD_MODIFIERS = new Set([
  'blue', 'red', 'green', 'yellow', 'black', 'white', 'purple', 'pink', 'orange',
  'big', 'small', 'tiny', 'giant', 'huge', 'little', 'old', 'new', 'strange',
  'magic', 'magical', 'dark', 'bright', 'mystery', 'surprise', 'secret', 'day',
  'night', 'time', 'world', 'life', 'place', 'thing', 'story', 'beginning',
  'routine', 'habit', 'nature', 'color', 'colour', 'people', 'person', 'man',
  'woman', 'boy', 'girl',
])

/** Irregular inflections mapped to canonical base stem for card matching. */
const IRREGULAR_STEMS: Record<string, string> = {
  // Irregular plurals
  children: 'child',
  mice: 'mouse',
  teeth: 'tooth',
  feet: 'foot',
  men: 'man',
  women: 'woman',
  geese: 'goose',
  wolves: 'wolf',
  knives: 'knife',
  leaves: 'leaf',
  lives: 'life',
  thieves: 'thief',
  elves: 'elf',
  halves: 'half',
  scarves: 'scarf',
  shelves: 'shelf',
  // Irregular verbs
  went: 'go', gone: 'go', going: 'go',
  saw: 'see', seen: 'see', seeing: 'see',
  ate: 'eat', eaten: 'eat', eating: 'eat',
  came: 'come', coming: 'come',
  made: 'make', making: 'make',
  took: 'take', taken: 'take', taking: 'take',
  gave: 'give', given: 'give', giving: 'give',
  found: 'find', finding: 'find',
  knew: 'know', known: 'know', knowing: 'know',
  said: 'say', saying: 'say',
  ran: 'run', running: 'run',
  flew: 'fly', flown: 'fly', flying: 'fly',
  fell: 'fall', fallen: 'fall', falling: 'fall',
  broke: 'break', broken: 'break', breaking: 'break',
  stole: 'steal', stolen: 'steal', stealing: 'steal',
  spoke: 'speak', spoken: 'speak', speaking: 'speak',
  wrote: 'write', written: 'write', writing: 'write',
  bought: 'buy', buying: 'buy',
  brought: 'bring', bringing: 'bring',
  caught: 'catch', catching: 'catch',
  felt: 'feel', feeling: 'feel',
  fought: 'fight', fighting: 'fight',
  heard: 'hear', hearing: 'hear',
  kept: 'keep', keeping: 'keep',
  left: 'leave', leaving: 'leave',
  lost: 'lose', losing: 'lose',
  met: 'meet', meeting: 'meet',
  paid: 'pay', paying: 'pay',
  sent: 'send', sending: 'send',
  sang: 'sing', sung: 'sing', singing: 'sing',
  sat: 'sit', sitting: 'sit',
  slept: 'sleep', sleeping: 'sleep',
  stood: 'stand', standing: 'stand',
  taught: 'teach', teaching: 'teach',
  told: 'tell', telling: 'tell',
  thought: 'think', thinking: 'think',
  threw: 'throw', thrown: 'throw', throwing: 'throw',
  wore: 'wear', worn: 'wear', wearing: 'wear',
  won: 'win', winning: 'win',
  drank: 'drink', drunk: 'drink', drinking: 'drink',
  drove: 'drive', driven: 'drive', driving: 'drive',
  drew: 'draw', drawn: 'draw', drawing: 'draw',
  chose: 'choose', chosen: 'choose', choosing: 'choose',
  began: 'begin', begun: 'begin', beginning: 'begin',
  forgot: 'forget', forgotten: 'forget', forgetting: 'forget',
  grew: 'grow', grown: 'grow', growing: 'grow',
  hid: 'hide', hidden: 'hide', hiding: 'hide',
  shook: 'shake', shaken: 'shake', shaking: 'shake',
  woke: 'wake', woken: 'wake', waking: 'wake',
  swam: 'swim', swum: 'swim', swimming: 'swim',
  froze: 'freeze', frozen: 'freeze', freezing: 'freeze',
  shone: 'shine', shining: 'shine',
  bit: 'bite', bitten: 'bite', biting: 'bite',
  blew: 'blow', blown: 'blow', blowing: 'blow',
  sank: 'sink', sunk: 'sink', sinking: 'sink',
  burnt: 'burn', burned: 'burn',
  dreamt: 'dream', dreamed: 'dream',
  leapt: 'leap', leaped: 'leap',
}

/** Past tense verbs mapped to base forms for `didn't + past` detection. */
const PAST_TO_BASE_VERBS: Record<string, string> = {
  went: 'go',
  saw: 'see',
  ate: 'eat',
  came: 'come',
  had: 'have',
  was: 'be',
  were: 'be',
  made: 'make',
  took: 'take',
  gave: 'give',
  found: 'find',
  knew: 'know',
  said: 'say',
  ran: 'run',
  flew: 'fly',
  fell: 'fall',
  broke: 'break',
  stole: 'steal',
  spoke: 'speak',
  wrote: 'write',
  bought: 'buy',
  brought: 'bring',
  caught: 'catch',
  felt: 'feel',
  fought: 'fight',
  got: 'get',
  heard: 'hear',
  kept: 'keep',
  left: 'leave',
  lost: 'lose',
  met: 'meet',
  paid: 'pay',
  sent: 'send',
  sang: 'sing',
  sat: 'sit',
  slept: 'sleep',
  stood: 'stand',
  taught: 'teach',
  told: 'tell',
  thought: 'think',
  threw: 'throw',
  wore: 'wear',
  won: 'win',
  drank: 'drink',
  drove: 'drive',
  drew: 'draw',
  chose: 'choose',
  began: 'begin',
  forgot: 'forget',
  grew: 'grow',
  hid: 'hide',
  shook: 'shake',
  woke: 'wake',
  swam: 'swim',
  // Common regular past forms ESL learners pair with "didn't"
  played: 'play',
  walked: 'walk',
  looked: 'look',
  wanted: 'want',
  liked: 'like',
  loved: 'love',
  watched: 'watch',
  called: 'call',
  asked: 'ask',
  worked: 'work',
  tried: 'try',
  cried: 'cry',
  stopped: 'stop',
  opened: 'open',
  closed: 'close',
  started: 'start',
  finished: 'finish',
  helped: 'help',
  talked: 'talk',
  listened: 'listen',
  jumped: 'jump',
  smiled: 'smile',
  laughed: 'laugh',
  remembered: 'remember',
  happened: 'happen',
  arrived: 'arrive',
  decided: 'decide',
}

const SILENT_H_WORDS = new Set([
  'hour', 'hours', 'hourly', 'honest', 'honestly', 'honesty',
  'honor', 'honour', 'honorable', 'honourable', 'honorary',
  'heir', 'heiress', 'heirloom',
])

const CONSONANT_SOUND_VOWEL_WORDS = new Set([
  'university', 'universities', 'unicorn', 'unicorns', 'unique', 'uniquely',
  'uniform', 'uniforms', 'union', 'unions', 'unit', 'units', 'united',
  'universal', 'universe', 'use', 'used', 'useful', 'useless', 'user', 'users',
  'usual', 'usually', 'utensil', 'utensils', 'utopia', 'ukulele', 'uranium',
  'european', 'europeans', 'euro', 'euros', 'eulogy', 'euphemism', 'eucalyptus',
  'one', 'once', 'one-way', 'one-eyed', 'one-time',
])

const CONTRACTION_FIXES: Record<string, string> = {
  dont: "don't",
  cant: "can't",
  didnt: "didn't",
  wasnt: "wasn't",
  werent: "weren't",
  wont: "won't",
  isnt: "isn't",
  arent: "aren't",
  shouldnt: "shouldn't",
  couldnt: "couldn't",
  wouldnt: "wouldn't",
  doesnt: "doesn't",
  hasnt: "hasn't",
  havent: "haven't",
  hadnt: "hadn't",
  thats: "that's",
  theres: "there's",
  youre: "you're",
  theyre: "they're",
  weve: "we've",
  ive: "I've",
}

const PLURAL_AFTER_THERE_IS = new Set([
  'many', 'several', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
  'nine', 'ten', 'hundreds', 'thousands', 'people', 'children', 'men', 'women',
  'dogs', 'cats', 'friends', 'monsters', 'trees', 'stars', 'birds', 'books',
  'houses', 'cars', 'boys', 'girls', 'kids', 'things', 'problems', 'animals',
  'dragons', 'robots', 'cards', 'clues', 'ghosts', 'pirates', 'flowers',
  'lights', 'shadows', 'voices', 'doors', 'windows', 'steps', 'clouds',
  'waves', 'creatures', 'secrets', 'treasures', 'aliens', 'planets', 'stars',
  'apples', 'cakes', 'shoes', 'hats', 'keys', 'coins', 'gems', 'snakes',
])

const DISCOURSE_CONNECTORS_MULTI = [
  'and then', 'in the end', 'at last', 'at first', 'as soon as',
  'even though', 'all of a sudden', 'after that', 'before long',
  'on the other hand', 'as a result', 'for example', 'in fact',
]

const DISCOURSE_CONNECTORS_SINGLE = [
  'then', 'next', 'because', 'so', 'but', 'suddenly', 'after', 'before',
  'when', 'while', 'however', 'although', 'meanwhile', 'eventually',
  'finally', 'consequently', 'nevertheless', 'despite', 'therefore',
  'furthermore', 'moreover', 'instead', 'otherwise', 'until', 'unless',
  'afterwards', 'later', 'soon', 'first', 'since', 'yet',
]

const VIVID_VOCABULARY = new Set([
  'whispered', 'shouted', 'exclaimed', 'murmured', 'gasped', 'trembled',
  'shivered', 'sparkled', 'shimmered', 'glowed', 'glowing', 'gleaming',
  'vanished', 'disappeared', 'transformed', 'discovered', 'realized',
  'mysterious', 'curious', 'enormous', 'gigantic', 'tiny', 'ancient',
  'brilliant', 'bizarre', 'extraordinary', 'unforgettable', 'impossible',
  'fierce', 'gentle', 'silent', 'silently', 'hidden', 'secret', 'secretly',
  'courage', 'brave', 'bravely', 'shadow', 'shadows', 'echoed', 'leaped',
  'stumbled', 'rushed', 'sprinted', 'tiptoed', 'slammed', 'creaked',
  'roared', 'thundered', 'rattled', 'tangled', 'twisted', 'floating',
  'hovering', 'enchanted', 'bewildered', 'astonished', 'terrified',
  'delighted', 'thrilled', 'exhausted', 'furious', 'relieved', 'grateful',
  'peculiar', 'dazzling', 'flickered', 'tumbled', 'scrambled', 'clutched',
  'peered', 'gazed', 'stared', 'grinned', 'frowned', 'blushed', 'froze',
  'suddenly', 'unexpectedly', 'carefully', 'nervously', 'eagerly', 'proudly',
  'quietly', 'wildly', 'brightly', 'softly', 'slowly', 'quickly', 'magically',
])

const SENSORY_AND_SHOW_WORDS = new Set([
  // Sight
  'glowed', 'glowing', 'shimmered', 'sparkled', 'bright', 'dark', 'shadow',
  'shadows', 'flickered', 'flashed', 'golden', 'silver', 'crimson', 'gleamed',
  'mist', 'fog', 'smoke', 'dust', 'spotted', 'peered', 'stared', 'gazed',
  'glanced', 'blurred', 'blinding', 'colorful', 'colourful', 'shiny',
  // Sound
  'whispered', 'echoed', 'roared', 'creaked', 'thunder', 'silence', 'silent',
  'boom', 'bang', 'crash', 'crunch', 'hissed', 'barked', 'chirped', 'buzzed',
  'hummed', 'rattled', 'jingled', 'ticked', 'screamed', 'giggled', 'sighed',
  'snored', 'footsteps', 'melody', 'music', 'loud', 'quiet', 'quietly',
  // Touch / physical feeling
  'cold', 'freezing', 'icy', 'warm', 'burning', 'hot', 'wet', 'soaked',
  'trembled', 'shivered', 'shaking', 'shook', 'sweat', 'heartbeat', 'heart',
  'pounding', 'racing', 'rough', 'soft', 'smooth', 'sticky', 'sharp', 'heavy',
  'dizzy', 'tingled', 'breeze', 'wind',
  // Smell / taste
  'smelled', 'smell', 'scent', 'aroma', 'stink', 'sweet', 'bitter', 'salty',
  'spicy', 'delicious', 'tasted', 'smoke', 'perfume', 'fresh',
  // Show-emotion body language & actions
  'tears', 'cried', 'smiled', 'grinned', 'beamed', 'frowned', 'gasped',
  'blushed', 'clenched', 'hugged', 'laughed', 'cheered', 'tiptoed', 'slammed',
  'jumped', 'froze', 'hid', 'backed', 'ran', 'dropped', 'widened', 'jaw',
  'hands', 'eyes', 'knees', 'breath', 'breathed', 'stomach', 'goosebumps',
])

const TWIST_AND_IMAGINATION_SIGNALS = [
  'suddenly', 'unexpectedly', 'surprisingly', 'instead', 'actually',
  'turned into', 'transformed', 'disappeared', 'vanished', 'revealed',
  'secret', 'portal', 'magic', 'magical', 'impossible', 'unbelievable',
  'could not believe', "couldn't believe", 'mystery', 'discovered',
  'realized', 'strange', 'weird', 'bizarre', 'alive', 'talking', 'flying',
  'invisible', 'switched', 'swapped', 'trap', 'clue', 'treasure', 'monster',
  'dragon', 'alien', 'robot', 'ghost', 'spell', 'potion', 'time machine',
  'dimension', 'dream', 'illusion', 'disguise', 'trick', 'surprise',
]

const ENDING_SIGNALS = [
  'finally', 'at last', 'in the end', 'eventually', 'since then',
  'from that day', 'never forgot', 'from now on', 'happily', 'safe',
  'smiled', 'laughed', 'home', 'learned', 'solved', 'saved', 'the end',
  'ever after', 'together', 'promised', 'peace', 'celebrated', 'proud',
  'woke up', 'returned', 'thanked', 'reunited', 'friendship', 'ready for',
]

const GENRE_KEYWORDS: Record<StoryGenreId, string[]> = {
  scary: ['ghost', 'monster', 'shadow', 'dark', 'spooky', 'creaked', 'screamed', 'shivered', 'haunted', 'nightmare', 'eerie', 'blood', 'chill'],
  funny: ['laughed', 'silly', 'hilarious', 'giggled', 'clumsy', 'slipped', 'banana', 'ridiculous', 'joke', 'funny', 'goofy', 'oops', 'burped'],
  adventure: ['journey', 'map', 'treasure', 'island', 'pirate', 'climb', 'quest', 'bridge', 'cave', 'compass', 'explore', 'discovered', 'danger'],
  sci_fi: ['spaceship', 'robot', 'planet', 'alien', 'laser', 'galaxy', 'stars', 'portal', 'future', 'machine', 'gravity', 'orbit', 'rocket'],
  fantasy: ['magic', 'dragon', 'wizard', 'castle', 'spell', 'kingdom', 'enchanted', 'wand', 'elf', 'sword', 'potion', 'fairy', 'curse'],
  mystery: ['clue', 'secret', 'detective', 'footprint', 'missing', 'suspect', 'locked', 'note', 'hidden', 'solved', 'investigate', 'whisper'],
  friendship: ['friend', 'together', 'helped', 'promise', 'family', 'shared', 'hugged', 'kind', 'team', 'trust', 'care', 'brother', 'sister'],
  animals: ['dog', 'cat', 'fox', 'elephant', 'bird', 'lion', 'wolf', 'bear', 'paw', 'tail', 'fur', 'wings', 'barked', 'roared', 'jungle', 'pet'],
  everyday: ['school', 'class', 'teacher', 'bus', 'kitchen', 'bedroom', 'breakfast', 'homework', 'park', 'party', 'neighbor', 'street', 'morning'],
}

const COMMON_ENGLISH_VERBS = new Set([
  'is', 'are', 'was', 'were', 'am', 'be', 'been', 'have', 'has', 'had',
  'do', 'does', 'did', 'go', 'went', 'goes', 'see', 'saw', 'look', 'looked',
  'walk', 'walked', 'run', 'ran', 'say', 'said', 'tell', 'told', 'ask', 'asked',
  'find', 'found', 'take', 'took', 'give', 'gave', 'make', 'made', 'come', 'came',
  'know', 'knew', 'think', 'thought', 'feel', 'felt', 'want', 'wanted', 'like', 'liked',
  'love', 'loved', 'try', 'tried', 'start', 'started', 'stop', 'stopped', 'open', 'opened',
  'close', 'closed', 'turn', 'turned', 'jump', 'jumped', 'play', 'played', 'live', 'lived',
  'hear', 'heard', 'eat', 'ate', 'drink', 'drank', 'sleep', 'slept', 'wake', 'woke',
  'fly', 'flew', 'swim', 'swam', 'fall', 'fell', 'hide', 'hid', 'laugh', 'laughed',
  'cry', 'cried', 'smile', 'smiled', 'help', 'helped', 'save', 'saved', 'need', 'needed',
  'use', 'used', 'keep', 'kept', 'leave', 'left', 'put', 'bring', 'brought', 'hold', 'held',
  'stand', 'stood', 'sit', 'sat', 'speak', 'spoke', 'whisper', 'whispered', 'shout', 'shouted',
  'follow', 'followed', 'meet', 'met', 'read', 'write', 'wrote', 'draw', 'drew', 'grow', 'grew',
  'break', 'broke', 'steal', 'stole', 'lose', 'lost', 'win', 'won', 'buy', 'bought',
  'can', 'could', 'will', 'would', 'should', 'must', 'might', 'may', 'decided', 'realized',
  'discovered', 'appeared', 'disappeared', 'vanished', 'transformed', 'remembered', 'forgot',
  'happened', 'began', 'finished', 'arrived', 'returned', 'noticed', 'watched', 'listened',
])

const ABBREVIATIONS_REGEX = /\b(?:Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|vs|etc)\.\s*$/i

// Rotation counter so repeated "Need a Spark?" clicks never return identical strings.
let sparkRotationIndex = 0

// ---------------------------------------------------------------------------
// Core Text Normalization & Tokenization Utilities
// ---------------------------------------------------------------------------

function normalizeTypography(text: string): string {
  return text
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, ' ')
    .replace(/\u2026/g, '...')
}

function extractWords(text: string): string[] {
  const normalized = normalizeTypography(text)
  const matches = normalized.match(WORD_REGEX)
  return matches ? matches : []
}

function normalizeForPhraseMatch(text: string): string {
  return normalizeTypography(text)
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/(^|\s)'+|'+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function stemWord(rawWord: string): string {
  const word = normalizeTypography(rawWord).toLowerCase().replace(/^'+|'+$/g, '')
  if (word.length <= 2) return word
  if (IRREGULAR_STEMS[word]) return IRREGULAR_STEMS[word]

  if (word.endsWith('ies') && word.length > 4) {
    return `${word.slice(0, -3)}y`
  }
  if (word.endsWith('ied') && word.length > 4) {
    return `${word.slice(0, -3)}y`
  }
  if (word.endsWith('ing') && word.length > 5) {
    const base = word.slice(0, -3)
    // Doubled final consonant: running -> run, stopping -> stop
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1)
    }
    return base
  }
  if (word.endsWith('ed') && word.length > 4) {
    const base = word.slice(0, -2)
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1)
    }
    return base
  }
  if (word.endsWith('es') && word.length > 4) {
    if (/(?:ch|sh|x|z|s|o)es$/.test(word)) {
      return word.slice(0, -2)
    }
    return word.slice(0, -1)
  }
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && word.length > 3) {
    return word.slice(0, -1)
  }
  return word
}

/** Checks whether two words share a root/stem (including silent-e tolerance like dance/dancing). */
function wordsMatchStem(a: string, b: string): boolean {
  const la = a.toLowerCase()
  const lb = b.toLowerCase()
  if (la === lb) return true
  const sa = stemWord(la)
  const sb = stemWord(lb)
  if (sa === sb) return true
  // Silent-e stems: dance vs danc (from dancing/danced), smile vs smil
  if (`${sa}e` === sb || `${sb}e` === sa) return true
  return false
}

function storyContainsStem(storyWords: string[], targetWord: string): boolean {
  const clean = targetWord.toLowerCase().trim()
  if (!clean) return false
  return storyWords.some((w) => wordsMatchStem(w, clean))
}

function extractContentWords(text: string): string[] {
  return extractWords(text)
    .map((w) => w.toLowerCase())
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
}

function splitSentences(text: string): string[] {
  const cleaned = normalizeTypography(text).trim()
  if (!cleaned) return []

  // Protect common abbreviations (Mr., Dr., etc.) and ellipses temporarily
  const protectedText = cleaned
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|vs|etc)\./gi, '$1<DOT>')
    .replace(/\.{3}/g, '<ELLIPSIS>')

  const rawParts = protectedText
    .split(/(?:[.!?]+(?=["')\]]*(?:\s+|$))|\n{2,})/)
    .map((part) =>
      part
        .replace(/<DOT>/g, '.')
        .replace(/<ELLIPSIS>/g, '...')
        .replace(/^["'(\s]+/, '')
        .trim()
    )
    .filter((part) => countWords(part) > 0)

  return rawParts
}

function clampStars(value: number): 1 | 2 | 3 | 4 | 5 {
  const rounded = Math.round(value)
  if (rounded <= 1) return 1
  if (rounded === 2) return 2
  if (rounded === 3) return 3
  if (rounded === 4) return 4
  return 5
}

function scoreToStars(score0to100: number): 1 | 2 | 3 | 4 | 5 {
  if (score0to100 >= 88) return 5
  if (score0to100 >= 73) return 4
  if (score0to100 >= 56) return 3
  if (score0to100 >= 36) return 2
  return 1
}

function matchCase(original: string, replacement: string): string {
  if (!original) return replacement
  if (original === original.toUpperCase() && original.length > 1) {
    return replacement.toUpperCase()
  }
  if (original[0] === original[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1)
  }
  return replacement
}

function getCardDisplayText(selected: SelectedCard): string {
  const custom = selected.customWildText?.trim()
  if (custom) return custom
  const cardText = selected.card.text?.trim()
  if (cardText) return cardText
  return `Wildcard (${DECK_THEMES[selected.category].label})`
}

// ---------------------------------------------------------------------------
// 1. Word Counting & Anti-Copy New-Word Counter
// ---------------------------------------------------------------------------

/** Counts words cleanly across contractions, hyphens, and Unicode letters. */
export function countWords(text: string): number {
  if (!text || !text.trim()) return 0
  return extractWords(text).length
}

/**
 * Counts newly written words since the most recently drawn card, subtracting
 * verbatim card-text copies so students earn progress through original writing.
 */
export function countNewWordsSinceLastCard(
  storyText: string,
  selectedCards: SelectedCard[]
): number {
  const storyTokens = extractWords(storyText).map((w) => w.toLowerCase())
  const totalWords = storyTokens.length
  if (totalWords === 0) return 0
  if (selectedCards.length === 0) return totalWords

  const lastCard = selectedCards[selectedCards.length - 1]
  const baseline = Math.max(0, lastCard.wordCountAtDraw ?? 0)
  const rawNewWords = Math.max(0, totalWords - baseline)
  if (rawNewWords === 0) return 0

  // Build normalized token arrays for each non-empty card text
  const cardTokenLists: Array<{ tokens: string[]; isFromCurrentStep: boolean }> = []
  const seenSignatures = new Set<string>()

  for (const item of selectedCards) {
    const rawText = (item.customWildText?.trim() || item.card.text?.trim() || '').trim()
    if (!rawText) continue
    const tokens = extractWords(rawText).map((w) => w.toLowerCase())
    if (tokens.length === 0) continue

    const isFromCurrentStep =
      item === lastCard ||
      (item.wordCountAtDraw ?? 0) >= baseline

    const signature = `${tokens.join(' ')}::${isFromCurrentStep ? '1' : '0'}`
    if (seenSignatures.has(signature)) continue
    seenSignatures.add(signature)
    cardTokenLists.push({ tokens, isFromCurrentStep })
  }

  if (cardTokenLists.length === 0) return rawNewWords

  // 1) Mark verbatim card tokens inside the newly written tail slice [baseline .. end)
  const tailTokens = storyTokens.slice(baseline)
  const tailCopiedMask = new Array<boolean>(tailTokens.length).fill(false)

  for (const { tokens } of cardTokenLists) {
    // Only subtract single-word card text if it's repeated verbatim or constitutes the whole new addition
    const len = tokens.length
    if (len === 1) {
      let tailMatches = 0
      for (let i = 0; i < tailTokens.length; i++) {
        if (tailTokens[i] === tokens[0]) tailMatches++
      }
      if (tailMatches >= 2 || tailTokens.length <= 2) {
        for (let i = 0; i < tailTokens.length; i++) {
          if (tailTokens[i] === tokens[0]) tailCopiedMask[i] = true
        }
      }
      continue
    }

    for (let i = 0; i <= tailTokens.length - len; i++) {
      let matched = true
      for (let j = 0; j < len; j++) {
        if (tailTokens[i + j] !== tokens[j]) {
          matched = false
          break
        }
      }
      if (matched) {
        for (let j = 0; j < len; j++) {
          tailCopiedMask[i + j] = true
        }
      }
    }
  }

  const tailCopiedCount = tailCopiedMask.filter(Boolean).length

  // 2) Also guard against pasting card text earlier in the story to inflate total word count
  let fullRepeatPenalty = 0
  for (const { tokens, isFromCurrentStep } of cardTokenLists) {
    const len = tokens.length
    if (len < 2) continue
    let occurrences = 0
    for (let i = 0; i <= storyTokens.length - len; i++) {
      let matched = true
      for (let j = 0; j < len; j++) {
        if (storyTokens[i + j] !== tokens[j]) {
          matched = false
          break
        }
      }
      if (matched) {
        occurrences++
        i += len - 1
      }
    }
    const allowedFreeOccurrences = isFromCurrentStep ? 0 : 1
    if (occurrences > allowedFreeOccurrences) {
      fullRepeatPenalty += (occurrences - allowedFreeOccurrences) * len
    }
  }

  const subtracted = Math.max(tailCopiedCount, fullRepeatPenalty)
  return Math.max(0, rawNewWords - subtracted)
}

// ---------------------------------------------------------------------------
// 2. Card Usage Detection
// ---------------------------------------------------------------------------

function hasFirstPersonVoice(storyText: string): boolean {
  const normalized = normalizeTypography(storyText)
  return /\b(?:i|me|my|mine|myself|we|us|our|ours|ourselves|i'm|i've|i'd|i'll|we're|we've|we'd|we'll)\b/i.test(
    normalized
  )
}

function checkSingleCard(
  storyText: string,
  normalizedStory: string,
  storyWords: string[],
  openingWords: string[],
  totalWords: number,
  selected: SelectedCard
): CardUsageCheck {
  const { card, category, customWildText } = selected
  const label = getCardDisplayText(selected)

  // --- WILDCARD CARDS ---
  if (card.wildcard || (!card.text && !customWildText)) {
    const custom = customWildText?.trim()
    if (custom) {
      const normalizedCustom = normalizeForPhraseMatch(custom)
      const exactRegex = normalizedCustom
        ? new RegExp(`(?:^|\\s)${escapeRegExp(normalizedCustom)}(?:\\s|$)`)
        : null
      const exactFound = exactRegex ? exactRegex.test(normalizedStory) : false

      const customCore = extractContentWords(custom)
      const fallbackWords = customCore.length > 0 ? customCore : extractWords(custom).map((w) => w.toLowerCase())
      const matchedCore = fallbackWords.filter((w) => storyContainsStem(storyWords, w))
      const detected =
        exactFound ||
        (fallbackWords.length > 0 && matchedCore.length / fallbackWords.length >= 0.5)

      return {
        cardId: card.id,
        category,
        label: custom,
        detected,
        note: detected
          ? `Your custom wildcard "${custom}" is alive in the story!`
          : `Weave your custom wildcard "${custom}" into the action!`,
      }
    }

    const detected = totalWords >= 15
    return {
      cardId: card.id,
      category,
      label,
      detected,
      note: detected
        ? 'Wildcard unlocked—your original twist is shining in the tale!'
        : 'Add your own wild idea (or write at least 15 words) to activate this wildcard.',
    }
  }

  const cardText = (card.text ?? '').trim()

  // --- PHRASE CARDS (must be exact!) ---
  if (category === 'phrases') {
    const normalizedPhrase = normalizeForPhraseMatch(cardText)
    const exactRegex = normalizedPhrase
      ? new RegExp(`(?:^|\\s)${escapeRegExp(normalizedPhrase)}(?:\\s|$)`)
      : null
    const exactMatch = exactRegex ? exactRegex.test(normalizedStory) : false

    if (exactMatch) {
      return {
        cardId: card.id,
        category,
        label,
        detected: true,
        exactMatch: true,
        note: 'Exact phrase nailed—smoothly woven into the story!',
      }
    }

    const phraseContent = extractContentWords(cardText)
    const targetWords =
      phraseContent.length >= 2
        ? phraseContent
        : extractWords(cardText).map((w) => w.toLowerCase())

    const matchedCount = targetWords.filter((w) => storyContainsStem(storyWords, w)).length
    const ratio = targetWords.length > 0 ? matchedCount / targetWords.length : 0

    if (ratio >= 0.7) {
      return {
        cardId: card.id,
        category,
        label,
        detected: true,
        exactMatch: false,
        note: `Almost! Phrase cards must use the exact wording: "${cardText}".`,
      }
    }

    return {
      cardId: card.id,
      category,
      label,
      detected: false,
      exactMatch: false,
      note: `Not spotted yet—slip the exact words "${cardText}" into dialogue or thoughts.`,
    }
  }

  // --- STARTER CARDS ---
  if (category === 'starters') {
    const cleanStarter = cardText.replace(/\.{2,}$/g, '').trim()
    const normalizedStarter = normalizeForPhraseMatch(cleanStarter)
    const starterWords = extractWords(cleanStarter).map((w) => w.toLowerCase())
    const starterContent = extractContentWords(cleanStarter)
    const openingProbe = starterWords.slice(0, Math.min(3, starterWords.length)).join(' ')

    const exactNearStart =
      normalizedStarter.length > 0 &&
      normalizeForPhraseMatch(openingWords.join(' ')).includes(normalizedStarter)
    const openingWordsMatch =
      openingProbe.length > 0 &&
      normalizeForPhraseMatch(openingWords.join(' ')).includes(openingProbe)

    const contentPool = starterContent.length > 0 ? starterContent : starterWords
    const openingContentHits = contentPool.filter((w) => storyContainsStem(openingWords, w)).length
    const fullContentHits = contentPool.filter((w) => storyContainsStem(storyWords, w)).length
    const tagHitsOpening = card.tags.filter((t) => storyContainsStem(openingWords, t)).length
    const tagHitsFull = card.tags.filter((t) => storyContainsStem(storyWords, t)).length

    const detectedNearStart =
      exactNearStart ||
      openingWordsMatch ||
      (contentPool.length > 0 && openingContentHits / contentPool.length >= 0.5) ||
      (card.tags.length > 0 && tagHitsOpening >= Math.min(2, card.tags.length))

    const detectedAnywhere =
      detectedNearStart ||
      (normalizedStarter.length > 0 && normalizedStory.includes(normalizedStarter)) ||
      (contentPool.length > 0 && fullContentHits / contentPool.length >= 0.5) ||
      (card.tags.length > 0 && tagHitsFull >= Math.min(2, card.tags.length))

    const needsFirstPerson = card.voice === 'first_person'
    const usesFirstPerson = hasFirstPersonVoice(storyText)

    if (detectedAnywhere) {
      if (needsFirstPerson && !usesFirstPerson) {
        return {
          cardId: card.id,
          category,
          label,
          detected: true,
          exactMatch: exactNearStart,
          note: 'Starter spotted! Remember: this starter is in first person, so keep using "I" / "my".',
        }
      }
      if (needsFirstPerson && usesFirstPerson) {
        return {
          cardId: card.id,
          category,
          label,
          detected: true,
          exactMatch: exactNearStart,
          note: detectedNearStart
            ? 'Strong opening—and you kept the first-person (I/my) voice!'
            : 'Starter included and first-person voice kept! Try placing the starter right at the opening.',
        }
      }
      return {
        cardId: card.id,
        category,
        label,
        detected: true,
        exactMatch: exactNearStart,
        note: detectedNearStart
          ? 'Great story opening right from your Starter card!'
          : 'Starter idea appears in your story—consider opening with it at the very start.',
      }
    }

    return {
      cardId: card.id,
      category,
      label,
      detected: false,
      note: needsFirstPerson
        ? `Open your story with "${cardText}" and keep the first-person (I/my) voice!`
        : `Begin your adventure with "${cardText}".`,
    }
  }

  // --- CHARACTERS, OBJECTS, STATES, PLOT TWISTS ---
  const coreWords = extractContentWords(cardText)
  const matchedCoreWords = coreWords.filter((w) => storyContainsStem(storyWords, w))
  const headWord = coreWords.length > 0 ? coreWords[coreWords.length - 1] : ''
  const headMatched = headWord ? storyContainsStem(storyWords, headWord) : false

  const matchedTags = card.tags.filter((tag) => {
    const tagWords = extractWords(tag).map((w) => w.toLowerCase())
    if (tagWords.length === 0) return false
    return tagWords.every((tw) => storyContainsStem(storyWords, tw))
  })
  const distinctiveTagHits = matchedTags.filter(
    (tag) => !GENERIC_CARD_MODIFIERS.has(tag.toLowerCase())
  )

  let detected = false
  if (category === 'states') {
    // Feelings/States can be named directly OR shown via tags/related words
    detected =
      matchedCoreWords.length > 0 ||
      distinctiveTagHits.length > 0 ||
      matchedTags.length >= 2
  } else if (category === 'plot_twists') {
    // Twists are often multi-word events: match >= 50% of core words OR a distinctive tag OR 2+ tags
    detected =
      (coreWords.length > 0 && matchedCoreWords.length / coreWords.length >= 0.5) ||
      distinctiveTagHits.length >= 1 ||
      matchedTags.length >= 2
  } else {
    // Characters & Objects: avoid false positives on a lone generic modifier like "blue" for "A blue dog"
    const allCoreMatched = coreWords.length > 0 && matchedCoreWords.length === coreWords.length
    const distinctiveCoreHit = matchedCoreWords.some(
      (w) => !GENERIC_CARD_MODIFIERS.has(w)
    )
    detected =
      allCoreMatched ||
      (headMatched && !GENERIC_CARD_MODIFIERS.has(headWord)) ||
      (coreWords.length === 1 && matchedCoreWords.length === 1) ||
      distinctiveCoreHit ||
      distinctiveTagHits.length >= 1 ||
      matchedTags.length >= 2
  }

  if (detected) {
    const categoryPraise: Record<Exclude<CardCategory, 'phrases' | 'starters'>, string> = {
      characters: 'Character brought to life in your story!',
      objects: 'Object woven into the scene—make sure it matters to the plot!',
      states: 'Feeling/state detected—bonus points when you show it through actions!',
      plot_twists: 'Plot twist spotted—great turn in the action!',
    }
    return {
      cardId: card.id,
      category,
      label,
      detected: true,
      note: categoryPraise[category],
    }
  }

  const categoryNudge: Record<Exclude<CardCategory, 'phrases' | 'starters'>, string> = {
    characters: `Introduce "${label}"—give them a role, a voice, or a funny twist!`,
    objects: `Bring "${label}" into the action so it helps, hinders, or transforms!`,
    states: `Show "${label}" in action—explain why a character feels this way!`,
    plot_twists: `Drop the twist "${label}" to shake up the story!`,
  }

  return {
    cardId: card.id,
    category,
    label,
    detected: false,
    note: categoryNudge[category],
  }
}

export function checkCardUsage(
  storyText: string,
  selectedCards: SelectedCard[]
): CardUsageCheck[] {
  const normalizedStory = normalizeForPhraseMatch(storyText)
  const storyWords = extractWords(storyText).map((w) => w.toLowerCase())
  const totalWords = storyWords.length
  const openingWindow = Math.max(25, Math.ceil(totalWords * 0.4))
  const openingWords = storyWords.slice(0, openingWindow)

  return selectedCards.map((selected) =>
    checkSingleCard(storyText, normalizedStory, storyWords, openingWords, totalWords, selected)
  )
}

// ---------------------------------------------------------------------------
// 3. Grammar, Mechanics, Sense & Flow Analyzer (A1–B2)
// ---------------------------------------------------------------------------

function needsAnArticle(nextWord: string): boolean | null {
  const lower = nextWord.toLowerCase()
  // Skip acronyms / all-caps abbreviations to avoid phonetic false positives (e.g. "a UFO", "an FBI agent")
  if (nextWord.length >= 2 && nextWord === nextWord.toUpperCase()) return null
  if (lower === 'herb' || lower === 'herbs') return null // UK vs US pronunciation
  if (SILENT_H_WORDS.has(lower)) return true
  if (CONSONANT_SOUND_VOWEL_WORDS.has(lower)) return false
  if (/^[aeiou]/.test(lower)) return true
  if (/^[bcdfghjklmnpqrstvwxyz]/.test(lower)) return false
  return null
}

function countDiscourseConnectors(text: string): number {
  let working = normalizeForPhraseMatch(text)
  let total = 0

  for (const phrase of DISCOURSE_CONNECTORS_MULTI) {
    const regex = new RegExp(`(?:^|\\s)${escapeRegExp(phrase)}(?:\\s|$)`, 'g')
    const matches = working.match(regex)
    if (matches) {
      total += matches.length
      working = working.replace(regex, ' ')
    }
  }

  for (const word of DISCOURSE_CONNECTORS_SINGLE) {
    const regex = new RegExp(`(?:^|\\s)${escapeRegExp(word)}(?:\\s|$)`, 'g')
    const matches = working.match(regex)
    if (matches) {
      total += matches.length
    }
  }

  return total
}

function detectDialogue(text: string): boolean {
  const normalized = normalizeTypography(text)
  // Quoted speech of at least 2 characters
  if (/"[^"\n]{2,}"/.test(normalized)) return true
  // Single-quoted speech (avoid contractions by requiring spaces/punctuation around quotes)
  if (/(?:^|\s)'[^'\n]{3,}'(?:[\s.,!?]|$)/.test(normalized)) return true
  // Script / colon speech style: said: / whispered: / asked:
  if (/\b(?:said|asked|whispered|shouted|replied|yelled|exclaimed)\s*[:,-]\s*["']?[A-Za-z]/i.test(normalized)) {
    return true
  }
  return false
}

function detectLazyDeathEnding(storyText: string, sentences: string[]): boolean {
  if (sentences.length === 0) return false
  const tailSentenceCount = Math.max(1, Math.ceil(sentences.length * 0.35))
  const endingChunk = normalizeTypography(
    sentences.slice(-tailSentenceCount).join(' ')
  )

  const lazyPatterns = [
    /\b(?:he|she|it|they|everyone|everybody|all\s+of\s+them|the\s+main\s+character|the\s+hero)\s+(?:all\s+|suddenly\s+|just\s+|finally\s+)?(?:died|dies|was\s+killed|were\s+killed|dropped\s+dead|passed\s+away)\b/i,
    /\band\s+(?:then\s+)?(?:(?:he|she|they|everyone|everybody)\s+)?(?:all\s+)?died\b/i,
    /\bkilled\s+(?:the\s+main\s+character|everyone|everybody|all\s+of\s+them|him|her|them\s+all)\b/i,
    /\beveryone\s+(?:in\s+the\s+\w+\s+)?died\b/i,
  ]

  return lazyPatterns.some((pattern) => pattern.test(endingChunk))
}

function looksLikeGibberish(words: string[]): boolean {
  if (words.length < 4) return false
  const lower = words.map((w) => w.toLowerCase())

  // Keyboard mash or excessive repeated characters (e.g. "aaaaaaa", "asdfghj")
  const mashWords = lower.filter(
    (w) =>
      /(.)\1{3,}/.test(w) ||
      /^(?:asdf|qwer|zxcv|hjkl|jkl|uiop|fdsa)+/.test(w) ||
      (w.length >= 6 && !/[aeiouy]/.test(w))
  )
  if (mashWords.length / lower.length >= 0.3) return true

  // Extreme spam repetition (e.g. "dog dog dog dog dog dog")
  const unique = new Set(lower)
  if (lower.length >= 10 && unique.size / lower.length < 0.22) return true

  // Complete absence of recognizable verbs in a longer stretch
  const hasVerb = lower.some(
    (w) => COMMON_ENGLISH_VERBS.has(w) || (w.length >= 5 && /(?:ed|ing)$/.test(w))
  )
  if (lower.length >= 12 && !hasVerb) return true

  return false
}

export function analyzeGrammarAndSense(
  storyText: string,
  level: CefrLevel,
  selectedCards: SelectedCard[]
): GrammarAndSenseAnalysis {
  const normalized = normalizeTypography(storyText)
  const trimmed = normalized.trim()
  const words = extractWords(trimmed)
  const wordCount = words.length
  const sentences = splitSentences(trimmed)
  const issues: GrammarIssue[] = []
  const seenIssueKeys = new Set<string>()

  const addIssue = (issue: GrammarIssue) => {
    const key = `${issue.kind}::${issue.excerpt.toLowerCase()}::${issue.suggestion.toLowerCase()}`
    if (seenIssueKeys.has(key)) return
    seenIssueKeys.add(key)
    issues.push(issue)
  }

  if (wordCount === 0) {
    return {
      issues: [],
      senseScore: 0,
      grammarScore: 0,
      senseSummary: 'Start writing your opening sentence to unlock live story feedback!',
      hasLazyDeathEnding: false,
      connectorCount: 0,
      hasDialogue: false,
    }
  }

  // 1. Standalone lowercase "i" (and lowercase "i'm", "i've", "i'd", "i'll")
  const lowerIRegex = /(?:^|[\s"'(\u2014-])(i(?:'(?:m|ve|d|ll))?)(?=$|[\s.,!?;:'")])/g
  let match: RegExpExecArray | null
  while ((match = lowerIRegex.exec(normalized)) !== null) {
    const token = match[1]
    const suggestion = token.length === 1 ? 'I' : `I${token.slice(1)}`
    addIssue({
      excerpt: token,
      suggestion,
      explanation: 'Always capitalize the pronoun "I" in English.',
      kind: 'mechanics',
    })
  }

  // 2. Sentence capitalization & missing ending punctuation
  const firstLetterMatch = trimmed.match(/^["'(\s]*([a-z])/)
  if (firstLetterMatch) {
    const firstWord = trimmed.match(/^["'(\s]*([a-z][A-Za-z'-]*)/)?.[1] ?? firstLetterMatch[1]
    addIssue({
      excerpt: firstWord,
      suggestion: firstWord[0].toUpperCase() + firstWord.slice(1),
      explanation: 'Start the very first sentence of your story with a capital letter.',
      kind: 'mechanics',
    })
  }

  const dialogueAttributionVerbs = new Set([
    'said', 'asked', 'whispered', 'shouted', 'replied', 'yelled', 'exclaimed',
    'cried', 'laughed', 'murmured', 'muttered', 'gasped', 'answered', 'added',
    'explained', 'continued', 'sighed', 'groaned', 'cheered', 'barked',
    'growled', 'roared', 'called', 'screamed', 'warned', 'snapped', 'grinned',
    'smiled', 'thought', 'wondered', 'recalled', 'promised', 'demanded',
  ])
  const afterPunctRegex = /([.!?])(["')]*\s+)([a-z][A-Za-z'-]*)/g
  while ((match = afterPunctRegex.exec(normalized)) !== null) {
    const beforePunct = normalized.slice(Math.max(0, match.index - 8), match.index + 1)
    if (ABBREVIATIONS_REGEX.test(beforePunct)) continue
    // Skip ellipses like "... and then"
    if (match[1] === '.' && normalized.slice(Math.max(0, match.index - 2), match.index + 1) === '...') {
      continue
    }
    const word = match[3]
    // Valid English dialogue attribution: `"Watch out!" whispered Maya.` / `"Really?" he asked.`
    if (
      (match[1] === '!' || match[1] === '?') &&
      /["']/.test(match[2]) &&
      (dialogueAttributionVerbs.has(word.toLowerCase()) ||
        /^(?:he|she|it|they|we|the)\s+(?:said|asked|whispered|shouted|replied|yelled|exclaimed|cried|laughed|murmured|gasped|answered|barked|called|screamed|thought)\b/i.test(
          normalized.slice(match.index + match[1].length + match[2].length, match.index + match[1].length + match[2].length + 25)
        ))
    ) {
      continue
    }
    addIssue({
      excerpt: `${match[1]} ${word}`,
      suggestion: `${match[1]} ${word[0].toUpperCase()}${word.slice(1)}`,
      explanation: 'Begin every new sentence with a capital letter.',
      kind: 'mechanics',
    })
  }

  if (wordCount >= 3 && !/[.!?]["')\]]*$/.test(trimmed)) {
    const tailWords = trimmed.split(/\s+/).slice(-3).join(' ')
    addIssue({
      excerpt: tailWords,
      suggestion: `${tailWords}.`,
      explanation: 'Finish your last sentence with ending punctuation (., !, or ?).',
      kind: 'mechanics',
    })
  }

  // 3. "a" vs "an" before vowel/consonant sounds
  const articleRegex = /\b(a|an)\s+([A-Za-z][A-Za-z'-]*)\b/gi
  while ((match = articleRegex.exec(normalized)) !== null) {
    const article = match[1]
    const nextWord = match[2]
    const shouldBeAn = needsAnArticle(nextWord)
    if (shouldBeAn === null) continue
    const isAn = article.toLowerCase() === 'an'
    if (shouldBeAn && !isAn) {
      addIssue({
        excerpt: `${article} ${nextWord}`,
        suggestion: `${matchCase(article, 'an')} ${nextWord}`,
        explanation: `Use "an" before vowel sounds like "${nextWord}".`,
        kind: 'grammar',
      })
    } else if (!shouldBeAn && isAn) {
      addIssue({
        excerpt: `${article} ${nextWord}`,
        suggestion: `${matchCase(article, 'a')} ${nextWord}`,
        explanation: `Use "a" before consonant sounds like "${nextWord}".`,
        kind: 'grammar',
      })
    }
  }

  // 4. Subject-verb agreement
  const svRules: Array<{
    regex: RegExp
    build: (m: RegExpExecArray, full: string) => GrammarIssue | null
  }> = [
    {
      regex: /\b(he|she|it)\s+(don't|dont)\b/gi,
      build: (m) => ({
        excerpt: m[0],
        suggestion: `${m[1]} doesn't`,
        explanation: `With "${m[1]}", use "doesn't" instead of "${m[2]}".`,
        kind: 'grammar',
      }),
    },
    {
      regex: /\b(he|she|it)\s+have\b/gi,
      build: (m, full) => {
        const before = full.slice(Math.max(0, m.index - 24), m.index).toLowerCase()
        if (/\b(?:does|did|will|would|can|could|should|must|might|may|let|made|watch|heard|saw|and)\s*$/.test(before)) {
          return null
        }
        return {
          excerpt: m[0],
          suggestion: `${m[1]} has`,
          explanation: `In present tense, "${m[1]}" takes "has" rather than "have".`,
          kind: 'grammar',
        }
      },
    },
    {
      regex: /\b(he|she|it)\s+are\b/gi,
      build: (m, full) => {
        const before = full.slice(Math.max(0, m.index - 15), m.index).toLowerCase()
        if (/\band\s*$/.test(before)) return null
        return {
          excerpt: m[0],
          suggestion: `${m[1]} is`,
          explanation: `Use "is" with singular subject "${m[1]}".`,
          kind: 'grammar',
        }
      },
    },
    {
      regex: /\b(he|she|it)\s+were\b/gi,
      build: (m, full) => {
        const before = full.slice(Math.max(0, m.index - 20), m.index).toLowerCase()
        // Respect subjunctive ("if he were", "as if she were", "wish it were") and compound subjects ("Tom and he were")
        if (/\b(?:if|wish|wished|though|and)\s*$/.test(before)) return null
        return {
          excerpt: m[0],
          suggestion: `${m[1]} was`,
          explanation: `In simple past, use "${m[1]} was" instead of "${m[1]} were".`,
          kind: 'grammar',
        }
      },
    },
    {
      regex: /\b(they|we|you)\s+was\b/gi,
      build: (m) => ({
        excerpt: m[0],
        suggestion: `${m[1]} were`,
        explanation: `Use "were" with "${m[1]}", not "was".`,
        kind: 'grammar',
      }),
    },
    {
      regex: /\b(I)\s+(is|are)\b/g,
      build: (m) => ({
        excerpt: m[0],
        suggestion: 'I am',
        explanation: 'With "I", always use "am" (or "was" in the past).',
        kind: 'grammar',
      }),
    },
    {
      regex: /\b(there\s+is)\s+([A-Za-z]+)\b/gi,
      build: (m) => {
        const next = m[2].toLowerCase()
        if (!PLURAL_AFTER_THERE_IS.has(next)) return null
        return {
          excerpt: m[0],
          suggestion: `${matchCase(m[1], 'there are')} ${m[2]}`,
          explanation: `Use "there are" before plural words like "${m[2]}".`,
          kind: 'grammar',
        }
      },
    },
    {
      regex: /\b(people)\s+(is|was)\b/gi,
      build: (m) => ({
        excerpt: m[0],
        suggestion: `${m[1]} ${m[2].toLowerCase() === 'is' ? 'are' : 'were'}`,
        explanation: '"People" is plural, so pair it with "are" or "were".',
        kind: 'grammar',
      }),
    },
  ]

  for (const rule of svRules) {
    while ((match = rule.regex.exec(normalized)) !== null) {
      const built = rule.build(match, normalized)
      if (built) addIssue(built)
    }
  }

  // 5. Past tense verb after "didn't" / "did not"
  const didntPastRegex = /\b(didn't|didnt|did\s+not)\s+([A-Za-z]+)\b/gi
  while ((match = didntPastRegex.exec(normalized)) !== null) {
    const aux = match[1]
    const verb = match[2].toLowerCase()
    const baseVerb = PAST_TO_BASE_VERBS[verb]
    if (baseVerb) {
      const cleanAux = aux.toLowerCase() === 'didnt' ? matchCase(aux, "didn't") : aux
      addIssue({
        excerpt: match[0],
        suggestion: `${cleanAux} ${baseVerb}`,
        explanation: `After "didn't" / "did not", use the base verb ("${baseVerb}"), not past tense ("${match[2]}").`,
        kind: 'grammar',
      })
    }
  }

  // 6. Modal + "to"
  const modalToRegex =
    /\b(can|cannot|can't|must|mustn't|should|shouldn't|will|won't|would|wouldn't|could|couldn't|might|may)\s+to\s+([A-Za-z]+)\b/gi
  while ((match = modalToRegex.exec(normalized)) !== null) {
    const modal = match[1]
    const verb = match[2]
    if (modal.toLowerCase() === 'will') {
      const before = normalized.slice(Math.max(0, match.index - 16), match.index).toLowerCase()
      if (/\b(?:the|a|his|her|my|their|our|strong|free|iron)\s*$/.test(before)) continue
    }
    addIssue({
      excerpt: match[0],
      suggestion: `${modal} ${verb}`,
      explanation: `Modal verbs like "${modal}" go straight to the base verb—drop "to".`,
      kind: 'grammar',
    })
  }

  // 7. Common ESL errors
  const eslRules: Array<{
    regex: RegExp
    suggestion: (m: RegExpExecArray) => string
    explanation: string
    skipIf?: (m: RegExpExecArray, full: string) => boolean
  }> = [
    {
      regex: /\bmore\s+(better|bigger|faster|easier|older|taller|smaller|happier|stronger|worse|longer|shorter)\b/gi,
      suggestion: (m) => m[1].toLowerCase(),
      explanation: 'Avoid double comparatives—just use the comparative word by itself.',
    },
    {
      regex: /\bmost\s+(best|biggest|fastest|worst)\b/gi,
      suggestion: (m) => m[1].toLowerCase(),
      explanation: 'Avoid double superlatives—drop "most".',
    },
    {
      regex: /\b(childs|peoples|mouses|womens|mens|foots|tooths|gooses|sheeps)\b/gi,
      suggestion: (m) => {
        const map: Record<string, string> = {
          childs: 'children',
          peoples: 'people',
          mouses: 'mice',
          womens: 'women',
          mens: 'men',
          foots: 'feet',
          tooths: 'teeth',
          gooses: 'geese',
          sheeps: 'sheep',
        }
        return matchCase(m[1], map[m[1].toLowerCase()] ?? m[1])
      },
      explanation: 'This noun has an irregular plural form in English.',
    },
    {
      regex: /\b(I\s+am|I'm|he\s+is|she\s+is|we\s+are|they\s+are|you\s+are)\s+agree\b/gi,
      suggestion: (m) => {
        const subj = m[1].toLowerCase()
        if (subj.startsWith('he')) return 'he agrees'
        if (subj.startsWith('she')) return 'she agrees'
        if (subj.startsWith('we')) return 'we agree'
        if (subj.startsWith('they')) return 'they agree'
        if (subj.startsWith('you')) return 'you agree'
        return 'I agree'
      },
      explanation: '"Agree" is a verb—say "I agree" instead of "I am agree".',
    },
    {
      regex: /\bexplain\s+(me|him|her|us|them)\b/gi,
      suggestion: (m) => `explain to ${m[1].toLowerCase()}`,
      explanation: 'Use "to" after "explain" before a person (e.g., "explain to me").',
    },
    {
      regex: /\b(listen|listened|listening)\s+music\b/gi,
      suggestion: (m) => `${m[1]} to music`,
      explanation: 'Always pair "listen" with "to" ("listen to music").',
    },
    {
      regex: /\bmarried\s+with\b/gi,
      suggestion: () => 'married to',
      explanation: 'In English, someone is "married to" another person.',
    },
    {
      regex: /\b(depend|depends|depended|depending)\s+of\b/gi,
      suggestion: (m) => `${m[1]} on`,
      explanation: 'Use "depend on", not "depend of".',
    },
    {
      regex: /\bin\s+the\s+night\b/gi,
      suggestion: () => 'at night',
      explanation: 'In English we usually say "at night" (or "in the middle of the night").',
      skipIf: (m, full) => {
        const after = full.slice(m.index + m[0].length, m.index + m[0].length + 18).toLowerCase()
        return /^\s+(?:sky|air|wind|forest|darkness|breeze|rain|storm)\b/.test(after)
      },
    },
    {
      regex: /\b(go|went|going|goes)\s+to\s+home\b/gi,
      suggestion: (m) => `${m[1]} home`,
      explanation: 'No "to" is needed before "home" ("go home", "went home").',
    },
    {
      regex: /\b(informations|advices|homeworks)\b/gi,
      suggestion: (m) => m[1].slice(0, -1),
      explanation: 'This noun is uncountable in English and does not take "-s".',
    },
  ]

  for (const rule of eslRules) {
    while ((match = rule.regex.exec(normalized)) !== null) {
      if (rule.skipIf && rule.skipIf(match, normalized)) continue
      addIssue({
        excerpt: match[0],
        suggestion: rule.suggestion(match),
        explanation: rule.explanation,
        kind: 'grammar',
      })
    }
  }

  // 8. Missing apostrophes in common contractions
  const contractionRegex =
    /\b(dont|cant|didnt|wasnt|werent|wont|isnt|arent|shouldnt|couldnt|wouldnt|doesnt|hasnt|havent|hadnt|thats|theres|youre|theyre|weve|ive)\b/gi
  while ((match = contractionRegex.exec(normalized)) !== null) {
    const raw = match[1]
    const fixed = CONTRACTION_FIXES[raw.toLowerCase()]
    if (fixed) {
      addIssue({
        excerpt: raw,
        suggestion: fixed === "I've" ? "I've" : matchCase(raw, fixed),
        explanation: `Add the apostrophe in the contraction "${fixed}".`,
        kind: 'mechanics',
      })
    }
  }

  // 9. Duplicate adjacent words
  const dupWordRegex = /\b([A-Za-z]+)\s+\1\b/gi
  const allowedDuplicates = new Set(['ha', 'ho', 'he', 'bye', 'had', 'that', 'no', 'very'])
  while ((match = dupWordRegex.exec(normalized)) !== null) {
    const w = match[1].toLowerCase()
    if (allowedDuplicates.has(w)) continue
    addIssue({
      excerpt: match[0],
      suggestion: match[1],
      explanation: `Repeated word "${match[1]}"—remove the accidental duplicate.`,
      kind: 'mechanics',
    })
  }

  // 10. Run-on sentences (>38 words) & repetitive identical sentence starters
  for (const sentence of sentences) {
    const sw = countWords(sentence)
    if (sw > 38) {
      const preview = sentence.split(/\s+/).slice(0, 7).join(' ') + '...'
      addIssue({
        excerpt: preview,
        suggestion: 'Split into 2 shorter sentences with a period (.)',
        explanation: `This sentence is ${sw} words long—breaking it into two clearer sentences improves rhythm.`,
        kind: 'style',
      })
      break // Flag once so it feels actionable rather than noisy
    }
  }

  if (sentences.length >= 4) {
    const starters = sentences
      .map((s) => extractWords(s)[0]?.toLowerCase() ?? '')
      .filter(Boolean)

    let maxConsecutive = 1
    let currentRun = 1
    let repeatedStarter = ''
    for (let i = 1; i < starters.length; i++) {
      if (starters[i] === starters[i - 1]) {
        currentRun++
        if (currentRun > maxConsecutive) {
          maxConsecutive = currentRun
          repeatedStarter = starters[i]
        }
      } else {
        currentRun = 1
      }
    }

    const starterCounts = new Map<string, number>()
    for (const s of starters) {
      starterCounts.set(s, (starterCounts.get(s) ?? 0) + 1)
    }
    let dominantStarter = ''
    let dominantCount = 0
    for (const [word, count] of starterCounts.entries()) {
      if (count > dominantCount) {
        dominantStarter = word
        dominantCount = count
      }
    }

    if (maxConsecutive >= 3 || (sentences.length >= 5 && dominantCount / sentences.length >= 0.55)) {
      const target = maxConsecutive >= 3 ? repeatedStarter : dominantStarter
      addIssue({
        excerpt: `Repeated "${target}..." openings`,
        suggestion: 'Vary sentence starts with time words, feelings, or action verbs',
        explanation: `Several sentences start with "${target}"—mixing up your openings gives your story lively flow!`,
        kind: 'style',
      })
    }
  }

  // 11. Lazy death-ending detector
  const hasLazyDeathEnding = detectLazyDeathEnding(trimmed, sentences)
  if (hasLazyDeathEnding) {
    addIssue({
      excerpt: sentences[sentences.length - 1]?.slice(0, 60) ?? 'Ending',
      suggestion: 'Try a clever, funny, or surprising ending instead of killing the characters!',
      explanation:
        'Imaginarium rule: avoid sudden death endings—let your characters escape, transform, or solve the mystery.',
      kind: 'sense',
    })
  }

  // 12. Story Sense & Flow Analysis
  const connectorCount = countDiscourseConnectors(trimmed)
  const hasDialogue = detectDialogue(trimmed)
  const isGibberish = looksLikeGibberish(words)
  const cfg = CEFR_LEVELS[level]

  if (isGibberish) {
    addIssue({
      excerpt: trimmed.slice(0, 40),
      suggestion: 'Write clear, connected English sentences that tell what happens next.',
      explanation: 'Some parts look like random letters or repeated words instead of a connected story.',
      kind: 'sense',
    })
  }

  // Check narrative structure signals
  const lowerFull = normalizeForPhraseMatch(trimmed)
  const hasOpening = sentences.length >= 1 && countWords(sentences[0]) >= 3
  const hasProgression =
    sentences.length >= Math.max(2, Math.round(cfg.targetSentences * 0.5)) &&
    (connectorCount >= 1 || wordCount >= cfg.targetWords * 0.5)
  const lastSentenceLower =
    sentences.length > 0 ? normalizeForPhraseMatch(sentences[sentences.length - 1]) : ''
  const hasResolutionSignal =
    sentences.length >= 3 &&
    !hasLazyDeathEnding &&
    (ENDING_SIGNALS.some((sig) => lastSentenceLower.includes(sig)) ||
      (sentences.length >= cfg.targetSentences * 0.75 && /[.!?]["']?$/.test(trimmed)))

  // Entity continuity: do key nouns/card concepts connect across multiple sentences?
  const cardChecks = checkCardUsage(trimmed, selectedCards)
  const detectedCardsCount = cardChecks.filter((c) => c.detected).length
  const recurringContentWords = new Map<string, Set<number>>()
  sentences.forEach((sentence, idx) => {
    const content = extractContentWords(sentence)
    for (const w of content) {
      const stem = stemWord(w)
      if (!recurringContentWords.has(stem)) {
        recurringContentWords.set(stem, new Set())
      }
      recurringContentWords.get(stem)?.add(idx)
    }
  })
  const linkedEntities = Array.from(recurringContentWords.values()).filter(
    (sentenceSet) => sentenceSet.size >= 2
  ).length

  // Compute senseScore (0..100)
  let senseScore = 0
  if (isGibberish) {
    senseScore = 15
  } else {
    const lengthFactor = Math.min(1, wordCount / Math.max(20, cfg.targetWords * 0.85))
    const sentenceFactor = Math.min(1, sentences.length / Math.max(3, cfg.targetSentences))
    const connectorFactor = Math.min(1, connectorCount / Math.max(1, cfg.minConnectors))
    const cohesionFactor =
      sentences.length <= 1
        ? 0.25
        : Math.min(1, (linkedEntities + (detectedCardsCount >= 2 ? 1 : 0)) / Math.max(2, Math.min(4, sentences.length - 1)))

    senseScore =
      18 * lengthFactor +
      22 * sentenceFactor +
      22 * connectorFactor +
      16 * cohesionFactor +
      (hasOpening ? 6 : 0) +
      (hasProgression ? 8 : 0) +
      (hasResolutionSignal ? 8 : 0)

    if (hasLazyDeathEnding) {
      senseScore = Math.min(senseScore - 20, 58)
    }
    senseScore = Math.max(10, Math.min(100, Math.round(senseScore)))
  }

  // Compute grammarScore (0..100), calibrated by CEFR level
  const grammarAndMechanicsCount = issues.filter(
    (i) => i.kind === 'grammar' || i.kind === 'mechanics'
  ).length
  const styleCount = issues.filter((i) => i.kind === 'style').length

  const penaltyPerErrorByLevel: Record<CefrLevel, number> = {
    A1: 9,
    A2: 11,
    B1: 13,
    B2: 16,
  }
  const perError = penaltyPerErrorByLevel[level]
  // Normalize error penalty gently for longer stories so writing more isn't punished unfairly
  const lengthNormalization = wordCount > 100 ? Math.sqrt(100 / wordCount) : 1
  const weightedPenalty =
    (grammarAndMechanicsCount * perError + styleCount * 5) * lengthNormalization

  let grammarScore = Math.max(15, Math.min(100, Math.round(100 - weightedPenalty)))
  if (isGibberish) {
    grammarScore = Math.min(grammarScore, 20)
  } else if (wordCount < Math.max(12, Math.round(cfg.targetWords * 0.35))) {
    // Too short to verify sustained grammatical mastery
    grammarScore = Math.min(grammarScore, 68)
  } else if (wordCount < Math.round(cfg.targetWords * 0.65)) {
    grammarScore = Math.min(grammarScore, 84)
  }

  // Craft warm, specific senseSummary
  let senseSummary = ''
  if (isGibberish) {
    senseSummary =
      'Your draft needs clear English sentences that connect together—tell us who the hero is and what happens first!'
  } else if (hasLazyDeathEnding) {
    senseSummary =
      'Your story builds good momentum, but it ends with a sudden death—rework the finale into a clever or surprising twist!'
  } else if (senseScore >= 86) {
    senseSummary = `Smooth, cohesive storytelling for ${level}! Your events connect naturally with ${connectorCount} linking word${connectorCount === 1 ? '' : 's'} and a satisfying narrative arc.`
  } else if (senseScore >= 68) {
    senseSummary = `Your story makes solid sense with ${sentences.length} clear sentence${sentences.length === 1 ? '' : 's'}. Adding a stronger closing beat or linking words (like "however", "suddenly", or "finally") will make it flow even better.`
  } else if (senseScore >= 45) {
    senseSummary = `Good start—your ideas are taking shape! Connect your scenes with words like "because", "then", or "suddenly" and build toward a clear ending.`
  } else {
    senseSummary =
      'Your story is just warming up—add a few more connected sentences showing what happens next and how your characters react.'
  }

  // Cap issue list cleanly while preserving representation across sense, grammar, mechanics, and style
  const maxIssues = 14
  const buckets: Record<GrammarIssue['kind'], GrammarIssue[]> = {
    sense: [],
    grammar: [],
    mechanics: [],
    style: [],
  }
  for (const issue of issues) {
    buckets[issue.kind].push(issue)
  }

  let sortedIssues: GrammarIssue[]
  if (issues.length <= maxIssues) {
    sortedIssues = [
      ...buckets.sense,
      ...buckets.grammar,
      ...buckets.mechanics,
      ...buckets.style,
    ]
  } else {
    sortedIssues = []
    const order: GrammarIssue['kind'][] = ['sense', 'grammar', 'mechanics', 'style']
    let added = true
    while (sortedIssues.length < maxIssues && added) {
      added = false
      for (const kind of order) {
        const next = buckets[kind].shift()
        if (next) {
          sortedIssues.push(next)
          added = true
          if (sortedIssues.length >= maxIssues) break
        }
      }
    }
  }

  return {
    issues: sortedIssues,
    senseScore,
    grammarScore,
    senseSummary,
    hasLazyDeathEnding,
    connectorCount,
    hasDialogue,
  }
}

// ---------------------------------------------------------------------------
// 4. Local Creative Sparks Generator (Varied & Never Stale)
// ---------------------------------------------------------------------------

export function generateLocalSparks(params: GenerateSparksParams): {
  sparks: string[]
  encouragement: string
} {
  const { storyText, selectedCards, modeId, level, genres = [] } = params
  const rotation = sparkRotationIndex++
  const wordCount = countWords(storyText)
  const checks = checkCardUsage(storyText, selectedCards)

  const unusedCards = selectedCards.filter((sc, idx) => !checks[idx]?.detected)
  const partialPhraseCards = selectedCards.filter(
    (sc, idx) => sc.category === 'phrases' && checks[idx]?.detected && !checks[idx]?.exactMatch
  )

  const candidates: string[] = []

  // 1) Partial exact-phrase reminders first
  for (const item of partialPhraseCards) {
    const phrase = item.card.text?.trim()
    if (!phrase) continue
    const templates = [
      `Slip the exact Phrase card "${phrase}" into a character's dialogue—maybe whispered at the tensest moment!`,
      `Have someone shout or remember the exact words "${phrase}" to unlock the next clue!`,
      `Put "${phrase}" inside quotation marks so your Phrase card shines word-for-word!`,
    ]
    candidates.push(templates[rotation % templates.length])
  }

  // 2) Unused cards—tailored with actual card.text AND card.promptHint
  const orderedUnused = unusedCards.length > 0
    ? [
        ...unusedCards.slice(rotation % unusedCards.length),
        ...unusedCards.slice(0, rotation % unusedCards.length),
      ]
    : []

  for (const item of orderedUnused) {
    const label = getCardDisplayText(item)
    const hint = item.card.promptHint?.trim()
    const category = item.category

    if (category === 'phrases') {
      const variants = [
        `Have a character blurt out "${label}" right when nobody expects it—and show how everyone freezes!`,
        `Hide the exact phrase "${label}" on a secret note or let a character whisper it aloud!`,
        `Use "${label}" as the exact line that changes what your hero decides to do next!`,
      ]
      candidates.push(variants[(rotation + candidates.length) % variants.length])
    } else if (category === 'starters') {
      const voiceNote =
        item.card.voice === 'first_person' ? ' (remember to keep using "I" and "my"!)' : ''
      const variants = [
        hint
          ? `Kick off with "${label}"${voiceNote} — ${hint}`
          : `Begin right away with "${label}"${voiceNote} and show what your hero sees first!`,
        `Anchor your opening around "${label}"${voiceNote} and drop the reader straight into the action!`,
      ]
      candidates.push(variants[(rotation + candidates.length) % variants.length])
    } else if (category === 'characters') {
      const variants = [
        hint
          ? `Bring in "${label}"! ${hint}`
          : `Let "${label}" burst into the scene with a surprising goal or silly habit!`,
        `What happens when "${label}" shows up and either helps your hero—or causes delicious trouble?`,
        `Give "${label}" a memorable line of dialogue and a quirky detail the reader can picture!`,
      ]
      candidates.push(variants[(rotation + candidates.length) % variants.length])
    } else if (category === 'objects') {
      const variants = [
        hint
          ? `Make "${label}" matter! ${hint}`
          : `Have your hero discover "${label}"—and realize it works in a totally unexpected way!`,
        `What if "${label}" suddenly transforms, glows, or becomes the only key to solving the problem?`,
        `Hide a clue inside or underneath "${label}" so it changes the direction of the scene!`,
      ]
      candidates.push(variants[(rotation + candidates.length) % variants.length])
    } else if (category === 'states') {
      const variants = [
        hint
          ? `Show "${label}" without just naming it! ${hint}`
          : `Show "${label}" through body language—shaking hands, wide eyes, or a sudden shout—and explain why!`,
        `Make a character feel "${label}" because of a brand-new discovery, and show what they do next!`,
        `Contrast the mood by making someone suddenly feel "${label}" right when everything seemed calm!`,
      ]
      candidates.push(variants[(rotation + candidates.length) % variants.length])
    } else if (category === 'plot_twists') {
      const variants = [
        hint
          ? `Drop the twist "${label}"! ${hint}`
          : `Right when your hero thinks the plan is working, unleash "${label}"!`,
        `Turn the tables with "${label}"—how does every character react in the very next second?`,
        `Build a two-sentence calm moment, then spring "${label}" to flip the whole adventure!`,
      ]
      candidates.push(variants[(rotation + candidates.length) % variants.length])
    }
  }

  // 3) Active Genre sparks
  if (genres.length > 0) {
    const genreId = genres[rotation % genres.length]
    const genreDef = STORY_GENRES.find((g) => g.id === genreId)
    if (genreDef) {
      const genrePrompts: Record<StoryGenreId, string[]> = {
        scary: [
          `Turn up the ${genreDef.label} chills: describe a strange sound in the shadows before revealing what made it!`,
          `Add a spooky sensory clue—a cold draft, a creaking floorboard, or eyes blinking in the dark!`,
        ],
        funny: [
          `Boost the ${genreDef.label} energy: let a serious plan go hilariously wrong in the silliest way possible!`,
          `Give a character an absurd misunderstanding or a clumsy moment that makes everyone laugh!`,
        ],
        adventure: [
          `Raise the ${genreDef.label} stakes: put a tricky obstacle (a broken bridge, locked gate, or ticking clock) in the hero's path!`,
          `Let your hero uncover a secret map, shortcut, or hidden doorway to push the quest forward!`,
        ],
        sci_fi: [
          `Lean into ${genreDef.label}: add a malfunctioning gadget, a strange signal, or a sudden gravity glitch!`,
          `Describe one futuristic detail—a glowing console, a talking drone, or a portal humming to life!`,
        ],
        fantasy: [
          `Sprinkle in ${genreDef.label} wonder: let an ordinary item reveal a secret spell or ancient rule!`,
          `Introduce a magical price or riddle your hero must solve before the enchantment wears off!`,
        ],
        mystery: [
          `Deepen the ${genreDef.label}: plant a tiny clue that seems ordinary now but solves the puzzle at the end!`,
          `Give a character a suspicious secret—why were they really at the scene?`,
        ],
        friendship: [
          `Highlight ${genreDef.label}: show two characters teaming up and combining their different strengths!`,
          `Add a heartfelt moment where someone shares, apologizes, or stands up for a friend!`,
        ],
        animals: [
          `Play up the ${genreDef.label} theme: show the scene from a clever creature's point of view—sniffs, paws, or wings!`,
          `Let an animal character understand a secret that the humans completely missed!`,
        ],
        everyday: [
          `Twist ${genreDef.label}: take a normal place (school, kitchen, bus stop) and turn one tiny rule upside down!`,
          `Show how friends, teachers, or neighbors react when something extraordinary interrupts an ordinary day!`,
        ],
      }
      const list = genrePrompts[genreId]
      candidates.push(list[rotation % list.length])
    }
  }

  // 4) Mode-specific & CEFR-calibrated craft sparks
  const modeSparkMap: Record<GameModeId, string[]> = {
    solo: [
      'Pause and zoom in on one sensory detail—what does the air smell like, or what sound echoes nearby?',
      'Give your hero a tough choice between two doors, two plans, or two truths!',
    ],
    pass_along: [
      'End your turn on a mini cliffhanger so the next author has an exciting hook to continue!',
      'Echo one detail from the previous writer and twist it in a surprising direction!',
    ],
    echo: [
      'Bring back an object or word from earlier in the story with a brand-new meaning!',
      'Mirror an opening image near your ending to create a satisfying story echo!',
    ],
    reverse_ending: [
      'Plant a sneaky clue right now that explains how the story reaches that wild ending!',
      'Ask: what unexpected mistake leads your characters one step closer to the finale?',
    ],
    free: [
      'Invent a quirky sidekick or secret rule for this world that changes how problems get solved!',
      'Add a short burst of spoken dialogue to reveal what your character really wants!',
    ],
    drawing: [
      'Describe the colors, shapes, and expressions in the scene as if painting a picture for the reader!',
      'Zoom in on the single most dramatic moment you would draw on the book cover!',
    ],
    acting: [
      'Write a lively line of dialogue with a clear emotion—whispered, shouted, or gasped on stage!',
      'Add a big physical action (freezing, leaping, tiptoeing) that an actor can perform right away!',
    ],
  }
  const modePool = modeSparkMap[modeId]
  candidates.push(modePool[rotation % modePool.length])

  const levelCraftPool: Record<CefrLevel, string[]> = {
    A1: [
      'Try starting your next sentence with "Suddenly, ..." or "Then, ..." to keep the story moving!',
      'Add one sentence telling how your character feels and WHY ("She was happy because...").',
      'Use two describing words (colors, sizes, or sounds) so the reader can picture your hero!',
      'End with a fun surprise where your hero learns or discovers something new!',
    ],
    A2: [
      'Connect your next event with "because", "so", or "when" to show cause and effect!',
      'Add a short line of dialogue ("Watch out!" he whispered) to make the scene come alive!',
      'Show a character feeling surprised or nervous through what their hands, eyes, or voice do!',
      'Bring back an object from earlier so it helps solve the problem in a clever way!',
    ],
    B1: [
      'Use a contrast connector like "However," or "Although..." to introduce a clever complication!',
      'Show tension through dialogue—let two characters disagree about what to do next!',
      'Layer two senses (sound + sight, or touch + smell) into your next paragraph!',
      'Wrap up with an ending that echoes your opening image in a fresh, unexpected way!',
    ],
    B2: [
      'Deepen the subtext: show what a character is hiding through a tiny gesture or pause in dialogue!',
      'Vary your sentence rhythm—follow a lush, descriptive sentence with a sharp, four-word punch!',
      'Use a cohesive transition ("Meanwhile,", "Nevertheless,", "Despite...") to weave two plot threads together!',
      'Craft an ending with an ironic or resonant twist that makes the reader rethink the opening!',
    ],
  }
  const craftList = levelCraftPool[level]
  for (let i = 0; i < craftList.length; i++) {
    candidates.push(craftList[(rotation + i) % craftList.length])
  }

  // Deduplicate and select 3 distinct sparks
  const uniqueSparks: string[] = []
  for (const spark of candidates) {
    if (!uniqueSparks.includes(spark)) {
      uniqueSparks.push(spark)
    }
    if (uniqueSparks.length === 3) break
  }

  // Level-aware, rotating encouragement
  const cfg = CEFR_LEVELS[level]
  const encouragementPool =
    wordCount < 15
      ? [
          `Every legendary ${cfg.label} story begins with one bold sentence—you've got this!`,
          `The Imaginarium gears are spinning! Pick one spark below and let your imagination sprint.`,
          `No need to be perfect on line one—just follow the fun and see where your cards lead!`,
        ]
      : unusedCards.length > 0
      ? [
          `You're already ${wordCount} words in! Weave in ${unusedCards.length} remaining card${unusedCards.length === 1 ? '' : 's'} to unlock Deck Master glory.`,
          `Great momentum at ${wordCount} words! Drop one of your waiting cards into the very next beat.`,
          `Awesome storyteller energy! Your world is alive—now let your remaining card shake things up.`,
        ]
      : [
          `Whoa—you've woven in your cards and reached ${wordCount} words! Now polish the magic and sensory details.`,
          `Brilliant progress, ${cfg.label}! Your deck is active—push the twist or craft an unforgettable finale!`,
          `You're in the storyteller zone! Use one of these sparks to turn a great draft into a medal-winning tale.`,
        ]

  return {
    sparks: uniqueSparks,
    encouragement: encouragementPool[rotation % encouragementPool.length],
  }
}

// ---------------------------------------------------------------------------
// 5. Full 7-Category CEFR-Calibrated Story Evaluation
// ---------------------------------------------------------------------------

function makeCategoryEval(
  id: EvaluationCategoryId,
  stars: 1 | 2 | 3 | 4 | 5,
  summary: string,
  tip: string
): CategoryEvaluation {
  const meta = CATEGORY_META[id]
  return {
    id: meta.id,
    label: meta.label,
    medalName: meta.medalName,
    medalEmoji: meta.medalEmoji,
    stars,
    earnedMedal: stars === 5,
    summary,
    tip,
  }
}

export function evaluateStoryLocally(params: EvaluateStoryParams): StoryEvaluation {
  const { storyText, title, selectedCards, modeId, level, genres = [] } = params
  const cfg = CEFR_LEVELS[level]
  const trimmed = storyText.trim()
  const words = extractWords(trimmed)
  const wordCount = words.length
  const lowerWords = words.map((w) => w.toLowerCase())
  const uniqueWords = new Set(lowerWords)
  const uniqueWordRatio =
    wordCount > 0 ? Math.round((uniqueWords.size / wordCount) * 100) / 100 : 0

  const sentences = splitSentences(trimmed)
  const sentenceCount = sentences.length
  const newWordsSinceLastCard = countNewWordsSinceLastCard(trimmed, selectedCards)
  const cardChecks = checkCardUsage(trimmed, selectedCards)
  const analysis = analyzeGrammarAndSense(trimmed, level, selectedCards)
  const normalizedLower = normalizeForPhraseMatch(trimmed)

  const hasCleanTitle =
    title.trim().length >= 2 &&
    !/^(untitled|my story|story|test|asdf)$/i.test(title.trim())

  // -------------------------------------------------------------------------
  // Category 1: Card Mastery (Deck Master 🃏)
  // -------------------------------------------------------------------------
  let cardMasteryStars: 1 | 2 | 3 | 4 | 5 = 1
  let cardSummary = ''
  let cardTip = ''

  if (selectedCards.length === 0) {
    const progress = wordCount / cfg.targetWords
    cardMasteryStars =
      wordCount < 10 ? 1 : progress >= 1 ? 5 : progress >= 0.75 ? 4 : progress >= 0.45 ? 3 : 2
    cardSummary =
      wordCount >= cfg.targetWords
        ? 'Free-write mode mastered—you built a full story from your own creative spark!'
        : 'Free-write mode active—build out your premise with rich scenes and twists.'
    cardTip =
      cardMasteryStars === 5
        ? 'Try drawing a surprise Plot Twist or Phrase card next time for an extra challenge!'
        : `Aim for around ${cfg.targetWords} words for ${level}, or draw a card from the deck for inspiration.`
  } else {
    const detectedCount = cardChecks.filter((c) => c.detected).length
    const totalCards = cardChecks.length
    const usageRatio = detectedCount / totalCards

    const phraseChecks = cardChecks.filter((c) => c.category === 'phrases')
    const missedExactPhrases = phraseChecks.filter((c) => !c.exactMatch)

    const firstPersonStarter = selectedCards.find(
      (sc) => sc.category === 'starters' && sc.card.voice === 'first_person'
    )
    const voiceHonored = !firstPersonStarter || hasFirstPersonVoice(trimmed)

    let cardScore = usageRatio * 82
    if (missedExactPhrases.length === 0) {
      cardScore += 10
    } else {
      cardScore -= missedExactPhrases.length * 8
    }
    if (voiceHonored) {
      cardScore += 8
    } else {
      cardScore -= 12
    }
    if (wordCount < Math.min(20, cfg.targetWords * 0.5)) {
      cardScore = Math.min(cardScore, 55)
    }

    cardMasteryStars = wordCount === 0 ? 1 : scoreToStars(cardScore)
    // Require all cards used & exact phrases & voice honored for the 5-star Deck Master medal
    if (
      cardMasteryStars === 5 &&
      (detectedCount < totalCards || missedExactPhrases.length > 0 || !voiceHonored)
    ) {
      cardMasteryStars = 4
    }

    const firstMissing = cardChecks.find((c) => !c.detected)
    if (detectedCount === totalCards && missedExactPhrases.length === 0 && voiceHonored) {
      cardSummary = `All ${totalCards} of ${totalCards} cards seamlessly woven into your story!`
      cardTip =
        cardMasteryStars === 5
          ? 'Deck Master unlocked! Roll the Story Die for a bonus card if you want to push even further.'
          : 'Write a bit more original action around your cards to earn the full 5-star Deck Master medal.'
    } else if (!voiceHonored) {
      cardSummary = `${detectedCount}/${totalCards} cards spotted, but your first-person starter needs "I" / "my" voice.`
      cardTip = 'Keep the starter’s first-person voice by telling the story with "I", "me", and "my".'
    } else if (missedExactPhrases.length > 0) {
      cardSummary = `${detectedCount}/${totalCards} cards detected—check exact wording on your Phrase card!`
      cardTip = `Phrase cards must appear word-for-word: "${missedExactPhrases[0].label}".`
    } else {
      cardSummary = `${detectedCount} of ${totalCards} drawn cards appear in your story so far.`
      cardTip = firstMissing
        ? firstMissing.note
        : 'Keep expanding your scenes so every card plays a meaningful role!'
    }
  }

  // -------------------------------------------------------------------------
  // Category 2: Story Sense & Flow (Plot Architect 🧭)
  // -------------------------------------------------------------------------
  const storySenseStars = wordCount < 6 ? 1 : scoreToStars(analysis.senseScore)
  const storySenseTip = analysis.hasLazyDeathEnding
    ? 'Replace the sudden death ending with a clever rescue, twist, or surprising discovery!'
    : analysis.connectorCount < cfg.minConnectors
    ? `Add at least ${cfg.minConnectors - analysis.connectorCount} more connector${cfg.minConnectors - analysis.connectorCount === 1 ? '' : 's'} (like "because", "suddenly", "however", or "finally").`
    : sentenceCount < cfg.targetSentences
    ? `Add ${cfg.targetSentences - sentenceCount} more sentence${cfg.targetSentences - sentenceCount === 1 ? '' : 's'} to give your plot a full beginning, middle, and ending.`
    : storySenseStars === 5
    ? 'Plot Architect earned! Your pacing and transitions carry the reader smoothly from start to finish.'
    : 'Strengthen your closing beat so the ending echoes your opening challenge.'

  // -------------------------------------------------------------------------
  // Category 3: Grammar & Accuracy (Grammar Guardian 🛡️)
  // -------------------------------------------------------------------------
  const grammarStars = wordCount < 6 ? 1 : scoreToStars(analysis.grammarScore)
  const gmIssues = analysis.issues.filter(
    (i) => i.kind === 'grammar' || i.kind === 'mechanics'
  )
  const grammarSummary =
    wordCount < 6
      ? 'Write a few complete sentences to check your grammar and punctuation.'
      : gmIssues.length === 0
      ? `Super clean English for ${level}—zero grammar or mechanics slips detected!`
      : `Good clarity overall, with ${gmIssues.length} quick grammar/mechanics fix${gmIssues.length === 1 ? '' : 'es'} spotted below.`
  const grammarTip =
    gmIssues.length > 0
      ? `Quick win: change "${gmIssues[0].excerpt}" → "${gmIssues[0].suggestion}".`
      : wordCount < cfg.targetWords * 0.75
      ? `Keep this clean accuracy going to around ${cfg.targetWords} words to unlock the Grammar Guardian medal!`
      : 'Grammar Guardian earned! Your sentences are crisp, accurate, and ready to publish.'

  // -------------------------------------------------------------------------
  // Category 4: Vocabulary Spark (Word Alchemist ✨)
  // -------------------------------------------------------------------------
  const vividHits = new Set(lowerWords.filter((w) => VIVID_VOCABULARY.has(w))).size
  const richLengthWords = new Set(
    lowerWords.filter((w) => w.length >= 7 && !STOPWORDS.has(w))
  ).size
  const genreHitCount = genres.reduce((acc, g) => {
    const kws = GENRE_KEYWORDS[g] ?? []
    return acc + kws.filter((kw) => storyContainsStem(lowerWords, kw)).length
  }, 0)

  const expectedVividByLevel: Record<CefrLevel, number> = { A1: 2, A2: 4, B1: 6, B2: 9 }
  const expectedRichByLevel: Record<CefrLevel, number> = { A1: 2, A2: 5, B1: 9, B2: 14 }

  const ratioFactor = Math.min(1, uniqueWordRatio / Math.max(0.35, cfg.minUniqueRatio))
  const vividFactor = Math.min(1, vividHits / expectedVividByLevel[level])
  const richFactor = Math.min(1, richLengthWords / expectedRichByLevel[level])
  const lengthGateVocab = Math.min(1, wordCount / Math.max(18, cfg.targetWords * 0.7))
  const genreBonus = genres.length > 0 ? Math.min(10, genreHitCount * 3) : 5

  const vocabScore = Math.round(
    (ratioFactor * 38 + vividFactor * 30 + richFactor * 22 + genreBonus) *
      (0.35 + 0.65 * lengthGateVocab)
  )
  const vocabStars = wordCount < 6 ? 1 : scoreToStars(vocabScore)
  const vocabSummary =
    wordCount < 6
      ? 'Start writing to discover your vocabulary variety and word magic!'
      : vocabStars >= 4
      ? `Rich word palette (${Math.round(uniqueWordRatio * 100)}% unique words, ${vividHits} expressive word${vividHits === 1 ? '' : 's'})!`
      : `Clear everyday words (${Math.round(uniqueWordRatio * 100)}% unique)—ready for a few sparkling upgrades.`
  const vocabTip =
    vocabStars === 5
      ? 'Word Alchemist unlocked! Your vocabulary paints vivid, original scenes.'
      : level === 'A1' || level === 'A2'
      ? 'Swap plain words ("big", "nice", "went") for livelier ones ("enormous", "magical", "rushed", "whispered").'
      : 'Elevate your prose with precise verbs ("clutched", "flickered", "realized") and atmospheric adjectives.'

  // -------------------------------------------------------------------------
  // Category 5: Imagination & Twists (Twist Weaver ⚡)
  // -------------------------------------------------------------------------
  const twistHits = TWIST_AND_IMAGINATION_SIGNALS.filter((sig) =>
    normalizedLower.includes(sig)
  ).length
  const hasTwistCard = selectedCards.some((sc) => sc.category === 'plot_twists')
  const twistCardUsed = cardChecks.some(
    (c) => c.category === 'plot_twists' && c.detected
  )
  const expectedTwistsByLevel: Record<CefrLevel, number> = { A1: 2, A2: 3, B1: 4, B2: 5 }
  const twistSignalFactor = Math.min(1, twistHits / expectedTwistsByLevel[level])
  const lengthGateImag = Math.min(1, wordCount / Math.max(20, cfg.targetWords * 0.75))

  let imagScore =
    twistSignalFactor * 52 +
    (hasTwistCard ? (twistCardUsed ? 20 : 4) : 14) +
    (hasCleanTitle ? 12 : 3) +
    (genreHitCount > 0 ? 10 : 4) +
    (newWordsSinceLastCard >= 10 || wordCount >= cfg.targetWords * 0.8 ? 8 : 3)

  imagScore *= 0.35 + 0.65 * lengthGateImag
  if (analysis.hasLazyDeathEnding) {
    imagScore = Math.min(imagScore - 22, 54)
  }
  const imaginationStars = wordCount < 6 ? 1 : scoreToStars(Math.round(imagScore))
  const imaginationSummary =
    analysis.hasLazyDeathEnding
      ? 'Creative ideas in the middle, but the death ending cuts the imagination short.'
      : imaginationStars >= 4
      ? 'Inventive twists and playful surprises keep the reader hooked!'
      : 'Fun core idea—push the unexpected even further!'
  const imaginationTip = analysis.hasLazyDeathEnding
    ? 'Let your characters outsmart the danger or transform the situation instead of dying!'
    : hasTwistCard && !twistCardUsed
    ? 'Unleash your Plot Twist card to flip the story in an unforgettable direction!'
    : imaginationStars === 5
    ? 'Twist Weaver unlocked! Nobody saw those imaginative turns coming.'
    : 'Add one unexpected turn—an object that transforms, a secret revealed, or a surprise ally!'

  // -------------------------------------------------------------------------
  // Category 6: Show, Don't Tell (Scene Painter 🎨)
  // -------------------------------------------------------------------------
  const sensoryHits = new Set(
    lowerWords.filter((w) => SENSORY_AND_SHOW_WORDS.has(w))
  ).size
  const hasCausalExplanation = /\b(?:because|since|so\s+that|made\s+(?:him|her|me|them|us)|which\s+made)\b/i.test(
    trimmed
  )
  const hasStateCard = selectedCards.some((sc) => sc.category === 'states')
  const stateCardUsed = cardChecks.some((c) => c.category === 'states' && c.detected)

  const expectedSensoryByLevel: Record<CefrLevel, number> = { A1: 2, A2: 4, B1: 6, B2: 9 }
  const sensoryFactor = Math.min(1, sensoryHits / expectedSensoryByLevel[level])
  const lengthGateShow = Math.min(1, wordCount / Math.max(18, cfg.targetWords * 0.7))

  let showScore =
    sensoryFactor * 60 +
    (hasCausalExplanation ? 16 : 4) +
    (analysis.hasDialogue ? 12 : 4) +
    (hasStateCard ? (stateCardUsed ? 12 : 2) : 10)
  showScore *= 0.35 + 0.65 * lengthGateShow

  const showStars = wordCount < 6 ? 1 : scoreToStars(Math.round(showScore))
  const showSummary =
    wordCount < 6
      ? 'Paint the scene with sights, sounds, and character actions!'
      : showStars >= 4
      ? `Vivid scene-painting—${sensoryHits} sensory and action details let readers feel the moment!`
      : `We can follow the events—now help readers see, hear, and feel the scene (${sensoryHits} sensory clue${sensoryHits === 1 ? '' : 's'} so far).`
  const showTip =
    showStars === 5
      ? 'Scene Painter earned! Your readers can see and hear every moment like a movie.'
      : hasStateCard && !stateCardUsed
      ? 'Show your Feeling/State card through body language and explain WHY the character feels that way!'
      : 'Instead of just saying "he was scared", show it: "his hands trembled as a cold shadow crept across the wall."'

  // -------------------------------------------------------------------------
  // Category 7: Voice & Style (Master Storyteller 🪶)
  // -------------------------------------------------------------------------
  const sentenceWordCounts = sentences.map((s) => countWords(s))
  const avgSentenceLen =
    sentenceCount > 0
      ? sentenceWordCounts.reduce((a, b) => a + b, 0) / sentenceCount
      : 0
  const sentenceVariance =
    sentenceCount >= 3
      ? Math.sqrt(
          sentenceWordCounts.reduce(
            (sum, len) => sum + Math.pow(len - avgSentenceLen, 2),
            0
          ) / sentenceCount
        )
      : 0

  const hasExpressivePunct = /[!?]/.test(trimmed) && !/[!?]{4,}/.test(trimmed)
  const hasRepetitiveStarterIssue = analysis.issues.some((i) =>
    i.excerpt.startsWith('Repeated "')
  )
  const firstPersonStarterCard = selectedCards.find(
    (sc) => sc.category === 'starters' && sc.card.voice === 'first_person'
  )
  const voiceConsistent = !firstPersonStarterCard || hasFirstPersonVoice(trimmed)

  const rhythmScore =
    sentenceCount < 2
      ? 5
      : Math.min(20, Math.round((sentenceVariance / 3.5) * 16 + (avgSentenceLen >= cfg.expectedAvgSentenceWords * 0.6 ? 6 : 2)))
  const lengthGateVoice = Math.min(1, wordCount / Math.max(18, cfg.targetWords * 0.7))

  let voiceScore =
    (hasCleanTitle ? 22 : 4) +
    (analysis.hasDialogue ? 22 : level === 'A1' ? 14 : 7) +
    rhythmScore +
    (hasExpressivePunct ? 12 : 5) +
    (voiceConsistent ? 14 : 2) +
    (hasRepetitiveStarterIssue ? -10 : 10)
  voiceScore *= 0.35 + 0.65 * lengthGateVoice

  const voiceStars = wordCount < 6 ? 1 : scoreToStars(Math.round(voiceScore))
  const voiceSummary =
    wordCount < 6
      ? 'Give your story a catchy title and let your narrator voice shine!'
      : voiceStars >= 4
      ? `Confident storyteller voice${hasCleanTitle ? ` with a great title ("${title.trim()}")` : ''} and lively pacing!`
      : `${hasCleanTitle ? `Nice title ("${title.trim()}")` : 'Remember to add a memorable title'}—keep shaping your narrator's rhythm and flair.`
  const voiceTip = !hasCleanTitle
    ? 'Every Imaginarium story needs a title! Invent a catchy one that hints at your adventure.'
    : !voiceConsistent
    ? 'Keep your narrator voice consistent—match the "I / my" voice of your Starter card!'
    : !analysis.hasDialogue && (level === 'B1' || level === 'B2')
    ? 'Add a crisp line of dialogue in quotation marks to give your characters unforgettable voices!'
    : voiceStars === 5
    ? 'Master Storyteller earned! Your title, rhythm, and voice feel like a real published book.'
    : 'Mix short, punchy sentences with longer descriptive ones and add expressive dialogue!'

  // Assemble all 7 categories in exact canonical order
  const categories: CategoryEvaluation[] = [
    makeCategoryEval('card_mastery', cardMasteryStars, cardSummary, cardTip),
    makeCategoryEval('story_sense', storySenseStars, analysis.senseSummary, storySenseTip),
    makeCategoryEval('grammar_accuracy', grammarStars, grammarSummary, grammarTip),
    makeCategoryEval('vocabulary_spark', vocabStars, vocabSummary, vocabTip),
    makeCategoryEval('imagination_twists', imaginationStars, imaginationSummary, imaginationTip),
    makeCategoryEval('show_dont_tell', showStars, showSummary, showTip),
    makeCategoryEval('voice_style', voiceStars, voiceSummary, voiceTip),
  ]

  const totalStars = categories.reduce((sum, c) => sum + c.stars, 0)
  const overallStars = Math.round((totalStars / categories.length) * 10) / 10
  const totalMedals = categories.filter((c) => c.earnedMedal).length

  const { sparks: nextSparks } = generateLocalSparks({
    storyText,
    selectedCards,
    modeId,
    level,
    genres,
  })

  // Personalized TeacherDan encouragement
  let encouragement = ''
  if (wordCount < 10) {
    encouragement = `Welcome to the Imaginarium, ${cfg.label}! Write your first few sentences and hit Check Story to watch your stars and medals light up.`
  } else if (totalMedals >= 5) {
    encouragement = `SPECTACULAR work! You earned ${totalMedals} of 7 Imaginarium Medals at ${level} (${overallStars}★)—this story belongs in the Hall of Tales!`
  } else if (totalMedals >= 2 || overallStars >= 4.0) {
    encouragement = `Bravo, storyteller! You're shining at ${overallStars}★ with ${totalMedals} medal${totalMedals === 1 ? '' : 's'} at ${level}—a couple of small tweaks could unlock even more gold!`
  } else if (overallStars >= 3.0) {
    encouragement = `Great effort at ${level} (${overallStars}★)! Your imagination is already rolling—try one or two tips below to level up your next draft.`
  } else {
    encouragement = `Awesome start! Every great author builds a story step by step—use the sparks below to grow your adventure and watch your stars climb!`
  }

  return {
    level,
    overallStars,
    totalMedals,
    categories,
    cardChecks,
    grammarIssues: analysis.issues,
    wordCount,
    sentenceCount,
    uniqueWordRatio,
    newWordsSinceLastCard,
    senseSummary: analysis.senseSummary,
    encouragement,
    nextSparks,
    source: 'local',
    evaluatedAt: new Date().toISOString(),
  }
}

// Re-export clampStars helper for service-layer AI response validation
export { clampStars }
