// V4 learning-path recommendations. Local-only, deterministic and no account required.
export const LEVELS = ["beginner", "intermediate", "advanced"];
export const PATHS = {
  "AI fundamentals": {
    beginner: ["what-is-ai", "generative-ai", "large-language-models", "prompt-engineering"],
    intermediate: ["transformers", "tokens", "context-windows", "embeddings"],
    advanced: ["rag", "fine-tuning", "ai-evaluation", "how-to-reduce-hallucinations"]
  },
  "Build AI agents": {
    beginner: ["large-language-models", "prompt-engineering", "ai-agents", "agent-tools"],
    intermediate: ["function-calling", "mcp", "agent-memory", "agentic-workflows"],
    advanced: ["multi-agent-systems", "rag", "ai-evaluation", "agentic-workflows"]
  },
  "Learn programming": {
    beginner: ["python", "javascript", "git", "github"],
    intermediate: ["python-for-ai", "typescript", "nodejs", "react"],
    advanced: ["calling-ai-apis-with-python", "rest-apis", "api-authentication", "model-apis"]
  },
  "Digital foundations": {
    beginner: ["what-is-an-api", "what-is-json", "html-and-css", "git"],
    intermediate: ["github", "rest-apis", "json-validation", "sql"],
    advanced: ["typescript", "react", "nodejs", "containers"]
  },
  "Cybersecurity & privacy": {
    beginner: ["api-keys", "authentication-vs-authorization", "ai-privacy-and-security", "prompt-injection"],
    intermediate: ["api-authentication", "oauth", "mcp-security", "integration-permissions"],
    advanced: ["mcp-authorization", "red-teaming", "owasp-llm-top-10", "ai-governance"]
  },
  "Data & databases": {
    beginner: ["sql", "postgresql", "mysql", "sqlite"],
    intermediate: ["mongodb", "sql-vs-nosql", "json-schema", "json-validation"],
    advanced: ["databases-for-ai-apps", "pgvector", "vector-databases", "choosing-a-vector-store"]
  },
  "Cloud & infrastructure": {
    beginner: ["containers", "docker", "local-ai", "local-ai-vs-cloud-ai"],
    intermediate: ["aws-fundamentals", "azure-fundamentals", "gcp-fundamentals", "cicd"],
    advanced: ["gpus-and-ai-accelerators", "model-serving-and-inference", "vllm", "mlops"]
  }
};
export function recommendPath(topic, level, pages) {
  if (!Object.hasOwn(PATHS, topic) || !LEVELS.includes(level)) return [];
  const lookup = new Map(pages.map(p => [p.id, p]));
  return PATHS[topic][level].filter(id => lookup.has(id)).map(id => lookup.get(id));
}

export const LEVEL_DETAILS = {
  beginner: 'Start here if these concepts are new to you. No previous AI experience required.',
  intermediate: 'Build on the basics and connect the concepts to practical applications.',
  advanced: 'Explore implementation choices, trade-offs, and deeper applications. Familiarity with the basics is recommended.'
};
export const TOPIC_GOALS = {
  'AI fundamentals': 'Understand how AI works, steer language models, and judge their results.',
  'Build AI agents': 'Follow the journey from model responses to tools, memory, and reliable workflows.',
  'Learn programming': 'Build a foundation in programming languages, developer tools, and application development.',
  'Digital foundations': 'Build confidence with the building blocks of modern digital products: APIs, data formats, websites, version control, and application architecture.',
  'Cybersecurity & privacy': 'Understand practical security foundations, identity and access, privacy, and the risks that come with connected applications and AI.',
  'Data & databases': 'Learn how structured data is represented, queried, stored, and retrieved across relational, document, and vector databases.',
  'Cloud & infrastructure': 'Understand where applications run, how they are packaged and deployed, and the infrastructure behind modern AI systems.'
};
