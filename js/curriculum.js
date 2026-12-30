/* =========================================================
   Keycraft.Curriculum — Structured basics-to-expert lessons,
   offline word banks, prose, code, and adaptive drill generator
   ========================================================= */
(function (root) {
  'use strict';

  var STAGES = [
    { id: 1, name: 'Basics', subtitle: 'Home row anchors, posture & finger memory', milestoneTip: 'Keep your fingers lightly curved over A S D F and J K L ;. Always feel the F and J bumps without looking down.' },
    { id: 2, name: 'Alphabet', subtitle: 'Top and bottom rows for all 26 letters', milestoneTip: 'Move only the reaching finger — keep the other fingers anchored lightly near the home row and spring right back.' },
    { id: 3, name: 'Shifts & Symbols', subtitle: 'Opposite-hand capitals, punctuation, numbers & brackets', milestoneTip: 'Rule of thumb: hold Shift with the OPPOSITE hand of the key you are capitalizing or shifting.' },
    { id: 4, name: 'Fluency', subtitle: 'High-frequency words, bigrams, rhythm & endurance', milestoneTip: 'Begin reading one word ahead of your cursor. Group common pairs like th, he, in, and -ing into single fluid motions.' },
    { id: 5, name: 'Advanced', subtitle: 'Pangrams, tricky spelling, editorial prose & accuracy sprints', milestoneTip: 'Slow down by 5% on tricky transitions. Smooth 98% accuracy always beats fast frantic typing with backspaces.' },
    { id: 6, name: 'Code & Expert', subtitle: 'JavaScript, Python, CLI, data formats & grand mastery', milestoneTip: 'Give your right pinky dedicated practice on brackets, colons, equals, and Enter — return home right after each symbol.' }
  ];

  var BADGES = [
    { id: 'first_run', name: 'First Steps', desc: 'Complete your first typing session', symbol: '★' },
    { id: 'perfect_run', name: 'Flawless', desc: 'Finish a 30+ char run at 100% accuracy', symbol: '◆' },
    { id: 'three_star', name: 'Gold Standard', desc: 'Earn 3 stars on any lesson', symbol: '✦' },
    { id: 'combo_30', name: 'Flow State', desc: 'Hit a 30-character error-free streak', symbol: '⚡' },
    { id: 'combo_60', name: 'Unstoppable', desc: 'Hit a 60-character error-free streak', symbol: '🔥' },
    { id: 'speed_40', name: 'Cruising', desc: 'Reach 40+ WPM on a 40+ char run', symbol: '»' },
    { id: 'speed_65', name: 'Velocity', desc: 'Reach 65+ WPM on a 40+ char run', symbol: '▲' },
    { id: 'stage_1_clear', name: 'Home Row Hero', desc: 'Pass all 6 Stage 1 lessons', symbol: '⌂' },
    { id: 'stage_2_clear', name: 'Alphabet Master', desc: 'Pass all 8 Stage 2 lessons', symbol: 'A' },
    { id: 'code_wrangler', name: 'Code Wrangler', desc: 'Pass any Stage 6 developer lesson', symbol: '{}' },
    { id: 'streak_3', name: 'Consistent', desc: 'Practice 3 days in a row', symbol: '●' },
    { id: 'chars_5k', name: 'Marathoner', desc: 'Type 5,000 total characters', symbol: '∞' },
    { id: 'arcade_rookie', name: 'Rain Catcher', desc: 'Score 500+ in Word Rain', symbol: '☂' },
    { id: 'wave_rider', name: 'Wave Rider', desc: 'Reach Wave 5 in Word Rain', symbol: '≈' },
    { id: 'code_lab_5', name: 'MERN Apprentice', desc: 'Master 5 Code Lab challenges', symbol: '<>' },
    { id: 'code_lab_15', name: 'Full-Stack Builder', desc: 'Master 15 Code Lab challenges', symbol: '▲' },
    { id: 'code_lab_streak_10', name: '10x Dev Streak', desc: 'Solve 10 Code Lab items in a row', symbol: '⚡' }
  ];

  // Note: Stages 1 and 2 strictly use ONLY keys introduced up to that lesson.
  var LESSONS = [
    // ---------- STAGE 1: BASICS (HOME ROW) ----------
    {
      id: 's1-1', stage: 1, title: 'Home Row Anchors',
      desc: 'Feel the raised bumps on F and J. Keep index and middle fingers relaxed.',
      keys: ['f', 'j', 'd', 'k'], targetWpm: 15, targetAcc: 94,
      text: 'fff jjj ddd kkk fff jjj ddd kkk fj fj dk dk ff jj dd kk fjd kdf jfk dkj fjdk jfkd dkjf kfdj fff ddd jjj kkk fjdj kdfk jfkd dfjk'
    },
    {
      id: 's1-2', stage: 1, title: 'Ring & Pinky Home Keys',
      desc: 'Add A, S, L, and semicolon. Let outer fingers tap gently without twisting your wrists.',
      keys: ['a', 's', 'l', ';'], targetWpm: 16, targetAcc: 94,
      text: 'aaa sss lll ;;; as as l; l; asdf jkl; fdsa ;lkj ask las lad sad all fall lass dad jad sal a; sl dk fj asdf ;lkj fdsa jkl; as;l'
    },
    {
      id: 's1-3', stage: 1, title: 'Full Home Row Flow',
      desc: 'Link all eight resting keys in smooth, even beats.',
      keys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'], targetWpm: 18, targetAcc: 95,
      text: 'asdf jkl; fdsa ;lkj sad lad fad dad ask all fall salad flask lass; a lad; a sad dad; all salads; ask dad; a fall flask; dad asks all;'
    },
    {
      id: 's1-4', stage: 1, title: 'Inner Reaches: G & H',
      desc: 'Stretch index fingers slightly inward for G (left) and H (right), then return to F and J.',
      keys: ['g', 'h'], targetWpm: 18, targetAcc: 94,
      text: 'fgf jhj fgf jhj gfg hjh hag gag jag lag had has half gall hall dash gash hash sash flash slash glad flags glass shall shag gh fg hj'
    },
    {
      id: 's1-5', stage: 1, title: 'Home Row Real Words',
      desc: 'Build word recognition strictly on the home row before moving outward.',
      keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'], targetWpm: 22, targetAcc: 95,
      text: 'glad half dash flask shall glass flags asks falls adds lads dads salad slash gash hall gall lag gag hag sad ash had has fall all'
    },
    {
      id: 's1-6', stage: 1, title: 'Home Row Checkpoint',
      desc: 'Smooth rhythm check with semicolon breaks and full home-row phrases.',
      keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'], targetWpm: 24, targetAcc: 96,
      text: 'a glad lad had a half flask; dad asks a lass; all flags fall; a flash dash; half a salad; glad dads gas; shall dad add a glass;'
    },

    // ---------- STAGE 2: ALPHABET (TOP & BOTTOM ROWS) ----------
    {
      id: 's2-1', stage: 2, title: 'Top Row Left: E, R & T',
      desc: 'Reach up from D to E, and from F to R and T. Return to home row after each word.',
      keys: ['e', 'r', 't'], targetWpm: 20, targetAcc: 94,
      text: 'ded frf ftf ded frf ftf red fed set let get jet let tree free deer fear tear star start great treat earth heart leader later after'
    },
    {
      id: 's2-2', stage: 2, title: 'Top Row Outer Left: Q & W',
      desc: 'Left pinky reaches Q; left ring reaches W. Keep your elbow still.',
      keys: ['q', 'w'], targetWpm: 20, targetAcc: 94,
      text: 'aqa sws qaq wsw was saw raw law jaw war jar wear weak walk wake water sweet wheat west rest swat draw raft wage wart qat qas faq qa ws'
    },
    {
      id: 's2-3', stage: 2, title: 'Top Row Right: U, I & O',
      desc: 'Right index reaches U, middle reaches I, ring reaches O.',
      keys: ['u', 'i', 'o'], targetWpm: 22, targetAcc: 94,
      text: 'juj kik lol juj kik lol our out oil old owl oat aid air ask art sit fit lit hit kit dog log fog hot lot got tool fool look took'
    },
    {
      id: 's2-4', stage: 2, title: 'Top Row Outer Right: Y & P',
      desc: 'Right index stretches to Y; right pinky taps P lightly.',
      keys: ['y', 'p'], targetWpm: 22, targetAcc: 94,
      text: 'jyj ;p; jyj ;p; pay day say lay way hay joy toy key try dry fry spy sky ply tip top pop tap lap sap lap yap play stay pray reply'
    },
    {
      id: 's2-5', stage: 2, title: 'Home & Top Row Words',
      desc: 'Flow through everyday words using both home and top rows together.',
      keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], targetWpm: 26, targetAcc: 95,
      text: 'quiet water keeps the steady heart ready; people walk past tall trees toward early light; follow your path step at step with ease;'
    },
    {
      id: 's2-6', stage: 2, title: 'Bottom Row Left: C, V, B, Z & X',
      desc: 'Curl left fingers downward cleanly without sliding your palms off position.',
      keys: ['c', 'v', 'b', 'z', 'x'], targetWpm: 22, targetAcc: 93,
      text: 'dcd fvf fbf aza sxs cab tab lab bad bed bat bit box fox fix six wax tax act fact cave wave save brave clever breeze puzzle exact'
    },
    {
      id: 's2-7', stage: 2, title: 'Bottom Row Right: N, M, Comma, Period & Slash',
      desc: 'Complete the alphabet with N, M, and the three right-hand bottom punctuation keys.',
      keys: ['n', 'm', ',', '.', '/'], targetWpm: 24, targetAcc: 94,
      text: 'jnj jmj k,k l.l ;/; man men map mat nap pan pin tin win min fin can ran van sum gum hum sun run fun moon, noon, rain. train/plane.'
    },
    {
      id: 's2-8', stage: 2, title: 'Full Alphabet Checkpoint',
      desc: 'All 26 letters together in calm, natural rhythm.',
      keys: ['a-z', ',', '.', '/'], targetWpm: 28, targetAcc: 95,
      text: 'quick brown fox jumps over lazy dog. pack my box with five dozen liquor jugs. calm hands move smoothly from row to row, finding every key without looking down.'
    },

    // ---------- STAGE 3: SHIFTS, PUNCTUATION, NUMBERS & SYMBOLS ----------
    {
      id: 's3-1', stage: 3, title: 'Opposite-Hand Shift Keys',
      desc: 'Left-hand capitals use Right Shift; right-hand capitals use Left Shift.',
      keys: ['L-Shift', 'R-Shift'], targetWpm: 26, targetAcc: 95,
      text: 'Alice Bob Clara David Elena Frank Grace Henry Isaac Julia Kevin Laura Mason Nora Oscar Paula Quinn Ryan Sofia Thomas Uma Victor Wendy Xavier Yara Zara. Practice Every Capital With Care.'
    },
    {
      id: 's3-2', stage: 3, title: 'Core Punctuation',
      desc: 'Keep flow steady across commas, periods, semicolons, colons, apostrophes, and quotes.',
      keys: ['.', ',', ';', ':', "'", '"'], targetWpm: 28, targetAcc: 95,
      text: 'It\'s simple: "Slow down first; speed follows." Don\'t rush commas, periods, or colons. Good rhythm feels calm, steady, and light. She said, "Keep your eyes up; trust your fingers."'
    },
    {
      id: 's3-3', stage: 3, title: 'Expressive Punctuation',
      desc: 'Practice questions, exclamations, hyphens, and parentheses.',
      keys: ['?', '!', '-', '(', ')'], targetWpm: 28, targetAcc: 95,
      text: 'Ready to level up? Yes! Use short, well-paced sessions (10-15 minutes) every day. Why does consistency beat cramming? Because muscle memory grows quietly overnight! Well-trained hands stay relaxed (even at high speed).'
    },
    {
      id: 's3-4', stage: 3, title: 'Number Row Left: 1 to 5',
      desc: 'Stretch up cleanly from the top row for digits 1 through 5.',
      keys: ['1', '2', '3', '4', '5'], targetWpm: 22, targetAcc: 93,
      text: '11 22 33 44 55 12 23 34 45 54 43 32 21 15 24 35 123 234 345 451 512 135 245 531 1423 2534 3145 4251 54321 12345 2024 1523 4431 5214'
    },
    {
      id: 's3-5', stage: 3, title: 'Number Row Right: 6 to 0',
      desc: 'Reach digits 6 and 7 with right index, 8 with middle, 9 with ring, 0 with pinky.',
      keys: ['6', '7', '8', '9', '0'], targetWpm: 22, targetAcc: 93,
      text: '66 77 88 99 00 67 78 89 90 09 98 87 76 60 79 80 678 789 890 960 680 706 908 6978 8709 7690 09876 67890 1986 2070 3890 6079 8867'
    },
    {
      id: 's3-6', stage: 3, title: 'Numbers in Real Context',
      desc: 'Type dates, times, prices, addresses, and mixed numeric data fluidly.',
      keys: ['0-9', ':', '/', '$', '.'], targetWpm: 28, targetAcc: 94,
      text: 'Order #4821 shipped on 12/09/2026 at 08:45 AM. Total: $139.50 (tax $11.20). Deliver to 742 Oak St, Suite 305, Zip 94107. Flight 628 departs Gate 14 at 19:30; allow 45 minutes.'
    },
    {
      id: 's3-7', stage: 3, title: 'Symbols & Brackets',
      desc: 'Master the top-row shifted symbols and right-pinky brackets.',
      keys: ['@', '#', '$', '%', '&', '*', '_', '+', '[', ']', '{', '}'], targetWpm: 22, targetAcc: 92,
      text: 'user@example.com #104 $49.99 100% A&B x*y a_b c+d [0, 1] {id: 7} <tag> a/b c\\d ~home `code` (a+b)*2 != 0 && x >= 5 || y <= 9'
    },

    // ---------- STAGE 4: FLUENCY & RHYTHM ----------
    {
      id: 's4-1', stage: 4, title: 'Top 100 Common Words',
      desc: 'Lock in instant muscle memory for the words that make up half of all English text.',
      keys: ['flow'], targetWpm: 35, targetAcc: 96,
      text: 'the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us'
    },
    {
      id: 's4-2', stage: 4, title: 'Core English Bigrams',
      desc: 'Train two-letter transitions so words roll out as unified motions instead of isolated keys.',
      keys: ['th', 'he', 'in', 'er', 'an', 're'], targetWpm: 36, targetAcc: 96,
      text: 'the then their there other mother father another together weather leather in into inside begin winter dinner er over never water paper after an and any many plan land stand hand re read real tree three green great on once only stone phone tone'
    },
    {
      id: 's4-3', stage: 4, title: 'Suffixes & Trigrams',
      desc: 'Speed up endings like -ing, -tion, -ment, -ness, -able, and -ould.',
      keys: ['ing', 'tion', 'ment', 'ness'], targetWpm: 38, targetAcc: 96,
      text: 'typing learning building growing moving timing nation station action motion option moment element comment document kindness stillness focus brightness reliable capable workable comfortable would could should thought through brought'
    },
    {
      id: 's4-4', stage: 4, title: 'Everyday Sentences',
      desc: 'Build fluid pacing across full sentences with natural pauses.',
      keys: ['sentences'], targetWpm: 40, targetAcc: 96,
      text: 'A clear desk helps keep your attention on the page. Every morning I open the window and let fresh air fill the room. Small improvements compound quietly when you practice with care. Notice where your shoulders hold tension, then let them drop gently while you type.'
    },
    {
      id: 's4-5', stage: 4, title: 'Pinky & Same-Finger Agility',
      desc: 'Target tricky stretches like p, q, z, x, and same-finger sequences (de, ed, ec, un, mu).',
      keys: ['p', 'q', 'z', 'x'], targetWpm: 36, targetAcc: 95,
      text: 'puzzle squeeze pizza dazzle exact exit oxygen extra require request frequent opaque quiet liquid decide decade declare cedar music museum number jump under hundred minimum maximum'
    },
    {
      id: 's4-6', stage: 4, title: 'Short Paragraph Endurance',
      desc: 'Maintain even cadence and posture across a longer multi-sentence paragraph.',
      keys: ['endurance'], targetWpm: 42, targetAcc: 96,
      text: 'Learning to type well is less about forcing your fingers to sprint and more about removing hesitation. When you stop glancing down at the keyboard, your eyes can read slightly ahead of your hands. That small lookahead transforms choppy single letters into smooth, effortless bursts. Keep a steady tempo, trust your muscle memory, and celebrate clean runs over frantic ones.'
    },

    // ---------- STAGE 5: ADVANCED ----------
    {
      id: 's5-1', stage: 5, title: 'Classic Pangrams',
      desc: 'Every sentence uses all 26 letters of the alphabet for complete keyboard coverage.',
      keys: ['a-z'], targetWpm: 45, targetAcc: 96,
      text: 'The quick brown fox jumps over the lazy dog. Sphinx of black quartz, judge my vow. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump! Waltz, bad nymph, for quick jigs vex. Cozy lummox gives smart squid who asks for job pen.'
    },
    {
      id: 's5-2', stage: 5, title: 'Tricky Spelling & Doubles',
      desc: 'Sharpen precision on double consonants, vowel pairs, and easily transposed letters.',
      keys: ['precision'], targetWpm: 46, targetAcc: 97,
      text: 'accommodate achievement calendar committee conscience definite embarrass environment guarantee hierarchy independent leisure maintenance necessary occurrence parallel questionnaire rhythm separate successful tomorrow vacuum weird'
    },
    {
      id: 's5-3', stage: 5, title: 'Editorial & Business Prose',
      desc: 'Realistic workplace writing blending capitalization, percentages, currency, and crisp punctuation.',
      keys: ['prose'], targetWpm: 48, targetAcc: 96,
      text: 'During Q3 2026, customer retention rose by 14.6% while average response times fell from 42 minutes to under 18. The revised onboarding guide reduced first-week tickets by $24,500 per quarter. Moving forward, our priority is clear: ship reliable updates, document decisions transparently, and listen carefully to feedback.'
    },
    {
      id: 's5-4', stage: 5, title: 'Technical Writing & Specs',
      desc: 'Practice hyphens, acronyms, units, versions, and precise terminology.',
      keys: ['tech'], targetWpm: 48, targetAcc: 96,
      text: 'Configure the HTTP/2 reverse proxy with TLS 1.3 and a 30-second keep-alive timeout. Cache immutable assets for 365 days using SHA-256 content hashes. When memory usage exceeds 85% across two consecutive 60-second windows, emit a structured JSON warning and scale worker replicas from 4 to 8.'
    },
    {
      id: 's5-5', stage: 5, title: 'Classic Literary Passage',
      desc: 'Longer reflective prose with varied sentence length, rhythm, and punctuation.',
      keys: ['literary'], targetWpm: 52, targetAcc: 96,
      text: 'In the quiet hour before sunrise, the harbor lay almost motionless, reflecting pale ribbons of amber and slate across the water. A single gull circled above the wooden pier, calling once before drifting toward the breakwater. On the hillside, shutters swung open one by one as bakers stoked their ovens and fishermen sorted heavy coils of damp rope, each motion unhurried, practiced over decades, and quietly exact.'
    },
    {
      id: 's5-6', stage: 5, title: 'Precision Sprint (98% Target)',
      desc: 'Speed is nothing without control. Hit 98% accuracy while holding a brisk pace.',
      keys: ['98% acc'], targetWpm: 50, targetAcc: 98,
      text: 'Precision feels faster than haste because every mistake steals three beats: noticing the slip, correcting the error, and rebuilding your rhythm. Watch the next word calmly, let each finger land centered on its key, and glide through spaces cleanly. Clean typing builds quiet confidence.'
    },

    // ---------- STAGE 6: CODE, CLI & EXPERT ----------
    {
      id: 's6-1', stage: 6, title: 'JavaScript / TypeScript',
      desc: 'Practice arrow functions, braces, template literals, and newlines (auto-indent enabled by default).',
      keys: ['=>', '{}', '()', 'Enter'], targetWpm: 40, targetAcc: 95, multiline: true,
      text: 'function clamp(val, min, max) {\n  return Math.max(min, Math.min(max, val));\n}\n\nconst scores = [82, 95, 71, 88];\nconst high = scores.filter((n) => n >= 85);\nconsole.log(`Passed: ${high.length}/${scores.length}`);'
    },
    {
      id: 's6-2', stage: 6, title: 'Python Functions & Lists',
      desc: 'Type clean Python colons, underscores, comprehensions, and f-strings.',
      keys: [':', '_', '[]', 'Enter'], targetWpm: 40, targetAcc: 95, multiline: true,
      text: 'def average_speed(samples):\n  if not samples:\n    return 0.0\n  total = sum(s["wpm"] for s in samples)\n  return round(total / len(samples), 1)\n\nprint(f"Avg: {average_speed(data)} wpm")'
    },
    {
      id: 's6-3', stage: 6, title: 'Shell & Git Commands',
      desc: 'Build fluency with flags, pipes, paths, and everyday terminal workflows.',
      keys: ['-', '|', '/', 'Enter'], targetWpm: 42, targetAcc: 95, multiline: true,
      text: 'git status -sb\ngit checkout -b feat/offline-mode\ngit diff --stat main..HEAD\ngrep -rn "TODO" src/ | wc -l\ntar -czf backup-2026.tar.gz ./notes\ngit commit -m "Add local keyboard heatmap"'
    },
    {
      id: 's6-4', stage: 6, title: 'JSON, Regex & Math',
      desc: 'High symbol-density practice for data structures, patterns, and formulas.',
      keys: ['{}', '\\', '^', '$'], targetWpm: 36, targetAcc: 94, multiline: true,
      text: '{"user": "alex_9", "roles": ["dev", "ops"], "active": true}\n/^[a-z0-9._-]+@[a-z0-9.-]+\\.[a-z]{2,}$/i\nf(x) = (x^2 + 3*x - 4) / (2*x + 1)'
    },
    {
      id: 's6-5', stage: 6, title: 'Grand Mastery Trial',
      desc: 'Mixed editorial prose, numbers, symbols, and crisp punctuation at expert speed and accuracy.',
      keys: ['ALL'], targetWpm: 62, targetAcc: 97,
      text: 'Mastery arrives when the keyboard disappears from conscious thought: ideas flow straight from mind to screen at 60+ WPM with 97%+ accuracy. Whether drafting an essay ("Part II: Momentum"), debugging user_id=4092, or checking a 12.5% variance on $8,400, your hands stay light, centered, and calm. Keep practicing deliberately; every focused session sharpens the craft.'
    }
  ];

  var WORD_BANKS = {
    common: [
      'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it', 'for', 'not', 'on', 'with',
      'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
      'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
      'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no',
      'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them',
      'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
      'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new',
      'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'find', 'here', 'thing', 'many',
      'much', 'call', 'last', 'hand', 'high', 'keep', 'turn', 'start', 'help', 'every', 'still',
      'place', 'live', 'where', 'before', 'move', 'right', 'same', 'mean', 'tell', 'great', 'line',
      'small', 'home', 'read', 'long', 'need', 'house', 'world', 'life', 'state', 'never', 'become',
      'between', 'really', 'something', 'always', 'under', 'while', 'might', 'story', 'point', 'city',
      'open', 'seem', 'next', 'white', 'begin', 'walk', 'paper', 'group', 'music', 'often', 'light',
      'sound', 'watch', 'clean', 'focus', 'quiet', 'build', 'learn', 'write', 'speak', 'plant', 'river',
      'stone', 'water', 'cloud', 'field', 'heart', 'clear', 'press', 'track', 'bring', 'table', 'early',
      'young', 'power', 'sense', 'whole', 'close', 'night', 'dream', 'smile', 'share', 'reach', 'space',
      'stand', 'check', 'short', 'voice', 'front', 'green', 'round', 'cross', 'floor', 'frame', 'fresh',
      'guide', 'happy', 'heavy', 'human', 'image', 'index', 'level', 'local', 'lucky', 'magic', 'major',
      'metal', 'model', 'money', 'month', 'north', 'south', 'order', 'party', 'peace', 'phase', 'phone',
      'pilot', 'plain', 'plate', 'prime', 'proof', 'quick', 'radio', 'range', 'ratio', 'ready', 'route',
      'scene', 'scope', 'score', 'sharp', 'sheet', 'shift', 'shine', 'skill', 'sleep', 'slide', 'smart',
      'solid', 'solve', 'spark', 'speed', 'spend', 'sport', 'stage', 'steam', 'steel', 'steps', 'study',
      'style', 'sugar', 'sweet', 'swing', 'taste', 'teach', 'theme', 'third', 'today', 'total', 'touch',
      'tower', 'trade', 'trail', 'train', 'trend', 'trust', 'truth', 'value', 'visit', 'wheel', 'worth'
    ],
    advanced: [
      'accuracy', 'acknowledge', 'acquisition', 'adaptation', 'algorithm', 'ambiguous', 'analytical',
      'architecture', 'asynchronous', 'atmosphere', 'authentic', 'automatic', 'benchmark', 'blueprint',
      'boundaries', 'calibration', 'capability', 'catalogue', 'checkpoint', 'chronicle', 'clarity',
      'coherent', 'collaborate', 'commitment', 'compatible', 'complexity', 'comprehensive', 'concurrent',
      'confidence', 'consistency', 'constraint', 'continuous', 'criterion', 'curiosity', 'deliberate',
      'dependent', 'deployment', 'derivative', 'diagnostic', 'discipline', 'distinguish', 'efficiency',
      'elementary', 'eloquent', 'emphasize', 'encounter', 'endurance', 'equilibrium', 'equivalent',
      'ergonomic', 'essential', 'evaluate', 'exaggerate', 'exception', 'exhaustive', 'experience',
      'experiment', 'expression', 'flexibility', 'foundation', 'frequency', 'fundamental', 'generation',
      'guarantee', 'guideline', 'harmony', 'hierarchy', 'hypothesis', 'illuminate', 'immediate',
      'implement', 'impression', 'independent', 'inevitable', 'influence', 'infrastructure', 'initiative',
      'innovation', 'inspection', 'integration', 'intelligent', 'interactive', 'interface', 'intuitive',
      'invisible', 'iteration', 'judgment', 'knowledge', 'laboratory', 'landscape', 'language',
      'leadership', 'leverage', 'lightning', 'linguistic', 'maintenance', 'mechanical', 'mechanism',
      'meditation', 'memory', 'metaphor', 'methodical', 'milestone', 'minimum', 'momentum', 'navigation',
      'necessary', 'negotiate', 'objective', 'observation', 'occurrence', 'operation', 'opportunity',
      'optimistic', 'optimize', 'orchestrate', 'orientation', 'outstanding', 'paradigm', 'parallel',
      'particular', 'pattern', 'perception', 'performance', 'permanent', 'persistence', 'perspective',
      'philosophy', 'placement', 'plausible', 'portfolio', 'posture', 'practical', 'precision',
      'preference', 'preparation', 'principle', 'priority', 'procedure', 'productivity', 'proficiency',
      'progression', 'proportion', 'prototype', 'psychology', 'punctuation', 'qualitative', 'quantity',
      'questionable', 'recognition', 'recommend', 'reduction', 'reference', 'reflection', 'reliable',
      'repetition', 'repository', 'reproducible', 'requirement', 'resilience', 'resolution', 'resource',
      'response', 'restaurant', 'rhythm', 'satisfactory', 'schedule', 'seamless', 'secondary',
      'sequence', 'significant', 'simulation', 'situation', 'skeleton', 'solution', 'sophisticated',
      'specification', 'spontaneous', 'stability', 'standard', 'statement', 'strategy', 'strength',
      'structure', 'substantial', 'successful', 'sufficient', 'summary', 'sustainable', 'symmetry',
      'synthesis', 'systematic', 'technique', 'technology', 'temperature', 'temporary', 'tendency',
      'terminology', 'theoretical', 'threshold', 'throughout', 'tolerance', 'trajectory', 'transform',
      'transition', 'transparent', 'unambiguous', 'understand', 'uniformity', 'universal', 'utility',
      'validation', 'variable', 'velocity', 'verification', 'versatile', 'visibility', 'vocabulary',
      'wavelength', 'whispering', 'workbench', 'zealous'
    ],
    prose: [
      'A good craftsman cares just as much about the hidden joints as the polished surface. Small details accumulate into lasting quality.',
      'When your mind feels cluttered, write down the three most important tasks and ignore the rest until noon. Calm focus outperforms scattered effort.',
      'The lighthouse beam swept steadily over dark water, appearing every eight seconds with quiet dependability. Sailors trusted the rhythm long before they reached shore.',
      'Discipline rarely looks dramatic from the outside. It looks like returning to the same simple practice on an ordinary Tuesday and giving it twenty honest minutes.',
      'Every complex system starts with a small, working version that evolves through steady feedback. Test your assumptions early and keep the feedback loop tight.',
      'Reading well trains the ear for cadence; typing well trains the hands to follow that cadence without interrupting thought.',
      'In winter, the morning air turns crisp and sharp, carrying the faint scent of woodsmoke across quiet streets while windows brighten one by one.',
      'Simplicity is not the absence of thought - it is the result of removing everything that does not earn its place.',
      'Ask clearer questions, pause long enough to listen, and write sentences that respect the reader\'s time.',
      'Consistency beats intensity over any horizon longer than a week. Protect your daily habit and let momentum do the heavy lifting.'
    ],
    numbers: [
      'Invoice #8472 due 11/15/2026: subtotal $240.00, discount -15%, final $204.00.',
      'Server latency: p50=18ms, p95=46ms, p99=112ms (uptime 99.98% over 30 days).',
      'Coordinates: 37.7749 N, 122.4194 W | Elevation: 16.4m | Temp: 19.5C.',
      'Call +1 (415) 555-0198 ext. 304 between 09:00 and 17:30 UTC-8.',
      'Batch [402, 519, 638, 741] -> mean=575.0, median=578.5, count=4.',
      'Release v2.14.3 builds 3,842 files in 14.2s; gzip size: 68.4 KB.',
      'Budget split: 50% core, 30% growth, 20% reserve ($12,500 / $7,500 / $5,000).'
    ],
    code: [
      'const total = items.reduce((sum, x) => sum + x.price * x.qty, 0);',
      'if (!cache.has(key)) { cache.set(key, compute(key)); }',
      'export async function fetchUser(id: string): Promise<User | null> { return db.find(id); }',
      'def normalize(values): return [v / max(values) for v in values if v >= 0]',
      'git log --oneline -n 10 --graph --decorate',
      'SELECT name, COUNT(*) AS runs FROM sessions WHERE acc >= 95 GROUP BY name;',
      'const regex = /^[A-Z][a-z0-9_]{2,15}$/;',
      'docker compose up -d --build && docker compose logs -f api',
      'Object.entries(stats).sort((a, b) => b[1] - a[1]).slice(0, 5);',
      'for i, ch in enumerate(text): print(f"{i}: {ch!r}")'
    ]
  };

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function generateFreeText(style, count) {
    var targetWords = count || 60;
    if (style === 'prose' || style === 'numbers' || style === 'code') {
      var bank = WORD_BANKS[style];
      var picked = [];
      var wordsSoFar = 0;
      var safety = 0;
      while (wordsSoFar < targetWords && safety < 20) {
        var pool = shuffle(bank);
        for (var i = 0; i < pool.length && wordsSoFar < targetWords; i++) {
          picked.push(pool[i]);
          wordsSoFar += pool[i].split(/\s+/).length;
        }
        safety++;
      }
      return picked.join(' ');
    }

    var list = WORD_BANKS[style] || WORD_BANKS.common;
    var out = [];
    var bag = shuffle(list);
    while (out.length < targetWords) {
      if (!bag.length) bag = shuffle(list);
      out.push(bag.pop());
    }
    return out.join(' ');
  }

  function generateAdaptiveDrill(weakKeys) {
    var allWords = WORD_BANKS.common.concat(WORD_BANKS.advanced);
    var targets = (weakKeys || []).map(function (w) { return w.key; }).filter(Boolean);

    if (!targets.length) {
      // Balanced problem-key starter drill
      targets = ['p', 'q', 'z', 'x', 'b', 'v'];
    }

    var chosen = [];
    var letterTargets = targets.filter(function (k) { return /^[a-z]$/.test(k); });
    var symbolTargets = targets.filter(function (k) { return !/^[a-z]$/.test(k); });

    if (letterTargets.length) {
      var scored = allWords.map(function (w) {
        var score = 0;
        for (var i = 0; i < w.length; i++) {
          if (letterTargets.indexOf(w[i]) !== -1) score += 1;
        }
        return { word: w, score: score };
      }).filter(function (item) { return item.score > 0; });

      scored.sort(function (a, b) { return b.score - a.score; });
      var pool = scored.slice(0, Math.max(40, Math.min(140, scored.length))).map(function (x) { return x.word; });
      var shuffled = shuffle(pool);
      for (var n = 0; n < 34 && shuffled.length; n++) {
        chosen.push(shuffled[n % shuffled.length]);
      }
    }

    if (symbolTargets.length) {
      // Mix in short symbol/digit tokens featuring the weak symbols
      var fillers = ['item', 'code', 'rate', 'note', 'val', 'id', 'set', 'run'];
      symbolTargets.forEach(function (sym) {
        for (var r = 0; r < 4; r++) {
          var w = fillers[Math.floor(Math.random() * fillers.length)];
          chosen.push(w + sym + Math.floor(Math.random() * 90 + 10));
        }
      });
      chosen = shuffle(chosen);
    }

    if (!chosen.length) {
      chosen = shuffle(WORD_BANKS.common).slice(0, 32);
    }

    return {
      title: 'Adaptive Weak-Key Drill',
      desc: 'Targeting: ' + targets.map(function (k) { return k.toUpperCase(); }).join(', '),
      keys: targets,
      text: chosen.slice(0, 38).join(' ')
    };
  }

  function getLessonById(id) {
    for (var i = 0; i < LESSONS.length; i++) {
      if (LESSONS[i].id === id) return LESSONS[i];
    }
    return null;
  }

  function getStageById(id) {
    for (var i = 0; i < STAGES.length; i++) {
      if (STAGES[i].id === id) return STAGES[i];
    }
    return STAGES[0];
  }

  function getAdjacentLesson(id, delta) {
    for (var i = 0; i < LESSONS.length; i++) {
      if (LESSONS[i].id === id) {
        var nextIdx = i + delta;
        if (nextIdx >= 0 && nextIdx < LESSONS.length) return LESSONS[nextIdx];
        return null;
      }
    }
    return null;
  }

  var INTRO_BY_LESSON = {
    's1-1': { tip: 'Hover your wrists lightly above the desk. Press F and J with your index fingers (feel the bumps!) and D and K with your middle fingers.', focusChars: ['f', 'j', 'd', 'k', ' '] },
    's1-2': { tip: 'Ring fingers handle S (left) and L (right). Pinkies gently tap A (left) and ; (right) without turning your elbows outward.', focusChars: ['a', 's', 'l', ';'] },
    's1-3': { tip: 'Run straight down each hand in one even beat: A-S-D-F then J-K-L-;. Keep every finger hovering right above its own key.', focusChars: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'] },
    's1-4': { tip: 'Index fingers share two columns each: Left Index moves right from F to G; Right Index moves left from J to H. Snap right back to F/J!', focusChars: ['g', 'h'] },
    's1-5': { tip: 'Now trust all 10 home keys together as whole words. Say each short word silently as you tap it to build rhythmic speed.', focusChars: ['f', 'g', 'h', 'j', 'a', 's', 'd', 'k', 'l'] },
    's1-6': { tip: 'Keep your eyes on the screen instead of your hands. Tap the semicolon with your right pinky and Space with either thumb.', focusChars: [';', 'g', 'h', ' '] },

    's2-1': { tip: 'Left Middle lifts from D to E. Left Index lifts from F to R, or reaches slightly up-right to T. Keep A and S grounded!', focusChars: ['e', 'r', 't'] },
    's2-2': { tip: 'Left Pinky stretches up from A to Q; Left Ring lifts from S to W. Avoid collapsing your wrist leftward to reach Q.', focusChars: ['q', 'w'] },
    's2-3': { tip: 'Right Index reaches up from J to U; Right Middle lifts from K to I; Right Ring lifts from L to O.', focusChars: ['u', 'i', 'o'] },
    's2-4': { tip: 'Right Index stretches diagonally up-left from J to Y; Right Pinky taps P cleanly above ;. Return home immediately!', focusChars: ['y', 'p'] },
    's2-5': { tip: 'Combine Home and Top rows smoothly. Watch your fingers bounce up to E, R, T, U, I, O, P and drop cleanly back home.', focusChars: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'] },
    's2-6': { tip: 'Curl left fingers downward cleanly: Pinky -> Z, Ring -> X, Middle -> C, Index -> V (and slight right stretch to B).', focusChars: ['z', 'x', 'c', 'v', 'b'] },
    's2-7': { tip: 'Right Index reaches down to N and M; Middle curls to comma (,); Ring curls to period (.); Pinky curls to slash (/).', focusChars: ['n', 'm', ',', '.', '/'] },
    's2-8': { tip: 'You know all 26 letters! Let your eyes lead slightly ahead while each finger stays in its own vertical lane.', focusChars: ['q', 'z', 'b', 'n', 'm', 'p', ',', '.'] },

    's3-1': { tip: 'ALWAYS use the opposite-hand Shift! Hold Right Shift (right pinky) for left-hand capitals like A, E, F. Hold Left Shift (left pinky) for right-hand capitals like J, K, L.', focusChars: ['A', 'E', 'T', 'J', 'K', 'P'] },
    's3-2': { tip: 'Colons (:) need Left Shift + Right Pinky on ;. Double quotes (") need Left Shift + Right Pinky on \'. Take an extra beat for clean hits.', focusChars: [',', '.', ';', ':', "'", '"'] },
    's3-3': { tip: 'Question mark (?) = Left Shift + /. Exclamation (!) = Right Shift + 1. Parentheses use Left Shift + 9 and 0 with ring/pinky.', focusChars: ['?', '!', '-', '(', ')'] },
    's3-4': { tip: 'The number row is a longer stretch upward. Left Pinky -> 1, Ring -> 2, Middle -> 3, Index -> 4 and 5.', focusChars: ['1', '2', '3', '4', '5'] },
    's3-5': { tip: 'Right Index owns both 6 and 7, Middle -> 8, Ring -> 9, Pinky -> 0. Lift your hand minimally and spring right back.', focusChars: ['6', '7', '8', '9', '0'] },
    's3-6': { tip: 'Dates, times, and prices mix digits with punctuation. Note $ uses Right Shift + 4 (left index) and # uses Right Shift + 3 (left middle).', focusChars: ['#', '$', ':', '/', '.'] },
    's3-7': { tip: 'Shifted symbols require calm opposite-hand Shift timing. Practice @ (R-Shift+2), % (R-Shift+5), & (L-Shift+7), _ (L-Shift+-), and brackets.', focusChars: ['@', '%', '&', '_', '+', '[', ']', '{', '}'] },

    's4-1': { tip: 'Don\'t think letter-by-letter on words like "the", "and", or "that". Fire them as single rhythmic hand patterns.', focusChars: ['t', 'h', 'e', 'a', 'n', 'd'] },
    's4-2': { tip: 'Common bigrams pair alternating hands (th, he, an, re). Alternate hands briskly without rushing double taps.', focusChars: ['t', 'h', 'i', 'n', 'e', 'r'] },
    's4-3': { tip: 'Suffixes like -ing, -tion, and -ment show up constantly. Feel the right-left alternation inside -tion (T-I-O-N).', focusChars: ['i', 'n', 'g', 't', 'o', 'm'] },
    's4-4': { tip: 'Breathe gently at each period. Drop shoulder tension after every sentence and maintain steady speed through spaces.', focusChars: ['.', ',', 'T', 'A'] },
    's4-5': { tip: 'Outer pinky keys (Q, P, Z, X) are the weakest fingers — tap them lightly and deliberately instead of hammering.', focusChars: ['p', 'q', 'z', 'x'] },
    's4-6': { tip: 'On longer paragraphs, keep your gaze 3-5 characters ahead of the caret so your hands never stall between words.', focusChars: ['.', ',', ' ', 'A'] },

    's5-1': { tip: 'Pangrams jump across the whole keyboard in every sentence. Notice which corner keys slow you down and relax into them.', focusChars: ['q', 'z', 'x', 'j', 'v', 'k'] },
    's5-2': { tip: 'Double consonants (cc, mm, ss, rr) tempt accidental swaps. Give repeated letters two crisp, equal-force taps.', focusChars: ['c', 'm', 's', 'r', 'e', 'a'] },
    's5-3': { tip: 'Business prose jumps quickly from words to Q3, 14.6%, and $24,500. Use opposite-hand Shift cleanly on $, %, and capitals.', focusChars: ['%', '$', '.', ',', ':'] },
    's5-4': { tip: 'Keep hyphen (-), slash (/), and digits crisp with your right pinky and top row without losing home-row bearings.', focusChars: ['/', '-', '%', '2', '6'] },
    's5-5': { tip: 'Read the punctuation rhythm — commas pause briefly, periods reset. Aim for effortless flow across the whole passage.', focusChars: [',', '.', 'I', 'A', 'O'] },
    's5-6': { tip: '98% Accuracy Sprint! Every mistake costs 3x more time than pausing 50ms to hit the right key cleanly on the first try.', focusChars: [':', ',', '.', '%'] },

    's6-1': { tip: 'JS/TS symbols are mostly Right Pinky (=, {, }, ;) plus Left Shift for >, {, }, (. Press Enter cleanly with your right pinky.', focusChars: ['=', '>', '{', '}', '(', ')', '\n'] },
    's6-2': { tip: 'Python relies heavily on Right Pinky for colons (:), brackets ([ ]), underscores (_), and Enter. Auto-indent skips leading spaces.', focusChars: [':', '_', '[', ']', '"', '\n'] },
    's6-3': { tip: 'Shell & Git commands love hyphens (-), slashes (/), quotes, and pipes (| = Left Shift + \\). Tap \\ with your far-right pinky.', focusChars: ['-', '/', '|', '"', '\n'] },
    's6-4': { tip: 'High symbol density: slow down deliberately for backslash (\\), caret (^ = L-Shift+6), dollar ($ = R-Shift+4), and brackets.', focusChars: ['{', '}', '[', ']', '\\', '^', '$'] },
    's6-5': { tip: 'Grand Mastery Trial: bring together posture, opposite-hand Shift, numbers, symbols, and forward lookahead at full control.', focusChars: ['+', '%', '"', ':', '_', '$', ';'] }
  };

  // Attach intro data onto every lesson cleanly
  LESSONS.forEach(function (l) {
    l.intro = INTRO_BY_LESSON[l.id] || {
      tip: l.desc,
      focusChars: (l.keys || []).filter(function (k) { return k.length === 1; })
    };
  });

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.Curriculum = {
    STAGES: STAGES,
    BADGES: BADGES,
    LESSONS: LESSONS,
    WORD_BANKS: WORD_BANKS,
    generateFreeText: generateFreeText,
    generateAdaptiveDrill: generateAdaptiveDrill,
    getLessonById: getLessonById,
    getStageById: getStageById,
    getAdjacentLesson: getAdjacentLesson
  };
})(window);
