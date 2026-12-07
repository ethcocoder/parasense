const TOPIC_WORDS: Record<string, string[]> = {
  Work: ["work", "meeting", "project", "client", "deadline", "office", "email"],
  Planning: ["plan", "today", "tomorrow", "week", "schedule", "remember", "todo"],
  Health: ["sleep", "gym", "health", "walk", "tired", "food", "doctor"],
  Relationships: ["friend", "family", "partner", "mom", "dad", "conversation"],
  Ideas: ["idea", "build", "learn", "create", "design", "think", "interesting"],
};

const STOP_WORDS = new Set("the and that this with have from your you for are was but not just about what when how can should would could into my our its they them then than really very more some like been were will has had i a an to of in on is it me we as at be do so if or im dont".split(/\\s+/));

export type PatternResult = {
  topics: string[];
  mood: string;
  activeWindow: string;
  recurringPhrase: string | null;
  summary: string;
};

export function extractPatterns(messages: { text: string; messageDate: Date }[]): PatternResult {
  if (!messages.length) return { topics: [], mood: "Waiting", activeWindow: "No activity yet", recurringPhrase: null, summary: "Connect the bot and ParaSense will learn from your own messages." };
  const corpus = messages.map(m => m.text.toLowerCase()).join(" ");
  const scoredTopics = Object.entries(TOPIC_WORDS).map(([topic, words]) => ({ topic, score: words.reduce((sum, word) => sum + (corpus.match(new RegExp(`\\b${word}\\b`, "g")) || []).length, 0) })).filter(x => x.score).sort((a, b) => b.score - a.score);
  const positive = ["good", "great", "happy", "love", "excited", "nice", "progress", "win"].reduce((n, w) => n + (corpus.match(new RegExp(`\\b${w}\\b`, "g")) || []).length, 0);
  const negative = ["bad", "sad", "angry", "stress", "stressed", "worried", "hard", "hate", "tired"].reduce((n, w) => n + (corpus.match(new RegExp(`\\b${w}\\b`, "g")) || []).length, 0);
  const mood = positive > negative + 1 ? "Upbeat" : negative > positive + 1 ? "Heavy" : "Balanced";
  const hours = messages.map(m => m.messageDate.getHours());
  const counts = Array.from({ length: 24 }, (_, hour) => ({ hour, count: hours.filter(h => h === hour).length })).sort((a, b) => b.count - a.count);
  const peak = counts[0]?.hour ?? 12;
  const activeWindow = peak < 6 ? "Late night" : peak < 12 ? "Morning" : peak < 18 ? "Afternoon" : "Evening";
  const tokens = corpus.match(/[a-z][a-z’']+/g) ?? [];
  const frequencies = new Map<string, number>();
  tokens.filter(t => t.length > 3 && !STOP_WORDS.has(t)).forEach(t => frequencies.set(t, (frequencies.get(t) ?? 0) + 1));
  const recurringPhrase = [...frequencies.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const topics = scoredTopics.slice(0, 3).map(x => x.topic);
  const topicText = topics.length ? topics.join(", ").toLowerCase() : "a mix of topics";
  return { topics, mood, activeWindow, recurringPhrase, summary: `Your recent messages lean toward ${topicText}. The overall tone reads ${mood.toLowerCase()}, with most activity in the ${activeWindow.toLowerCase()}.` };
}
