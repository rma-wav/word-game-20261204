// LETTERLINK — the word list and the chain search. Every word is a common
// English word, 4 to 8 letters, lowercase a-z. The list is the game's whole
// vocabulary: a guess counts only if it is in this list, unused, and starts
// with the chain letter (or any letter on a free-letter link).
export const WORDS = [
  // a
  'apple', 'anchor', 'amber', 'animal', 'answer', 'april', 'artist', 'arrow',
  'autumn', 'alive', 'alone', 'alarm',
  // b
  'banana', 'basket', 'beach', 'blanket', 'blossom', 'border', 'borrow',
  'brave', 'breeze', 'bridge', 'bright', 'butter',
  // c
  'candle', 'castle', 'cheese', 'cherry', 'circle', 'clever', 'climate',
  'cloud', 'coffee', 'copper', 'corner', 'courage',
  // d
  'dancer', 'danger', 'desert', 'dinner', 'doctor', 'dollar', 'dolphin',
  'dragon', 'dream', 'dress', 'drink', 'driver',
  // e
  'eagle', 'earth', 'easel', 'echo', 'elbow', 'ember', 'engine', 'enjoy',
  'enter', 'escape',
  // f
  'falcon', 'family', 'farmer', 'feather', 'fence', 'fever', 'field',
  'finger', 'fire', 'flower', 'forest', 'friend',
  // g
  'garden', 'gather', 'gentle', 'giant', 'gift', 'ginger', 'glacier',
  'glass', 'globe', 'golden', 'grape', 'grass',
  // h
  'habit', 'hammer', 'harbor', 'harvest', 'haven', 'heart', 'heaven',
  'helmet', 'hero', 'hidden', 'honey',
  // i
  'icon', 'idea', 'idle', 'image', 'impact', 'inch', 'indoor', 'invite',
  // j
  'jacket', 'jazz', 'jelly', 'jewel', 'join', 'joke', 'jump', 'jungle',
  // k
  'kayak', 'keen', 'keep', 'kettle', 'kidney', 'kind', 'king', 'kite',
  'kitten', 'knife',
  // l
  'ladder', 'lady', 'lake', 'lamp', 'lantern', 'laptop', 'laugh', 'leaf',
  'lemon', 'lesson', 'letter', 'lion',
  // m
  'magic', 'magnet', 'mango', 'marble', 'market', 'master', 'match',
  'meadow', 'medal', 'melody', 'memory', 'mentor',
  // n
  'narrow', 'nation', 'nature', 'needle', 'neighbor', 'nest', 'never',
  'night', 'noble', 'north',
  // o
  'ocean', 'olive', 'onion', 'open', 'orange', 'orbit', 'orchard',
  'origin', 'ostrich', 'oven',
  // p
  'paint', 'palace', 'paper', 'parade', 'parent', 'park', 'party', 'pasta',
  'path', 'peach', 'pearl', 'pencil',
  // q
  'quality', 'queen', 'question', 'quick', 'quiet', 'quiz',
  // r
  'rabbit', 'radio', 'rainbow', 'random', 'range', 'rapid', 'raven',
  'reach', 'reader', 'ready', 'reason', 'river',
  // s
  'saddle', 'sailor', 'salad', 'salmon', 'salt', 'sand', 'scale', 'school',
  'science', 'season', 'secret', 'seed',
  // t
  'table', 'talent', 'talk', 'tank', 'tape', 'target', 'teach', 'team',
  'temple', 'tennis', 'tent', 'tiger',
  // u
  'uncle', 'under', 'union', 'unique', 'unit', 'united', 'universe',
  'update',
  // v
  'valley', 'value', 'vapor', 'vary', 'velvet', 'venture', 'victory',
  'village',
  // w
  'wagon', 'wait', 'walk', 'wall', 'wander', 'warm', 'water', 'wave',
  'wealth', 'weather',
  // x
  'xray', 'xenon',
  // y
  'yarn', 'year', 'yellow', 'yoga', 'young', 'youth',
  // z
  'zebra', 'zero', 'zone', 'zoom',
];

// Start words: each ends in a letter with many followers, so link 1 is fair.
export const STARTERS = [
  'apple', 'banana', 'candle', 'garden', 'harbor', 'lemon', 'river',
  'tiger', 'ocean', 'valley', 'anchor', 'castle', 'doctor', 'eagle',
  'falcon', 'golden', 'hammer', 'jungle', 'lantern', 'magnet', 'orange',
  'pencil', 'rabbit', 'saddle', 'table', 'velvet', 'water', 'yellow',
];

export const WORD_SET = new Set(WORDS);

export function isKnownWord(word) {
  return WORD_SET.has(word);
}

/** Unused words starting with `letter`, in list order (deterministic). */
export function candidatesFor(letter, used) {
  return WORDS.filter((w) => w[0] === letter && !used.has(w));
}

/**
 * Find a chain of `depth` words: the first starts with `letter`, each next
 * starts with the previous word's last letter, none reused. Depth-first,
 * list order, so the answer is deterministic. Returns the words, or null.
 */
export function findChain(letter, used, depth) {
  if (depth <= 0) return [];
  for (const word of candidatesFor(letter, used)) {
    const nextUsed = new Set(used);
    nextUsed.add(word);
    const rest = findChain(word[word.length - 1], nextUsed, depth - 1);
    if (rest !== null) return [word, ...rest];
  }
  return null;
}
