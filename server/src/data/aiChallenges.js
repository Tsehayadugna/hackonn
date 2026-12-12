const LEGACY_DSA_SLUGS = [
  'distributed-rate-limiter',
  'lru-cache-with-ttl'
];

const LEGACY_FAKE_HACKATHON_SLUGS = [
  'campus-innovation-weekend',
  'open-source-civic-hack'
];

const AI_PROJECT_CHALLENGES = [
  {
    title: 'AI GitHub PR Code Reviewer Agent',
    slug: 'ai-pr-reviewer-agent',
    description:
      'Build an automated developer tool that inspects a git pull-request diff, uses an LLM with structured JSON outputs to catch security flaws, race conditions, and N+1 queries, and returns actionable inline review comments plus a PR summary.',
    difficulty: 'Medium',
    category: 'AI Agents',
    xpReward: 300,
    timeLimitMinutes: 90,
    acceptanceRate: 'Project',
    constraints: [
      'Parse unified git diffs to map every AI finding to an exact file path and line number.',
      'Enforce a strict JSON output schema (severity, category, file, line, issue, suggestedFix).',
      'Filter out noisy lockfiles (package-lock.json, yarn.lock) and chunk large diffs safely.',
      'Detect hardcoded secrets, SQL injection, and unsafe error leaks in the sample diff.'
    ],
    examples: [
      {
        input: 'Diff: src/routes/users.ts\n+ const query = `SELECT * FROM users WHERE email = \'${req.body.email}\'`;',
        output: '{"severity":"CRITICAL","category":"Security","file":"src/routes/users.ts","line":14,"issue":"SQL injection risk","suggestedFix":"Use parameterized queries or Prisma ORM bindings."}'
      }
    ],
    starterCodes: {
      typescript: '// AI Project: GitHub PR Code Reviewer Agent\nexport interface ReviewComment {\n  severity: "CRITICAL" | "WARNING" | "SUGGESTION";\n  category: "Security" | "Performance" | "Bug";\n  file: string;\n  line: number;\n  issue: string;\n  suggestedFix: string;\n}\n\nexport async function reviewPullRequest(files: Array<{ path: string; patch: string }>, callLLM: (s: string, u: string) => Promise<string>) {\n  // TODO: Filter lockfiles, chunk diff, call LLM, and validate JSON findings\n  return [];\n}',
      python: '# AI Project: GitHub PR Code Reviewer Agent\ndef review_pull_request(files, call_llm):\n    # TODO: Filter lockfiles, chunk diff, call LLM, and return structured findings\n    return []',
      prompt: '# System Prompt — AI PR Code Reviewer\nReturn strictly a JSON array with severity, category, file, line, issue, and suggestedFix.'
    },
    testCases: [
      { id: 'ai-pr-1', input: 'Diff Parser & Noise Filter (excludes lockfiles and build artifacts)', expected: 'Only source files with patches are sent to LLM' },
      { id: 'ai-pr-2', input: 'Structured JSON Review Schema', expected: 'Validates schema before rendering inline comments' },
      { id: 'ai-pr-3', input: 'Security Vulnerability Detection on unsafe SQL/secret diff', expected: 'Flags CRITICAL finding with fix' }
    ]
  },
  {
    title: 'RAG Codebase & Docs Copilot with Citations',
    slug: 'rag-docs-copilot',
    description:
      'Build a Retrieval-Augmented Generation (RAG) developer assistant that chunks project documentation and source files, retrieves top matching passages via embeddings + keyword overlap, and answers questions with [file#section] citations.',
    difficulty: 'Medium',
    category: 'RAG & Search',
    xpReward: 350,
    timeLimitMinutes: 120,
    acceptanceRate: 'Project',
    constraints: [
      'Chunk markdown and code files while preserving file path and heading metadata.',
      'Rank retrieved passages using vector similarity or hybrid semantic + BM25 scoring.',
      'Require inline [source] citations in every generated response.',
      'Return a clear fallback when confidence is below threshold.'
    ],
    examples: [
      {
        input: 'Question: "How does HackOn configure CORS?"',
        output: 'HackOn reads CLIENT_URL from environment variables and validates normalized origins [server/src/server.js].'
      }
    ],
    starterCodes: {
      typescript: '// AI Project: RAG Codebase & Docs Copilot\nexport function chunkMarkdown(filePath: string, markdown: string) {\n  // TODO: Heading-aware chunking + embedding retrieval + cited answer generation\n  return [];\n}',
      python: '# AI Project: RAG Codebase & Docs Copilot\ndef chunk_markdown(file_path: str, text: str):\n    # TODO: Implement heading-aware chunking and vector retrieval\n    return []',
      prompt: '# System Prompt — RAG Codebase Copilot\nAnswer ONLY from retrieved <context> passages and cite every claim as [filePath].'
    },
    testCases: [
      { id: 'rag-1', input: 'Heading-Aware Chunker preserves file path & section titles', expected: 'Each chunk carries filePath and heading' },
      { id: 'rag-2', input: 'Relevance Threshold Guard blocks low-confidence answers', expected: 'Returns explicit fallback when score < 0.25' },
      { id: 'rag-3', input: 'Grounded Citation Output links claims back to source files', expected: 'Includes citation references' }
    ]
  },
  {
    title: 'Natural Language to Safe SQL Analytics App',
    slug: 'nl-to-sql-explorer',
    description:
      'Build an AI analytics explorer that translates plain English questions into schema-aware PostgreSQL SELECT queries, enforces read-only safety validation, and summarizes returned rows.',
    difficulty: 'Easy',
    category: 'AI Data Tools',
    xpReward: 250,
    timeLimitMinutes: 60,
    acceptanceRate: 'Project',
    constraints: [
      'Inject the target PostgreSQL schema into the AI prompt.',
      'Block all mutating or stacked SQL keywords (INSERT, UPDATE, DELETE, DROP, ALTER, ;).',
      'Automatically enforce a LIMIT cap on queries lacking one.',
      'Summarize returned rows cleanly alongside the verified SQL.'
    ],
    examples: [
      {
        input: 'Question: "Which hackathon tracks have the highest participant signups?"',
        output: '{"sql":"SELECT t.name, COUNT(r.id) AS signups FROM \\"Track\\" t LEFT JOIN \\"HackathonRegistration\\" r ON t.id = r.\\"trackId\\" GROUP BY t.id LIMIT 50","safe":true}'
      }
    ],
    starterCodes: {
      typescript: '// AI Project: Natural Language to Safe SQL Explorer\nexport function validateReadOnlySQL(rawSql: string) {\n  // TODO: Block non-SELECT, multi-statement payloads, and enforce LIMIT 50\n  return { valid: false };\n}',
      python: '# AI Project: Natural Language to Safe SQL Explorer\ndef validate_read_only_sql(raw_sql: str) -> str:\n    # TODO: Validate SELECT-only SQL and inject LIMIT 50\n    raise NotImplementedError()',
      prompt: '# System Prompt — NL to SQL\nOutput ONLY a single PostgreSQL SELECT query with explicit LIMIT <= 50.'
    },
    testCases: [
      { id: 'sql-1', input: 'Guard blocks DROP / DELETE / multi-statement SQL', expected: 'Rejects unsafe query with clear reason' },
      { id: 'sql-2', input: 'Unbounded SELECT query without LIMIT', expected: 'Automatically appends LIMIT 50' },
      { id: 'sql-3', input: 'Self-correction on SQL error', expected: 'Retries once with DB error feedback' }
    ]
  },
  {
    title: 'AI Unit Test & Edge-Case Generator CLI',
    slug: 'ai-test-generator-cli',
    description:
      'Build a developer CLI utility that reads a TypeScript or Python module, extracts exported functions, prompts an AI model for unit and boundary tests, and writes clean test files.',
    difficulty: 'Easy',
    category: 'AI DevTools',
    xpReward: 200,
    timeLimitMinutes: 60,
    acceptanceRate: 'Project',
    constraints: [
      'Detect exported functions and signatures from source code before generating tests.',
      'Cover boundary inputs: null/undefined, empty arrays, invalid dates, and thrown errors.',
      'Strip markdown code fences from AI output before writing test files.',
      'Support --dry-run preview output.'
    ],
    examples: [
      {
        input: 'Source: src/utils/helpers.js -> getTimeRemaining(targetDate)',
        output: 'Generates helpers.test.js covering future, expired, and invalid/null dates.'
      }
    ],
    starterCodes: {
      typescript: '// AI Project: Unit Test Generator CLI\nexport function extractExports(sourceCode: string): string[] {\n  // TODO: Parse exported functions and generate Vitest edge-case suite\n  return [];\n}',
      python: '# AI Project: Unit Test Generator CLI\ndef extract_functions(source: str):\n    # TODO: Parse functions and generate Pytest edge-case suite\n    return []',
      prompt: '# System Prompt — AI Test Generator\nGenerate deterministic unit tests covering happy paths and edge cases without markdown fences.'
    },
    testCases: [
      { id: 'testgen-1', input: 'Export Detector finds public functions', expected: 'Extracts function names accurately' },
      { id: 'testgen-2', input: 'Markdown Fence Sanitizer', expected: 'Produces runnable test file code' },
      { id: 'testgen-3', input: 'Edge-Case Coverage', expected: 'Tests null, empty, and error states' }
    ]
  },
  {
    title: 'Autonomous Bug Triage & Patch Planner Agent',
    slug: 'ai-bug-triage-agent',
    description:
      'Build a multi-step AI engineering agent with tool-calling that reads a bug report and stack trace, searches codebase files safely, diagnoses root cause, and proposes a patch plan.',
    difficulty: 'Hard',
    category: 'AI Agents',
    xpReward: 450,
    timeLimitMinutes: 120,
    acceptanceRate: 'Project',
    constraints: [
      'Implement a bounded tool-calling loop with a strict maxSteps safety limit.',
      'Provide path-sandboxed read-only tools preventing directory traversal.',
      'Identify severity (P0-P3), root-cause file path, and proposed patch.',
      'Require explicit developer approval before modifying any file.'
    ],
    examples: [
      {
        input: 'Report: "SoloArena crashes with ReferenceError: Link is not defined"',
        output: '{"severity":"P1","rootCauseFile":"src/pages/SoloArena.jsx","requiresApproval":true}'
      }
    ],
    starterCodes: {
      typescript: '// AI Project: Autonomous Bug Triage Agent\nexport async function triageBugReport(issueText: string) {\n  // TODO: Implement bounded tool-calling loop with path-safe search/read tools\n  return null;\n}',
      python: '# AI Project: Autonomous Bug Triage Agent\ndef triage_bug_report(issue_text: str):\n    # TODO: Implement bounded agent loop and emit structured triage report\n    return None',
      prompt: '# System Prompt — Bug Triage Agent\nUse searchCode and readLines within budget to output severity, rootCauseFile, and patch plan.'
    },
    testCases: [
      { id: 'triage-1', input: 'Path Sandbox blocks "../.env" traversal', expected: 'Throws security error outside repo root' },
      { id: 'triage-2', input: 'Bounded Agent Loop stops cleanly at maxSteps', expected: 'Terminates within step budget' },
      { id: 'triage-3', input: 'Structured Triage Report', expected: 'Outputs verified root-cause file and fix plan' }
    ]
  }
];

module.exports = {
  LEGACY_DSA_SLUGS,
  LEGACY_FAKE_HACKATHON_SLUGS,
  AI_PROJECT_CHALLENGES
};
