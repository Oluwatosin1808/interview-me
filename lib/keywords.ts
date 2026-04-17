export const questionKeywords: Record<string, string[][]> = {
  "product-designer": [
    // Q1: Redesigned product
    ["problem", "research", "user", "solution", "feedback", "design", "testing"],
    // Q2: Stakeholder feedback
    ["listen", "understand", "compromise", "explain", "data", "discussion"],
    // Q3: User research
    ["research", "user", "interview", "survey", "test", "validate"],
    // Q4: Failed product
    ["failed", "learn", "mistake", "improve", "iteration", "feedback"],
    // Q5: Balance aesthetics and functionality
    ["balance", "aesthetics", "function", "tradeoff", "user", "practical"]
  ],
  "frontend-developer": [
    // Q1: let/const/var
    ["let", "const", "var", "scope", "hoisting", "block", "global"],
    // Q2: React re-rendering
    ["memo", "usecallback", "state", "props", "optimize", "dependency"],
    // Q3: Complex bug
    ["debug", "tools", "console", "trace", "test", "reproduce"],
    // Q4: Synchronous/Asynchronous
    ["async", "await", "promise", "callback", "sync", "timing"],
    // Q5: Maintainable code
    ["readable", "comment", "naming", "structure", "test", "documentation"]
  ],
  "product-manager": [
    // Q1: Strategy
    ["strategy", "roadmap", "goal", "metric", "timeline", "stakeholder"],
    // Q2: Prioritize features
    ["prioritize", "impact", "effort", "user", "business", "value"],
    // Q3: Data-driven decision
    ["data", "metric", "analysis", "decision", "user", "result"],
    // Q4: Balance needs
    ["balance", "customer", "business", "engineering", "communicate", "tradeoff"],
    // Q5: Well-designed product
    ["design", "user", "simple", "intuitive", "accessibility", "elegant"]
  ],
  "data-analyst": [
    // Q1: Insight discovery
    ["insight", "data", "analysis", "discovery", "impact", "business"],
    // Q2: Metric dropped
    ["investigate", "analysis", "root", "cause", "hypothesis", "test"],
    // Q3: Correlation vs causation
    ["correlation", "causation", "relationship", "variable", "confound"],
    // Q4: Data visualization
    ["visualization", "tool", "chart", "tableau", "python", "insight"],
    // Q5: Data quality
    ["quality", "validation", "check", "accuracy", "clean", "process"]
  ],
  "data-scientist": [
    // Q1: Machine learning model
    ["model", "train", "data", "feature", "algorithm", "validation"],
    // Q2: Overfitting
    ["overfit", "regularization", "validation", "test", "generalize", "tune"],
    // Q3: Communicate analysis
    ["communicate", "stakeholder", "simple", "visual", "insight", "business"],
    // Q4: Supervised/Unsupervised
    ["supervised", "unsupervised", "label", "cluster", "regression", "classification"],
    // Q5: Deep learning
    ["deep", "neural", "network", "layer", "training", "challenge"]
  ],
  "social-media-manager": [
    // Q1: Content strategy
    ["strategy", "content", "audience", "platform", "engagement", "brand"],
    // Q2: Campaign metrics
    ["campaign", "metric", "engagement", "reach", "impact", "analyze"],
    // Q3: Negative comments
    ["respond", "professional", "empathy", "solution", "transparent", "community"],
    // Q4: Tools
    ["tool", "analytics", "buffer", "hootsuite", "schedule", "manage"],
    // Q5: Stay updated
    ["trend", "algorithm", "update", "follow", "experiment", "learning"]
  ],
  "graphic-designer": [
    // Q1: Creative process
    ["research", "brainstorm", "sketch", "concept", "inspiration", "process"],
    // Q2: Visual consistency
    ["consistency", "brand", "guideline", "style", "palette", "typography"],
    // Q3: Proud project
    ["design", "choice", "visual", "message", "creative", "goal"],
    // Q4: Feedback incorporation
    ["feedback", "iterate", "improve", "vision", "balance", "collaboration"],
    // Q5: Design software
    ["adobe", "figma", "illustrator", "photoshop", "proficient", "skill"]
  ]
};

export function extractKeywords(
  text: string,
  role: string,
  questionIndex: number
): string[] {
  const lowerText = text.toLowerCase();
  const roleKeywords = questionKeywords[role];

  if (!roleKeywords || !roleKeywords[questionIndex]) {
    return [];
  }

  const questionKeywordList = roleKeywords[questionIndex];
  return questionKeywordList.filter((keyword) => lowerText.includes(keyword));
}

export function hasRelevantKeywords(
  text: string,
  role: string,
  questionIndex: number,
  minimumKeywords: number = 2
): boolean {
  const foundKeywords = extractKeywords(text, role, questionIndex);
  return foundKeywords.length >= minimumKeywords;
}
