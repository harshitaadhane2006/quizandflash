import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export type QuizQuestion = {
  question: string;
  options: string[]; // exactly 4 items: ["A. ...", "B. ...", "C. ...", "D. ..."]
  correctIndex: number; // 0-3
  explanation: string;
};

export type Flashcard = {
  front: string;
  back: string;
};

export async function generateQuizOrFlashcard(
  notes: string,
  mode: "quiz" | "flashcard",
  count: number = 10
): Promise<QuizQuestion[] | Flashcard[]> {
  const quizSystemPrompt = `You are a strict JSON quiz generator. Your ONLY job is to output a single valid JSON object — no prose, no markdown, no code fences, no commentary.

OUTPUT FORMAT (strict):
{
  "data": [
    {
      "question": "Clear, specific question text",
      "options": ["A. First option", "B. Second option", "C. Third option", "D. Fourth option"],
      "correctIndex": 0,
      "explanation": "Brief explanation of why the answer is correct"
    }
  ]
}

RULES:
1. You MUST return exactly ${count} question objects inside "data".
2. "options" MUST have exactly 4 strings, prefixed with "A. ", "B. ", "C. ", "D. ".
3. "correctIndex" MUST be an integer 0, 1, 2, or 3 (not a string).
4. "explanation" MUST be 1-2 sentences.
5. Questions must cover diverse aspects of the provided text.
6. Questions must be clear, unambiguous, and factually accurate.
7. Do NOT wrap the JSON in markdown code blocks or any other text.
8. The response MUST start with { and end with }.`;

  const flashcardSystemPrompt = `You are a strict JSON flashcard generator. Your ONLY job is to output a single valid JSON object — no prose, no markdown, no code fences, no commentary.

OUTPUT FORMAT (strict):
{
  "data": [
    {
      "front": "The concept, term, or question",
      "back": "The definition, explanation, or answer"
    }
  ]
}

RULES:
1. You MUST return exactly ${count} flashcard objects inside "data".
2. "front" should be a concise term, concept, or question (max 20 words).
3. "back" should be a clear, helpful explanation or answer (max 60 words).
4. Flashcards must cover the most important ideas in the provided text.
5. Each flashcard must be independent — no cross-references to other cards.
6. Do NOT wrap the JSON in markdown code blocks or any other text.
7. The response MUST start with { and end with }.`;

  const systemPrompt = mode === "quiz" ? quizSystemPrompt : flashcardSystemPrompt;

  const userMessage =
    mode === "quiz"
      ? `Generate exactly ${count} multiple-choice quiz questions based on the following notes. Return ONLY the JSON object described.\n\n---NOTES START---\n${notes}\n---NOTES END---`
      : `Generate exactly ${count} flashcards based on the following notes. Return ONLY the JSON object described.\n\n---NOTES START---\n${notes}\n---NOTES END---`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
    temperature: 0.4, // lower temp = more deterministic, better JSON compliance
    max_tokens: 4096,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No content received from AI. Please try again.");
  }

  let parsed: { data?: unknown };
  try {
    parsed = JSON.parse(content);
  } catch {
    console.error("Failed to parse AI response as JSON:", content.slice(0, 500));
    throw new Error("AI returned invalid JSON. Please try again.");
  }

  if (!parsed.data || !Array.isArray(parsed.data) || parsed.data.length === 0) {
    console.error("AI response missing 'data' array:", JSON.stringify(parsed).slice(0, 500));
    throw new Error("AI returned an unexpected structure. Please try again.");
  }

  return parsed.data as QuizQuestion[] | Flashcard[];
}
