// Small, deterministic knowledge checks. No network calls; answers are evaluated in the browser.
export const ASSESSMENTS = {
  "Digital foundations": [
    { question: "What is an API mainly used for?", options: ["To let software systems communicate", "To design page colours", "To store a laptop battery charge"], answer: 0, explanation: "An API defines how one piece of software can request data or actions from another." },
    { question: "What is JSON commonly used to represent?", options: ["A video codec", "Structured data as text", "A network cable"], answer: 1, explanation: "JSON represents structured data using objects, arrays, strings, numbers, booleans and null." },
    { question: "What does Git help a developer do?", options: ["Track and manage changes to files", "Encrypt every internet connection", "Host a website automatically"], answer: 0, explanation: "Git records changes over time so developers can compare, branch and collaborate on versions." }
  ],
  "AI fundamentals": [
    { question: "What is machine learning?", options: ["A way to write every rule by hand", "A field where systems learn patterns from data", "A type of computer monitor"], answer: 1, explanation: "Machine learning fits models to examples so they can make predictions or decisions on new inputs." },
    { question: "What does an LLM generally do when generating text?", options: ["Predicts likely next tokens", "Looks up every sentence in a fixed answer book", "Guarantees that each statement is true"], answer: 0, explanation: "An LLM generates text token by token based on learned patterns and its current context; this does not guarantee factual accuracy." },
    { question: "What is an AI hallucination?", options: ["A computer screen defect", "A fluent but false or unsupported output", "A model running out of battery"], answer: 1, explanation: "A hallucination is output that sounds plausible but is false, invented or not supported by the available evidence." }
  ],
  "Build AI agents": [
    { question: "What most clearly distinguishes an AI agent from a simple one-shot model response?", options: ["An action-and-observation loop that can use tools", "A larger screen", "A longer system prompt by itself"], answer: 0, explanation: "An agent can choose actions, call tools, inspect results and continue until it finishes or reaches a limit." },
    { question: "Who actually executes a tool call requested by a model?", options: ["The model always executes it directly", "The surrounding application or runtime", "The user's browser history"], answer: 1, explanation: "The model proposes a structured tool call; the application must validate permissions and execute it." },
    { question: "Why should an agent have permission limits and step limits?", options: ["To reduce unintended actions and runaway loops", "To make its answers sound more confident", "To remove the need for testing"], answer: 0, explanation: "Least privilege, approval gates and bounded steps reduce the impact of mistakes and malicious instructions." }
  ],
  "Learn programming": [
    { question: "What is JavaScript commonly used for on websites?", options: ["Adding behaviour and interactivity", "Defining the page's semantic structure only", "Replacing the operating system"], answer: 0, explanation: "HTML structures a page, CSS styles it, and JavaScript adds behaviour and interactivity." },
    { question: "What is a variable?", options: ["A named place to hold a value", "A type of internet connection", "A command that always deletes files"], answer: 0, explanation: "A variable is a name that refers to a value your program can use and, depending on the language, update." },
    { question: "Why do developers write tests?", options: ["To prove software can never fail", "To check expected behaviour and catch regressions", "To replace documentation and code review"], answer: 1, explanation: "Tests check defined behaviour and help detect when a change breaks something that previously worked." }
  ],
  "Cybersecurity & privacy": [
    { question: "What is authentication?", options: ["Verifying who or what is requesting access", "Choosing which actions an account may perform", "Compressing a file"], answer: 0, explanation: "Authentication establishes identity. Authorization decides what that identity is allowed to do." },
    { question: "What does least privilege mean?", options: ["Give every user administrator access", "Grant only the access needed for a task", "Disable all logging"], answer: 1, explanation: "Least privilege limits accounts, services and applications to the minimum permissions required." },
    { question: "Why is it risky to paste sensitive data into an unfamiliar AI service?", options: ["The service may process or retain the data under its own terms", "The text automatically becomes encrypted only for you", "The data is guaranteed to disappear immediately"], answer: 0, explanation: "Understand the provider's data handling, retention and training settings before sharing confidential or personal information." }
  ],
  "Data & databases": [
    { question: "How is data commonly organised in a relational database?", options: ["Tables with rows and columns", "Only as audio recordings", "As unstructured screenshots"], answer: 0, explanation: "Relational databases organise data into tables and define relationships using keys." },
    { question: "What is SQL mainly used for?", options: ["Querying and managing relational data", "Editing photographs", "Streaming live video"], answer: 0, explanation: "SQL is the standard language used to define, query and modify data in relational database systems." },
    { question: "What is an index in a database?", options: ["A structure that can speed up data lookup", "A guaranteed way to make every query faster", "A backup copy of the whole internet"], answer: 0, explanation: "Indexes can accelerate selected queries, but they use storage and can add work to writes; they should be chosen based on query patterns." }
  ],
  "Cloud & infrastructure": [
    { question: "What does a container package?", options: ["An application and its runtime dependencies", "A physical server rack", "A user password vault"], answer: 0, explanation: "Containers package an application with its dependencies so it can run consistently across supported environments." },
    { question: "What is CI/CD intended to automate?", options: ["Building, testing and delivering software changes", "Writing product requirements without people", "Guaranteeing that production never has an outage"], answer: 0, explanation: "CI/CD automates parts of integration, testing and delivery; it improves repeatability but does not guarantee zero failures." },
    { question: "What is an important trade-off when choosing local versus cloud AI?", options: ["Privacy, cost, hardware and capability", "Only the colour of the user interface", "Whether the model has a keyboard"], answer: 0, explanation: "Local and cloud approaches differ in data control, operating cost, available hardware, model capability and maintenance." }
  ]
};

export function gradeAssessment(topic, answers) {
  const questions = ASSESSMENTS[topic] || [];
  const results = questions.map((question, index) => ({
    correct: Number(answers?.[index]) === question.answer,
    explanation: question.explanation
  }));
  return { score: results.filter(result => result.correct).length, total: questions.length, results };
}
