/* =========================================================
   Keycraft.CodeLab — Offline MERN + Next.js trainer
   Fill-in-the-missing-code, rapid definition recall,
   lightweight syntax highlighter & smart answer matching
   ========================================================= */
(function (root) {
  'use strict';

  var TRACKS = [
    { id: 'all', label: 'All Stacks' },
    { id: 'mongo', label: 'MongoDB' },
    { id: 'express', label: 'Express' },
    { id: 'react', label: 'React' },
    { id: 'node', label: 'Node.js' },
    { id: 'nextjs', label: 'Next.js' }
  ];

  // 46 verified MERN & Next.js challenges (fill = missing code, def = rapid concept recall)
  var CHALLENGES = [
    // ==================== MONGODB / MONGOOSE ====================
    {
      id: 'mg-f1', type: 'fill', track: 'mongo', diff: 'core',
      file: 'models/User.ts',
      prompt: 'Create a Mongoose schema definition for users',
      before: 'const userSchema = new mongoose.',
      after: '({\n  email: { type: String, required: true, unique: true },\n  role: { type: String, default: "user" }\n});',
      answer: 'Schema',
      aliases: [],
      hint: 'Starts with capital S — defines document structure & rules.',
      takeaway: 'mongoose.Schema enforces types, defaults, validation, and indexes before saving to MongoDB.'
    },
    {
      id: 'mg-f2', type: 'fill', track: 'mongo', diff: 'core',
      file: 'controllers/userController.js',
      prompt: 'Return the updated document instead of the old one',
      before: 'const user = await User.findByIdAndUpdate(\n  id,\n  { name },\n  { ',
      after: ' }\n);',
      answer: 'new: true',
      aliases: ['new:true', 'returnDocument: "after"', "returnDocument: 'after'"],
      hint: 'Option key is "new" set to a boolean.',
      takeaway: 'By default Mongoose returns the pre-update document. Pass { new: true } (or returnDocument: "after") to get the fresh record.'
    },
    {
      id: 'mg-f3', type: 'fill', track: 'mongo', diff: 'intermediate',
      file: 'services/postService.js',
      prompt: 'Return plain JS objects for faster read-only queries',
      before: 'const posts = await Post.find({ published: true })\n  .sort({ createdAt: -1 })\n  .',
      after: ';',
      answer: 'lean()',
      aliases: ['lean'],
      hint: 'Skips Mongoose document hydration for speed.',
      takeaway: '.lean() cuts memory and CPU overhead when you only need JSON data and do not need .save() or virtuals.'
    },
    {
      id: 'mg-f4', type: 'fill', track: 'mongo', diff: 'intermediate',
      file: 'services/postService.js',
      prompt: 'Replace author ObjectId with the referenced User doc',
      before: 'const post = await Post.findById(id).',
      after: '("author", "name avatar");',
      answer: 'populate',
      aliases: [],
      hint: 'Mongoose method for joining referenced documents.',
      takeaway: '.populate("author", "name avatar") resolves an ObjectId ref and selects only safe fields.'
    },
    {
      id: 'mg-f5', type: 'fill', track: 'mongo', diff: 'senior',
      file: 'services/analytics.js',
      prompt: 'Filter documents in an aggregation pipeline',
      before: 'const stats = await Order.aggregate([\n  { ',
      after: ': { status: "paid" } },\n  { $group: { _id: "$plan", total: { $sum: "$amount" } } }\n]);',
      answer: '$match',
      aliases: [],
      hint: 'Aggregation stage starting with $ — acts like find().',
      takeaway: 'Always put $match first in aggregate() so MongoDB uses indexes and passes fewer documents to $group.'
    },
    {
      id: 'mg-d1', type: 'def', track: 'mongo', diff: 'core',
      prompt: 'MongoDB binary JSON storage format supporting dates, ObjectIds, and decimals.',
      answer: 'BSON',
      aliases: ['bson'],
      hint: '4 letters, rhymes with JSON.',
      takeaway: 'BSON adds rich data types (ObjectId, Date, Decimal128) and fast traversal over plain JSON.'
    },
    {
      id: 'mg-d2', type: 'def', track: 'mongo', diff: 'intermediate',
      prompt: 'Update option that inserts a new document automatically if no matching record exists.',
      answer: 'upsert',
      aliases: ['upsert: true'],
      hint: 'Blend of "update" + "insert".',
      takeaway: 'Pass { upsert: true } to make idempotent sync/settings updates atomic in one database round-trip.'
    },
    {
      id: 'mg-d3', type: 'def', track: 'mongo', diff: 'senior',
      prompt: 'MongoDB aggregation stage that performs a left outer join with another collection.',
      answer: '$lookup',
      aliases: ['lookup'],
      hint: 'Starts with $, used for cross-collection joins.',
      takeaway: '$lookup joins collections server-side inside aggregate() without firing extra N+1 queries.'
    },
    {
      id: 'mg-d4', type: 'def', track: 'mongo', diff: 'core',
      prompt: 'Mongoose update operator that modifies specific fields without replacing the entire document.',
      answer: '$set',
      aliases: ['set'],
      hint: 'Dollar sign + 3-letter verb.',
      takeaway: '$set updates only listed keys while preserving every other field on the document.'
    },

    // ==================== EXPRESS ====================
    {
      id: 'ex-f1', type: 'fill', track: 'express', diff: 'core',
      file: 'server.js',
      prompt: 'Parse incoming JSON request bodies into req.body',
      before: 'const app = express();\napp.use(',
      after: ');',
      answer: 'express.json()',
      aliases: ['express.json'],
      hint: 'Built-in Express middleware for JSON parsing.',
      takeaway: 'Without express.json(), req.body stays undefined on POST/PUT/PATCH JSON requests.'
    },
    {
      id: 'ex-f2', type: 'fill', track: 'express', diff: 'core',
      file: 'routes/posts.js',
      prompt: 'Respond with HTTP 201 Created and the new JSON item',
      before: 'router.post("/", async (req, res) => {\n  const post = await Post.create(req.body);\n  res.',
      after: '(post);\n});',
      answer: 'status(201).json',
      aliases: ['status(201).send'],
      hint: 'Chain status code 201 before .json',
      takeaway: 'Use 201 Created when a POST route successfully inserts a new resource.'
    },
    {
      id: 'ex-f3', type: 'fill', track: 'express', diff: 'core',
      file: 'routes/users.js',
      prompt: 'Read the dynamic :id segment from the route URL',
      before: 'router.get("/users/:id", async (req, res) => {\n  const user = await User.findById(',
      after: ');\n  res.json(user);\n});',
      answer: 'req.params.id',
      aliases: [],
      hint: 'Route path parameters live on req.params.',
      takeaway: 'URL segments like :id live in req.params; query strings like ?page=2 live in req.query.'
    },
    {
      id: 'ex-f4', type: 'fill', track: 'express', diff: 'intermediate',
      file: 'middleware/errorHandler.js',
      prompt: 'Pass the caught error to Express error-handling middleware',
      before: 'async function guard(req, res, next) {\n  try {\n    await verifyToken(req);\n    next();\n  } catch (err) {\n    ',
      after: ';\n  }\n}',
      answer: 'next(err)',
      aliases: ['return next(err)'],
      hint: 'Call next with the error object.',
      takeaway: 'Calling next(err) skips normal routes and jumps straight to your 4-argument (err, req, res, next) handler.'
    },
    {
      id: 'ex-f5', type: 'fill', track: 'express', diff: 'intermediate',
      file: 'routes/index.js',
      prompt: 'Create a modular mini-router to mount under /api',
      before: 'const router = ',
      after: ';\nrouter.get("/health", (req, res) => res.json({ ok: true }));',
      answer: 'express.Router()',
      aliases: ['Router()'],
      hint: 'Capital R factory function on express.',
      takeaway: 'express.Router() splits API endpoints cleanly by feature instead of cramming routes into server.js.'
    },
    {
      id: 'ex-d1', type: 'def', track: 'express', diff: 'core',
      prompt: 'HTTP status code meaning "Unauthorized" (missing or invalid authentication).',
      answer: '401',
      aliases: [],
      hint: '4xx code — user is NOT logged in.',
      takeaway: '401 = unauthenticated (who are you?); 403 = forbidden (logged in, but not allowed).'
    },
    {
      id: 'ex-d2', type: 'def', track: 'express', diff: 'core',
      prompt: 'HTTP status code meaning "Forbidden" (authenticated, but lacks permission).',
      answer: '403',
      aliases: [],
      hint: '4xx code right after 401/402.',
      takeaway: 'Return 403 when a valid user tries to access an admin route or another user\'s private record.'
    },
    {
      id: 'ex-d3', type: 'def', track: 'express', diff: 'core',
      prompt: 'Express object property holding URL query parameters like ?sort=asc&page=2.',
      answer: 'req.query',
      aliases: ['query'],
      hint: 'req._____',
      takeaway: 'Always validate and coerce req.query values because they arrive as strings (or arrays).'
    },
    {
      id: 'ex-d4', type: 'def', track: 'express', diff: 'intermediate',
      prompt: 'Functions with access to (req, res, next) that run sequentially before route handlers.',
      answer: 'middleware',
      aliases: [],
      hint: 'Logs, auth checks, CORS, and JSON parsing are all ___.',
      takeaway: 'Middleware lets you compose auth, logging, rate limiting, and error handling cleanly across routes.'
    },

    // ==================== REACT ====================
    {
      id: 'rc-f1', type: 'fill', track: 'react', diff: 'core',
      file: 'components/Counter.tsx',
      prompt: 'Update state safely using the previous state value',
      before: 'const [count, setCount] = useState(0);\nconst increment = () => setCount(',
      after: ');',
      answer: '(prev) => prev + 1',
      aliases: ['prev => prev + 1', '(c) => c + 1', 'c => c + 1'],
      hint: 'Pass an updater arrow function instead of count + 1.',
      takeaway: 'Functional updates prevent stale state bugs when React batches multiple updates in one tick.'
    },
    {
      id: 'rc-f2', type: 'fill', track: 'react', diff: 'core',
      file: 'components/List.tsx',
      prompt: 'Give each rendered list item a stable unique React identifier',
      before: 'return (\n  <ul>\n    {items.map((item) => (\n      <li ',
      after: '>{item.name}</li>\n    ))}\n  </ul>\n);',
      answer: 'key={item.id}',
      aliases: [],
      hint: 'Prop name is key using item.id.',
      takeaway: 'Stable keys let React reconcile reordered lists without losing input focus or animating wrong rows.'
    },
    {
      id: 'rc-f3', type: 'fill', track: 'react', diff: 'core',
      file: 'components/SearchBox.tsx',
      prompt: 'Keep a controlled input synced with state on every keystroke',
      before: '<input\n  value={query}\n  ',
      after: '\n  placeholder="Search..."\n/>',
      answer: 'onChange={(e) => setQuery(e.target.value)}',
      aliases: ['onChange={e => setQuery(e.target.value)}'],
      hint: 'Use onChange with e.target.value and setQuery.',
      takeaway: 'Controlled inputs keep React state as the single source of truth for validation and filtering.'
    },
    {
      id: 'rc-f4', type: 'fill', track: 'react', diff: 'intermediate',
      file: 'components/Dashboard.tsx',
      prompt: 'Cache an expensive filtered list until items or query change',
      before: 'const visible = ',
      after: '(\n  () => items.filter((x) => x.title.includes(query)),\n  [items, query]\n);',
      answer: 'useMemo',
      aliases: [],
      hint: 'React hook that memoizes a computed value.',
      takeaway: 'useMemo caches derived data; useCallback caches function references passed to memoized children.'
    },
    {
      id: 'rc-f5', type: 'fill', track: 'react', diff: 'intermediate',
      file: 'components/Timer.tsx',
      prompt: 'Run a cleanup function when the component unmounts',
      before: 'useEffect(() => {\n  const id = setInterval(tick, 1000);\n  ',
      after: ';\n}, []);',
      answer: 'return () => clearInterval(id)',
      aliases: ['return () => { clearInterval(id); }'],
      hint: 'Return a function that clears the interval id.',
      takeaway: 'Cleaning up timers, listeners, and AbortControllers prevents memory leaks and duplicate updates.'
    },
    {
      id: 'rc-d1', type: 'def', track: 'react', diff: 'core',
      prompt: 'React hook that stores a mutable value or DOM element reference without causing re-renders.',
      answer: 'useRef',
      aliases: [],
      hint: 'Returns { current: initialValue }.',
      takeaway: 'Great for focusing inputs, reading element measurements, or storing interval IDs.'
    },
    {
      id: 'rc-d2', type: 'def', track: 'react', diff: 'intermediate',
      prompt: 'React hook that memoizes a callback function identity across renders.',
      answer: 'useCallback',
      aliases: [],
      hint: 'Pairs with React.memo to stop unnecessary child re-renders.',
      takeaway: 'useCallback(fn, deps) preserves the same function reference until one of its deps changes.'
    },
    {
      id: 'rc-d3', type: 'def', track: 'react', diff: 'senior',
      prompt: 'Process where React attaches event listeners and state to server-rendered HTML in the browser.',
      answer: 'hydration',
      aliases: [],
      hint: 'Turning dry server HTML interactive.',
      takeaway: 'Avoid non-deterministic renders (Date.now, Math.random) during SSR to prevent hydration mismatches.'
    },
    {
      id: 'rc-d4', type: 'def', track: 'react', diff: 'core',
      prompt: 'React hook for sharing state like auth or theme deeply without prop drilling.',
      answer: 'useContext',
      aliases: [],
      hint: 'Reads the nearest matching Provider value.',
      takeaway: 'useContext eliminates passing the same prop through 5 intermediate components.'
    },

    // ==================== NODE.JS ====================
    {
      id: 'nd-f1', type: 'fill', track: 'node', diff: 'core',
      file: 'config/db.js',
      prompt: 'Read the MongoDB connection string from environment variables',
      before: 'const uri = ',
      after: ';\nawait mongoose.connect(uri);',
      answer: 'process.env.MONGO_URI',
      aliases: [],
      hint: 'Node global holding environment variables + MONGO_URI.',
      takeaway: 'Keep secrets and connection strings in .env (git-ignored) and read them via process.env.'
    },
    {
      id: 'nd-f2', type: 'fill', track: 'node', diff: 'core',
      file: 'services/dashboard.js',
      prompt: 'Fetch users and orders in parallel instead of sequentially',
      before: 'const [users, orders] = await ',
      after: '([\n  User.find().lean(),\n  Order.find().lean()\n]);',
      answer: 'Promise.all',
      aliases: [],
      hint: 'Static Promise method to run independent async calls together.',
      takeaway: 'Promise.all eliminates async waterfalls — cutting total latency to the single slowest request.'
    },
    {
      id: 'nd-f3', type: 'fill', track: 'node', diff: 'intermediate',
      file: 'utils/files.js',
      prompt: 'Join directory segments safely across Windows, macOS, and Linux',
      before: 'import path from "node:path";\nconst filePath = ',
      after: '(process.cwd(), "data", "users.json");',
      answer: 'path.join',
      aliases: [],
      hint: 'Avoid hardcoding slashes — use path.___',
      takeaway: 'path.join handles OS separators and normalizes relative segments safely.'
    },
    {
      id: 'nd-f4', type: 'fill', track: 'node', diff: 'intermediate',
      file: 'utils/parse.js',
      prompt: 'Convert a raw JSON string into a JavaScript object',
      before: 'function safeRead(raw) {\n  try {\n    return ',
      after: '(raw);\n  } catch {\n    return null;\n  }\n}',
      answer: 'JSON.parse',
      aliases: [],
      hint: 'Opposite of JSON.stringify.',
      takeaway: 'Always wrap JSON.parse on untrusted input inside try/catch to avoid crashing the request.'
    },
    {
      id: 'nd-d1', type: 'def', track: 'node', diff: 'core',
      prompt: 'Mechanism that lets single-threaded Node.js handle thousands of concurrent I/O operations.',
      answer: 'event loop',
      aliases: ['eventloop'],
      hint: 'Two words: e____ l___',
      takeaway: 'Offload heavy CPU work to worker threads so you never block the Node.js event loop.'
    },
    {
      id: 'nd-d2', type: 'def', track: 'node', diff: 'intermediate',
      prompt: 'Node.js API for processing large files chunk-by-chunk without loading everything into RAM.',
      answer: 'stream',
      aliases: ['streams'],
      hint: 'Flows like water — read/write chunk by chunk.',
      takeaway: 'Streams let you serve multi-gigabyte uploads/downloads using just a few megabytes of memory.'
    },
    {
      id: 'nd-d3', type: 'def', track: 'node', diff: 'intermediate',
      prompt: 'Built-in Node.js class used to store raw binary data in memory.',
      answer: 'Buffer',
      aliases: ['buffer'],
      hint: 'Capital B, 6 letters.',
      takeaway: 'Buffers represent fixed-length byte sequences outside V8\'s regular string heap.'
    },

    // ==================== NEXT.JS APP ROUTER ====================
    {
      id: 'nx-f1', type: 'fill', track: 'nextjs', diff: 'core',
      file: 'components/ThemeToggle.tsx',
      prompt: 'Opt this component into client-side hooks and interactivity',
      before: '',
      after: '\n\nimport { useState } from "react";\nexport function ThemeToggle() { /* ... */ }',
      answer: '"use client";',
      aliases: ['"use client"', "'use client'", "'use client';", 'use client'],
      hint: 'Top-of-file directive for Client Components.',
      takeaway: 'Components in Next.js App Router are Server Components by default; add "use client" only at interactive leaves.'
    },
    {
      id: 'nx-f2', type: 'fill', track: 'nextjs', diff: 'core',
      file: 'app/actions/posts.ts',
      prompt: 'Mark this file so exported async functions run as Server Actions',
      before: '',
      after: '\n\nexport async function createPost(formData: FormData) {\n  // runs securely on the server\n}',
      answer: '"use server";',
      aliases: ['"use server"', "'use server'", "'use server';", 'use server'],
      hint: 'Top-of-file directive for Server Actions.',
      takeaway: 'Server Actions let forms and client components call server-side DB mutations securely without writing boilerplate endpoints.'
    },
    {
      id: 'nx-f3', type: 'fill', track: 'nextjs', diff: 'core',
      file: 'app/api/health/route.ts',
      prompt: 'Return a JSON response from a Next.js Route Handler',
      before: 'import { NextResponse } from "next/server";\n\nexport async function GET() {\n  return ',
      after: '({ ok: true });\n}',
      answer: 'NextResponse.json',
      aliases: ['Response.json'],
      hint: 'Use NextResponse.____',
      takeaway: 'Route Handlers in app/api/**/route.ts export HTTP verb functions: GET, POST, PATCH, DELETE.'
    },
    {
      id: 'nx-f4', type: 'fill', track: 'nextjs', diff: 'intermediate',
      file: 'app/actions/posts.ts',
      prompt: 'Purge cached data for /posts after creating a new post',
      before: 'import { revalidatePath } from "next/cache";\n\nawait Post.create({ title });\n',
      after: ';',
      answer: 'revalidatePath("/posts")',
      aliases: ["revalidatePath('/posts')"],
      hint: 'Call revalidatePath with "/posts".',
      takeaway: 'revalidatePath updates cached Server Component routes immediately after mutations.'
    },
    {
      id: 'nx-f5', type: 'fill', track: 'nextjs', diff: 'intermediate',
      file: 'app/posts/[id]/page.tsx',
      prompt: 'Trigger Next.js\'s built-in 404 page when a post does not exist',
      before: 'import { notFound } from "next/navigation";\n\nconst post = await Post.findById(id);\nif (!post) ',
      after: ';',
      answer: 'notFound()',
      aliases: [],
      hint: 'Imported from next/navigation.',
      takeaway: 'Calling notFound() aborts rendering and displays the nearest not-found.tsx boundary.'
    },
    {
      id: 'nx-f6', type: 'fill', track: 'nextjs', diff: 'core',
      file: 'components/Navbar.tsx',
      prompt: 'Navigate between pages with automatic prefetching and no full reload',
      before: 'import Link from "next/link";\n\n<',
      after: '>Dashboard</Link>',
      answer: 'Link href="/dashboard"',
      aliases: ['Link href=\'/dashboard\''],
      hint: 'Next.js Link component with href="/dashboard".',
      takeaway: 'Using <Link> enables instant client-side transitions and automatic viewport prefetching.'
    },
    {
      id: 'nx-f7', type: 'fill', track: 'nextjs', diff: 'senior',
      file: 'app/dashboard/page.tsx',
      prompt: 'Send unauthenticated users back to /login from a Server Component',
      before: 'import { redirect } from "next/navigation";\n\nconst session = await getSession();\nif (!session) ',
      after: ';',
      answer: 'redirect("/login")',
      aliases: ["redirect('/login')"],
      hint: 'Call redirect with "/login".',
      takeaway: 'redirect() throws an internal Next.js control error on the server to immediately send a redirect response.'
    },
    {
      id: 'nx-d1', type: 'def', track: 'nextjs', diff: 'core',
      prompt: 'App Router file that wraps nested routes with shared UI (navbar, footer) and preserves state.',
      answer: 'layout.tsx',
      aliases: ['layout.js', 'layout'],
      hint: 'Shares UI across sibling & child pages.',
      takeaway: 'Unlike templates, layout.tsx stays mounted across navigations without resetting component state.'
    },
    {
      id: 'nx-d2', type: 'def', track: 'nextjs', diff: 'core',
      prompt: 'App Router special file that automatically wraps a route segment in a React Suspense fallback.',
      answer: 'loading.tsx',
      aliases: ['loading.js', 'loading'],
      hint: 'Instant skeleton/spinner file.',
      takeaway: 'loading.tsx streams fallback UI immediately while async Server Components fetch data.'
    },
    {
      id: 'nx-d3', type: 'def', track: 'nextjs', diff: 'intermediate',
      prompt: 'App Router file that defines a backend HTTP API endpoint (GET, POST, etc.) instead of UI.',
      answer: 'route.ts',
      aliases: ['route.js', 'route'],
      hint: 'Cannot sit in the same folder as page.tsx.',
      takeaway: 'Use route.ts for webhooks, public REST APIs, and third-party callbacks; Server Actions for app mutations.'
    },
    {
      id: 'nx-d4', type: 'def', track: 'nextjs', diff: 'intermediate',
      prompt: 'App Router file that catches runtime errors in a route segment (must be a Client Component).',
      answer: 'error.tsx',
      aliases: ['error.js', 'error'],
      hint: 'Receives { error, reset } props.',
      takeaway: 'error.tsx isolates failures to one route segment so the rest of your app shell stays usable.'
    },
    {
      id: 'nx-d5', type: 'def', track: 'nextjs', diff: 'senior',
      prompt: 'File at the project root that intercepts incoming requests for auth redirects, headers, or rewrites.',
      answer: 'middleware.ts',
      aliases: ['middleware.js', 'middleware'],
      hint: 'Runs before routes match.',
      takeaway: 'Keep middleware lightweight (token checks, redirects, headers) — avoid heavy DB queries there.'
    }
  ];

  // Build full clean snippet for "Practice Full Snippet" handoff to main typing engine
  function getFullSnippet(ch) {
    if (!ch || ch.type !== 'fill') return '';
    return (ch.before || '') + ch.answer + (ch.after || '');
  }

  function normalizeAnswer(s, caseSensitive) {
    var out = String(s || '').trim().replace(/\s+/g, ' ');
    // Strip trailing semicolon optional check handled separately in checkAnswer
    return caseSensitive ? out : out.toLowerCase();
  }

  function stripOuterQuotes(s) {
    return s.replace(/^["']|["']$/g, '');
  }

  function checkAnswer(challenge, userInput) {
    if (!challenge) return false;
    var raw = String(userInput || '').trim();
    if (!raw) return false;

    var candidates = [challenge.answer].concat(challenge.aliases || []);
    var ignoreCase = challenge.type === 'def';
    var uNorm = normalizeAnswer(raw, !ignoreCase);
    var uNoSemi = uNorm.replace(/;$/, '');
    var uLooseQuotes = uNoSemi.replace(/'/g, '"');

    for (var i = 0; i < candidates.length; i++) {
      var cNorm = normalizeAnswer(candidates[i], !ignoreCase);
      var cNoSemi = cNorm.replace(/;$/, '');
      var cLooseQuotes = cNoSemi.replace(/'/g, '"');
      if (uNorm === cNorm || uNoSemi === cNoSemi || uLooseQuotes === cLooseQuotes) {
        return true;
      }
      if (challenge.type === 'def' && stripOuterQuotes(uNoSemi) === stripOuterQuotes(cNoSemi)) {
        return true;
      }
    }
    return false;
  }

  function buildMaskHint(answer, revealCount) {
    var s = String(answer || '');
    var shown = Math.max(1, revealCount || 2);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (i < shown || c === ' ' || c === '.' || c === '(' || c === ')' || c === ':' || c === '"' || c === "'" || c === ';' || c === '$') {
        out += c;
      } else {
        out += '_';
      }
    }
    return out;
  }

  // Lightweight zero-dependency offline syntax highlighter for JS/TS/JSX snippets
  var KW_RE = /^(const|let|var|function|return|async|await|import|from|export|default|new|if|else|try|catch|true|false|null|undefined|typeof)$/;

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightCode(code) {
    if (!code) return '';
    var src = String(code);
    var out = '';
    var i = 0;
    while (i < src.length) {
      var ch = src[i];
      // Comment // ...
      if (ch === '/' && src[i + 1] === '/') {
        var endC = src.indexOf('\n', i);
        if (endC === -1) endC = src.length;
        out += '<span class="tok-com">' + escapeHtml(src.slice(i, endC)) + '</span>';
        i = endC;
        continue;
      }
      // String literals ("..." or '...')
      if (ch === '"' || ch === "'" || ch === '`') {
        var j = i + 1;
        while (j < src.length && src[j] !== ch) {
          if (src[j] === '\\') j++;
          j++;
        }
        j = Math.min(src.length, j + 1);
        out += '<span class="tok-str">' + escapeHtml(src.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      // Numbers
      if (/\d/.test(ch)) {
        var nEnd = i + 1;
        while (nEnd < src.length && /[\d.]/.test(src[nEnd])) nEnd++;
        out += '<span class="tok-num">' + escapeHtml(src.slice(i, nEnd)) + '</span>';
        i = nEnd;
        continue;
      }
      // Identifiers / keywords / $operators
      if (/[A-Za-z_$]/.test(ch)) {
        var wEnd = i + 1;
        while (wEnd < src.length && /[A-Za-z0-9_$]/.test(src[wEnd])) wEnd++;
        var word = src.slice(i, wEnd);
        if (word[0] === '$') {
          out += '<span class="tok-op">' + escapeHtml(word) + '</span>';
        } else if (KW_RE.test(word)) {
          out += '<span class="tok-kw">' + escapeHtml(word) + '</span>';
        } else if (src[wEnd] === '(') {
          out += '<span class="tok-fn">' + escapeHtml(word) + '</span>';
        } else if (/^[A-Z]/.test(word)) {
          out += '<span class="tok-type">' + escapeHtml(word) + '</span>';
        } else {
          out += escapeHtml(word);
        }
        i = wEnd;
        continue;
      }
      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function filterDeck(opts, masteredMap) {
    var o = opts || {};
    var type = o.type || 'fill';
    var track = o.track || 'all';
    var diff = o.diff || 'all';
    var mastered = masteredMap || {};

    var filtered = CHALLENGES.filter(function (c) {
      if (type !== 'mixed' && c.type !== type) return false;
      if (track !== 'all' && c.track !== track) return false;
      if (diff !== 'all' && c.diff !== diff) return false;
      return true;
    });

    // Prioritize unmastered challenges first, shuffling within each group
    var unmastered = filtered.filter(function (c) { return !mastered[c.id]; });
    var done = filtered.filter(function (c) { return Boolean(mastered[c.id]); });

    function shuffle(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    return shuffle(unmastered).concat(shuffle(done));
  }

  function getTrackLabel(trackId) {
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === trackId) return TRACKS[i].label;
    }
    return trackId;
  }

  root.Keycraft = root.Keycraft || {};
  root.Keycraft.CodeLab = {
    TRACKS: TRACKS,
    CHALLENGES: CHALLENGES,
    getFullSnippet: getFullSnippet,
    getTrackLabel: getTrackLabel,
    checkAnswer: checkAnswer,
    buildMaskHint: buildMaskHint,
    highlightCode: highlightCode,
    filterDeck: filterDeck
  };
})(window);
