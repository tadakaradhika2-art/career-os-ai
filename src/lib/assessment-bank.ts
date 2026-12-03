import {
  AssessmentDifficulty,
  InternalVerificationChallenge,
  VerificationQuestion,
} from "@/types/career";
export const SKILL_CATALOG: {
  name: string;
  category: "Technical" | "AI & Data" | "Product" | "Core";
}[] = [
  { name: "Python", category: "Technical" },
  { name: "Java", category: "Technical" },
  { name: "JavaScript", category: "Technical" },
  { name: "React", category: "Technical" },
  { name: "SQL", category: "AI & Data" },
  { name: "HTML/CSS", category: "Technical" },
  { name: "Data Structures", category: "Technical" },
  { name: "Machine Learning", category: "AI & Data" },
  { name: "TypeScript", category: "Technical" },
  { name: "System Design", category: "Technical" },
];

type BankKey =
  | "python"
  | "java"
  | "javascript"
  | "react"
  | "sql"
  | "htmlcss"
  | "datastructures"
  | "ml"
  | "systemdesign";

function resolveBankKey(skillName: string): BankKey | null {
  const s = skillName.toLowerCase();
  if (s.includes("python")) return "python";
  if (s.includes("java") && !s.includes("javascript")) return "java";
  if (s.includes("javascript") || s.includes("typescript")) return "javascript";
  if (s.includes("react") || s.includes("next")) return "react";
  if (s.includes("sql")) return "sql";
  if (s.includes("html") || s.includes("css")) return "htmlcss";
  if (s.includes("data structure") || s.includes("algorithm")) return "datastructures";
  if (s.includes("machine learning") || s.includes("ml") || s.includes("llm")) return "ml";
  if (s.includes("system")) return "systemdesign";
  return null;
}

const QUESTION_BANKS: Record<BankKey, VerificationQuestion[]> = {
  python: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "Which Python data structure guarantees O(1) average-case membership lookup (`x in container`)?",
      options: ["set / dict", "list", "tuple", "collections.deque"],
      correctOptionIndex: 0,
      rubricHint: "Sets and dicts use hash tables for O(1) average lookup vs O(n) linear scan on lists/tuples.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "What does this Python snippet print?",
      codeSnippet: `def append_item(val, target=[]):\n    target.append(val)\n    return target\n\nprint(append_item(1))\nprint(append_item(2))`,
      options: [
        "[1] then [1, 2]",
        "[1] then [2]",
        "TypeError on second call",
        "[1, 2] then [1, 2]",
      ],
      correctOptionIndex: 0,
      rubricHint: "Mutable default arguments are evaluated once at function definition time, sharing the same list across calls.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Identify the bug in this async FastAPI/Python helper that fetches 10 student profiles.",
      codeSnippet: `async def load_all(ids, client):\n    results = []\n    for student_id in ids:\n        results.append(client.get(f"/students/{student_id}"))\n    return results`,
      options: [
        "`client.get(...)` returns unawaited coroutines instead of awaited responses (and lacks concurrency via asyncio.gather)",
        "Python forbids f-strings inside async functions",
        "Lists cannot store dictionary objects in async functions",
        "The for-loop must be replaced with a while-loop",
      ],
      correctOptionIndex: 0,
      rubricHint: "Missing `await` on coroutine calls stores coroutine objects rather than resolved payloads.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: A Python ETL script reads a 4 GB CSV of student internship logs and crashes with MemoryError on a 1 GB container. How would you refactor it to process the file safely in constant memory?",
      rubricHint:
        "Mention streaming/generators, reading line-by-line or in chunks (e.g. csv.reader / chunksize), avoiding loading full list into RAM, and batch writes.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the difference between a Python generator (`yield`) and returning a list, and when each is preferable.",
      rubricHint:
        "Generators evaluate lazily one item at a time with O(1) memory; lists materialize all elements in RAM for random indexing or repeated iteration.",
    },
  ],
  java: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "Why should you compare Java `String` values with `.equals()` rather than `==`?",
      options: [
        "`==` compares object reference addresses whereas `.equals()` compares character content",
        "`==` throws a checked exception on Strings",
        "`.equals()` ignores case automatically",
        "`==` only works on primitive ints and chars, not references",
      ],
      correctOptionIndex: 0,
      rubricHint: "Reference equality vs value equality on Java objects.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "What is the output of this Java snippet?",
      codeSnippet: `List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));\nnums.remove(1);\nSystem.out.println(nums);`,
      options: ["[10, 30]", "[20, 30]", "[10, 20]", "IndexOutOfBoundsException"],
      correctOptionIndex: 0,
      rubricHint: "`remove(int index)` removes the element at index 1 (`20`), leaving `[10, 30]`.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Spot the concurrency/correctness bug when iterating and modifying a Java ArrayList.",
      codeSnippet: `for (String skill : skills) {\n    if (skill.isEmpty()) {\n        skills.remove(skill);\n    }\n}`,
      options: [
        "Modifying `skills` inside an enhanced for-each loop throws ConcurrentModificationException; use Iterator.remove() or removeIf()",
        "ArrayList does not support `isEmpty()`",
        "Strings cannot be removed from Lists in Java",
        "`remove()` requires passing the index cast to float",
      ],
      correctOptionIndex: 0,
      rubricHint: "Fail-fast iterators throw ConcurrentModificationException on structural modification during iteration.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: Your Java Spring Boot API caches student profiles in a `HashMap` shared across HTTP threads and starts throwing intermittent NullPointerExceptions or infinite loops under load. How do you fix it?",
      rubricHint:
        "Replace unsynchronized HashMap with ConcurrentHashMap (or Caffeine cache) and ensure immutable/thread-safe value updates.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the contract between `equals()` and `hashCode()` in Java and what breaks in a `HashMap` if you override only `equals()`.",
      rubricHint:
        "Equal objects must return identical hashCodes; otherwise HashMap places equal keys into different buckets and lookups fail.",
    },
  ],
  javascript: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "In the JavaScript event loop, which queue runs before the next macrotask (`setTimeout`) callback after the call stack clears?",
      options: [
        "The Microtask Queue (`Promise.then` / `queueMicrotask`)",
        "The Web Worker pool",
        "requestAnimationFrame only",
        "LocalStorage I/O callbacks",
      ],
      correctOptionIndex: 0,
      rubricHint: "All queued microtasks drain before the next macrotask runs.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "What order does this JavaScript snippet log?",
      codeSnippet: `console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");`,
      options: ["A, D, C, B", "A, B, C, D", "A, C, D, B", "D, A, C, B"],
      correctOptionIndex: 0,
      rubricHint: "Synchronous logs A and D run first, then microtask C, then macrotask B.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Why does `filtered` end up containing `undefined` entries or mutating state unexpectedly?",
      codeSnippet: `const items = [{ id: 1, active: true }, { id: 2, active: false }];\nconst active = items.map(item => {\n  if (item.active) return item;\n});`,
      options: [
        "`Array.prototype.map` always returns an array of the same length with `undefined` for non-returning branches; use `.filter(item => item.active)` instead",
        "Arrow functions cannot contain `if` statements",
        "Objects inside arrays are read-only in JavaScript",
        "`map` mutates the original `items` array in place",
      ],
      correctOptionIndex: 0,
      rubricHint: "Use `.filter()` to select a subset rather than `.map()` without a return.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: A search input triggers `fetch('/api/search?q=' + query)` on every keystroke, causing older slow responses to overwrite newer fast responses in the UI. How do you prevent this race condition?",
      rubricHint:
        "Mention debouncing input and cancelling stale in-flight requests using `AbortController` (or tracking latest request ID).",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain what a closure is in JavaScript and give one practical use case (or pitfall) in frontend engineering.",
      rubricHint:
        "A closure captures variables from its lexical outer scope after the outer function returns; used for private state/debounce/memoization, or stale closure pitfall in React hooks.",
    },
  ],
  react: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "In Next.js App Router, why must secret environment variables (like `GEMINI_API_KEY`) only be read inside Server Components, Route Handlers, or Server Actions?",
      options: [
        "Client Components are bundled for the browser, where non-public server env vars are unavailable or would leak to users",
        "Client Components cannot parse JSON",
        "Server Components run inside LocalStorage",
        "Next.js blocks CSS inside Client Components",
      ],
      correctOptionIndex: 0,
      rubricHint: "Keep API secrets strictly inside server-side execution boundaries.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "If a user clicks the button once when `count` starts at `0`, what is `count` after the render?",
      codeSnippet: `function Counter() {\n  const [count, setCount] = useState(0);\n  function handleClick() {\n    setCount(count + 1);\n    setCount(count + 1);\n  }\n  return <button onClick={handleClick}>{count}</button>;\n}`,
      options: [
        "1 (both calls read the same snapshot `count === 0`; updater form `c => c + 1` is needed for 2)",
        "2",
        "0",
        "Throws TooManyRerendersError",
      ],
      correctOptionIndex: 0,
      rubricHint: "State values are fixed within a render snapshot; functional updaters `c => c + 1` chain updates.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Identify the React bug that causes stale state or lost input focus when rendering a dynamic list.",
      codeSnippet: `{missions.map((mission, index) => (\n  <MissionCard key={index} mission={mission} />\n))}`,
      options: [
        "Using array `index` as `key` breaks reconciliation when missions are prepended, sorted, or deleted; use stable `mission.id`",
        "JSX does not allow passing objects as props",
        "`map` requires returning an array of strings",
        "`key` must be a boolean",
      ],
      correctOptionIndex: 0,
      rubricHint: "Stable unique IDs (`mission.id`) preserve component state across reordering/insertions.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: Your dashboard loads student state from `localStorage` and triggers a React hydration mismatch warning on initial load in Next.js. Why does this happen and how do you fix it cleanly?",
      rubricHint:
        "Server renders without `window.localStorage`, causing initial HTML mismatch; fix by reading localStorage inside `useEffect` after mount (`hydrated` flag).",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "When should you lift state up vs. keep state colocated in a child component in React?",
      rubricHint:
        "Colocate state in the lowest component that needs it to minimize unnecessary re-renders; lift state up only when sibling/parent components must share or synchronize it.",
    },
  ],
  sql: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "Which SQL clause filters grouped rows *after* an aggregate like `COUNT(*)` is computed?",
      options: ["HAVING", "WHERE", "GROUP BY", "DISTINCT"],
      correctOptionIndex: 0,
      rubricHint: "`WHERE` filters rows before grouping; `HAVING` filters groups after aggregation.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "Given rows `(student='A', score=80)` and `(student='A', score=95)`, what does `ROW_NUMBER() OVER (PARTITION BY student ORDER BY score DESC)` return for the `95` row?",
      codeSnippet: `SELECT student, score,\n  ROW_NUMBER() OVER (PARTITION BY student ORDER BY score DESC) AS rn\nFROM attempts;`,
      options: ["1", "2", "95", "NULL"],
      correctOptionIndex: 0,
      rubricHint: "Descending order assigns rank `1` to the highest score (`95`) within student `'A'`'s partition.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Why does this LEFT JOIN unexpectedly drop students who have zero submitted applications?",
      codeSnippet: `SELECT s.name, a.id\nFROM students s\nLEFT JOIN applications a ON s.id = a.student_id\nWHERE a.status = 'submitted';`,
      options: [
        "Filtering `a.status = 'submitted'` in `WHERE` turns the LEFT JOIN into an inner join because unmatched NULL rows fail equality; move the condition into `ON`",
        "LEFT JOIN only works with 3 or more tables",
        "`s.id = a.student_id` must be inside `HAVING`",
        "SQL prohibits selecting `a.id` on LEFT JOIN",
      ],
      correctOptionIndex: 0,
      rubricHint: "Predicates on the nullable right table belong in the `JOIN ... ON` clause to preserve unmatched left rows.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: An `applications` table with 12 million rows has slow queries filtering `WHERE student_id = ? ORDER BY created_at DESC LIMIT 10`. What index would you create and why?",
      rubricHint:
        "Composite B-tree index on `(student_id, created_at DESC)` allows direct index seek + ordered scan without sorting all rows.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the trade-off between adding multiple database indexes for read speed versus write performance.",
      rubricHint:
        "Indexes accelerate SELECT lookups/sorts but add storage overhead and write amplification because INSERT/UPDATE/DELETE must update every index.",
    },
  ],
  htmlcss: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "Which HTML element provides built-in keyboard navigation, focus semantics, and native Enter/Space activation for an interactive action?",
      options: ["<button type=\"button\">", "<div onClick>", "<span>", "<section>"],
      correctOptionIndex: 0,
      rubricHint: "Semantic `<button>` provides native accessibility, tab focus, and keyboard events.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "What happens to a 100px wide box with `padding: 16px; border: 2px solid;` when `box-sizing: border-box` is applied?",
      codeSnippet: `.card {\n  box-sizing: border-box;\n  width: 100px;\n  padding: 16px;\n  border: 2px solid #fff;\n}`,
      options: [
        "Total rendered width stays 100px (padding and border fit inside the 100px)",
        "Total rendered width becomes 136px",
        "Padding is ignored completely",
        "Border overlaps outside by 36px",
      ],
      correctOptionIndex: 0,
      rubricHint: "`border-box` includes content, padding, and border inside the declared `width`.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Why does a flex item containing a long unbroken URL overflow its parent container horizontally on mobile?",
      codeSnippet: `.row { display: flex; }\n.content { flex: 1; }`,
      options: [
        "Flex items default to `min-width: auto`; setting `min-width: 0` (and `overflow-wrap: anywhere` / `truncate`) allows shrinking inside the flex parent",
        "`display: flex` cannot wrap text on mobile",
        "`flex: 1` locks width to 100vw",
        "Flexbox ignores padding unless `position: absolute` is set",
      ],
      correctOptionIndex: 0,
      rubricHint: "`min-width: 0` overrides flex item intrinsic minimum width so text truncation/wrapping works.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: A multi-column SaaS dashboard looks crisp at 1440px desktop width, but at 390px mobile width cards collide and cause horizontal scrolling. Describe your CSS layout strategy to make it cleanly responsive.",
      rubricHint:
        "Mention mobile-first single-column grid (`grid-cols-1` scaling to `md:`/`xl:`), collapsible drawer navigation, `min-w-0` on flex children, and responsive SVG viewBoxes.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the key difference between CSS Flexbox and CSS Grid, and when you choose one over the other.",
      rubricHint:
        "Flexbox excels at 1-dimensional content-driven alignment along a row or column; Grid excels at 2-dimensional row-and-column page/card layouts.",
    },
  ],
  datastructures: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "Which data structure best implements BFS (shortest path in an unweighted graph) in O(V + E) time?",
      options: ["Queue (FIFO)", "Stack (LIFO)", "Min-Heap", "Trie"],
      correctOptionIndex: 0,
      rubricHint: "FIFO queue explores vertices level-by-level by distance from the source.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "What is the time complexity of finding the k-th largest element in an unsorted array of size N using a min-heap of size k?",
      codeSnippet: `// Maintain min-heap of size <= k while scanning N elements`,
      options: ["O(N log k)", "O(N^2)", "O(k log N) always", "O(log N)"],
      correctOptionIndex: 0,
      rubricHint: "Each of N insertions/pops on a heap of size k takes O(log k), yielding O(N log k).",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Why does this binary search enter an infinite loop when searching a 2-element range `[left, right]`?",
      codeSnippet: `while (left < right) {\n  int mid = (left + right) / 2;\n  if (arr[mid] < target) left = mid;\n  else right = mid;\n}`,
      options: [
        "When `right == left + 1` and `arr[mid] < target`, `mid == left`, so `left = mid` makes zero progress; set `left = mid + 1` (and use `left + (right - left) / 2`)",
        "Binary search requires `while (true)`",
        "Midpoint must multiply `left * right`",
        "`else right = mid - 2` is required",
      ],
      correctOptionIndex: 0,
      rubricHint: "Floor division rounds `mid` down to `left`; updating `left = mid + 1` guarantees convergence.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: You need to build an autocomplete dropdown for 500,000 skill names supporting fast prefix search and top-5 frequency suggestions. Which data structure(s) would you use and why?",
      rubricHint:
        "Mention a Trie (prefix tree) storing precomputed top-k suggestions at nodes or frequency-ordered traversal for O(prefix_length) lookup.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the time-space trade-off of memoization (Top-Down DP) vs. a greedy algorithm, and how you verify whether greedy works.",
      rubricHint:
        "Greedy requires the greedy-choice property and optimal substructure (O(1) choices without backtracking); DP explores overlapping subproblems using O(states) memory when greedy choices can fail globally.",
    },
  ],
  ml: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "When evaluating an imbalanced binary classifier (99% negative, 1% positive fraud cases), why is raw accuracy misleading?",
      options: [
        "Predicting all-negative achieves 99% accuracy while having 0% recall on the positive class; use Precision/Recall/PR-AUC or F1",
        "Accuracy cannot be computed on binary labels",
        "Models always overfit when accuracy exceeds 90%",
        "Gradient descent stops at 99%",
      ],
      correctOptionIndex: 0,
      rubricHint: "Class imbalance makes accuracy blind to minority-class recall; PR-AUC and F1 measure minority performance.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "A model achieves 99% training accuracy and 61% validation accuracy. Which issue is occurring?",
      codeSnippet: `train_acc = 0.99\nval_acc   = 0.61`,
      options: [
        "High variance (Overfitting) — regularize, add data/dropout, or reduce model complexity",
        "High bias (Underfitting)",
        "Data leakage inflating validation score",
        "Learning rate is 0",
      ],
      correctOptionIndex: 0,
      rubricHint: "Large train-vs-validation gap indicates overfitting to training noise.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Spot the subtle ML pipeline bug causing unrealistically high cross-validation scores that drop in production.",
      codeSnippet: `scaler = StandardScaler()\nX_scaled = scaler.fit_transform(X)\nX_train, X_test, y_train, y_test = train_test_split(X_scaled, y)`,
      options: [
        "Fitting `StandardScaler` on the entire dataset `X` before `train_test_split` causes data leakage from test statistics into training; fit only on `X_train`",
        "`StandardScaler` cannot scale floating-point numbers",
        "`train_test_split` must run after `model.predict`",
        "You must scale `y` with `StandardScaler` for classification",
      ],
      correctOptionIndex: 0,
      rubricHint: "Fit preprocessing transformers strictly inside training folds (e.g. `sklearn.pipeline.Pipeline`).",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: You built a RAG study assistant using an LLM, and students report occasional fabricated citations. Design a concrete evaluation & mitigation strategy before launching campus-wide.",
      rubricHint:
        "Mention retrieval precision/recall checks, groundedness/citation-verification eval sets, prompt grounding constraints ('cite only provided chunks' / abstain), and lower temperature.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the bias-variance trade-off in machine learning and how regularization affects both.",
      rubricHint:
        "Underfitting (high bias) misses true signal; overfitting (high variance) fits noise. Regularization constrains weights to lower variance at a slight cost to bias.",
    },
  ],
  systemdesign: [
    {
      id: "q1",
      type: "mcq",
      maxPoints: 20,
      prompt: "Why must a web service deployed on Google Cloud Run avoid keeping user session data only in local process RAM?",
      options: [
        "Cloud Run autoscales across multiple stateless containers and scales to zero, losing in-memory state",
        "Cloud Run forbids HTTP POST routes",
        "Node.js cannot allocate objects in RAM on Cloud Run",
        "Containers only handle 1 request per day",
      ],
      correctOptionIndex: 0,
      rubricHint: "Externalize state (DB/Redis/client storage) so containers remain stateless and horizontally scalable.",
    },
    {
      id: "q2",
      type: "output_prediction",
      maxPoints: 20,
      prompt: "With a Token Bucket rate limiter (`capacity=5`, `refill=1 token/sec`), if 5 requests arrive at `t=0` and 2 more arrive at `t=1.2s`, how many of the 2 requests at `t=1.2s` are allowed?",
      codeSnippet: `capacity = 5, refill_rate = 1 token/sec\nt=0.0s: 5 requests arrive\nt=1.2s: 2 requests arrive`,
      options: [
        "1 allowed, 1 rate-limited (429)",
        "Both 2 allowed",
        "Both rejected",
        "All 7 rejected",
      ],
      correctOptionIndex: 0,
      rubricHint: "Bucket empties at t=0; after 1.2s only 1 whole token has refilled.",
    },
    {
      id: "q3",
      type: "debugging",
      maxPoints: 20,
      prompt: "Identify the reliability flaw in this naive retry loop calling an external LLM API.",
      codeSnippet: `async function callAi(prompt) {\n  for (let i = 0; i < 5; i++) {\n    try { return await fetchAi(prompt); } catch {}\n  }\n}`,
      options: [
        "Tight immediate retries without exponential backoff + jitter or status checks can amplify outages (thundering herd) and retry non-retryable 400 errors",
        "JavaScript `for` loops cannot contain `await`",
        "`try/catch` only catches syntax errors",
        "Returning inside a loop throws an exception",
      ],
      correctOptionIndex: 0,
      rubricHint: "Use exponential backoff with jitter, retry only transient 429/5xx errors, and respect timeouts.",
    },
    {
      id: "q4",
      type: "scenario",
      maxPoints: 20,
      prompt:
        "Scenario: Design an assessment submission pipeline for 30,000 concurrent students during a campus career fair. Cover API gateway, async grading queue, database indexing, and failure handling.",
      rubricHint:
        "Look for stateless API tier, idempotency keys, message queue decoupling grading workers, DB indexing on `(student_id, assessment_id)`, and graceful fallback.",
    },
    {
      id: "q5",
      type: "short_answer",
      maxPoints: 20,
      prompt:
        "Explain the difference between caching (`Cache-Aside`) and rate limiting, and why both matter for AI-powered backends.",
      rubricHint:
        "Caching reduces latency and repeat token/DB cost for identical requests; rate limiting protects upstream quotas and prevents abuse/cost spikes.",
    },
  ],
};

export function getFallbackChallengeForSkill(
  skillName: string,
  difficulty: AssessmentDifficulty,
  difficultyReason?: string
): InternalVerificationChallenge {
  const key = resolveBankKey(skillName);
  const questions: VerificationQuestion[] = key
    ? QUESTION_BANKS[key]
    : [
        {
          id: "q1",
          type: "mcq",
          maxPoints: 20,
          prompt: `Which habit best demonstrates ${difficulty}-level engineering mastery of ${skillName} in a team internship?`,
          options: [
            "Writing modular, tested code with clear boundary validation and documented trade-offs",
            "Duplicating logic across files to skip creating clean abstractions",
            "Ignoring edge-case input validation to ship faster",
            "Committing API keys directly into frontend source code",
          ],
          correctOptionIndex: 0,
          rubricHint: "Maintainability, input validation, and clear trade-off reasoning.",
        },
        {
          id: "q2",
          type: "output_prediction",
          maxPoints: 20,
          prompt: `In a ${skillName} workflow with caching (TTL = 60s) and input validation before execution, what happens when a malformed payload is sent twice within 10s?`,
          codeSnippet: `request -> validateSchema() -> checkCache() -> execute()`,
          options: [
            "Both requests fail fast at validation with 400 Bad Request without polluting the cache",
            "The second request returns stale success from cache",
            "Validation is skipped on repeated requests",
            "Cache stores the 500 stack trace",
          ],
          correctOptionIndex: 0,
          rubricHint: "Validation before cache/execution prevents invalid payloads from entering downstream systems.",
        },
        {
          id: "q3",
          type: "debugging",
          maxPoints: 20,
          prompt: `What is the primary flaw in this ${skillName} integration pattern?`,
          codeSnippet: `try {\n  const res = externalService.run(userInput);\n  return res;\n} catch (e) {\n  return { ok: true, data: null };\n}`,
          options: [
            "Swallowing errors and returning `ok: true` hides failures from callers and monitoring, causing silent data corruption",
            "Try/catch blocks cannot return objects",
            "`userInput` must be named `input`",
            "External services never throw exceptions",
          ],
          correctOptionIndex: 0,
          rubricHint: "Log structured errors and return explicit error states or fallback flags rather than silent `ok: true`.",
        },
        {
          id: "q4",
          type: "scenario",
          maxPoints: 20,
          prompt: `Scenario: Describe a concrete project or challenge where you applied ${skillName}. Explain one difficult bug or design trade-off you solved and how you verified the fix.`,
          rubricHint:
            "Include specific technical context, decision trade-offs, and measurable verification steps.",
        },
        {
          id: "q5",
          type: "short_answer",
          maxPoints: 20,
          prompt: `What are the two most common mistakes beginners make with ${skillName}, and how do you guard against them?`,
          rubricHint:
            "Provide concrete failure modes and practical safeguards/testing habits.",
        },
      ];

  return {
    skillName,
    difficulty,
    difficultyReason,
    passThreshold: 70,
    rubricSummary:
      "5 questions × 20 pts (100 pts total): 3 objective checks (MCQ, Output Prediction, Debugging) + 2 written rubric responses (Scenario, Short Answer). Pass criteria: Score >= 70/100 and at least 3 strong answers.",
    questions,
    poweredBy: "fallback",
  };
}
