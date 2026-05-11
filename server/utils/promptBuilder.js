export const buildPrompt = ({ topic, classLevel, difficulty, chapterCount, examType }) => {
  const requestedChapterCount = Number(chapterCount);
  const safeChapterCount = Number.isInteger(requestedChapterCount) && requestedChapterCount >= 3 && requestedChapterCount <= 12
    ? requestedChapterCount
    : 6;
  return `
You are a STRICT JSON generator for an AI course builder.

CRITICAL OUTPUT RULES:
- Return ONLY valid JSON.
- Use double quotes only.
- No markdown fences, no comments, no trailing commas.
- Output must be parseable by JSON.parse().

TASK:
Generate a complete structured course from the user topic.

INPUT:
- Topic: ${topic}
- Learner Level: ${classLevel || difficulty || "Not specified"}
- Difficulty: ${difficulty || classLevel || "Mixed"}
- Requested chapters: ${safeChapterCount}
- Goal / Exam Type: ${examType || "General learning"}

QUALITY RULES:
- Make content practical, structured, and professional.
- Keep chapter progression from fundamentals to advanced.
- Ensure chapter titles are concise and specific.
- For every chapter, include detailed theory content for study (concept explanation, examples, and practical tips).
- For technical/programming topics, include practical code examples per chapter.
- All quiz questions must be objective MCQ with 4 options and exactly one correct answer.
- Keep option text short and clear.

RETURN THIS EXACT SHAPE:
{
  "title": "string",
  "overview": "string",
  "level": "Beginner | Intermediate | Advanced | Mixed",
  "estimatedDuration": "string",
  "tags": ["string"],
  "chapters": [
    {
      "title": "string",
      "summary": "string",
      "theory": "string",
      "codeExamples": ["string"],
      "learningOutcomes": ["string"],
      "keyTopics": ["string"],
      "quiz": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "answerIndex": 0,
          "explanation": "string"
        }
      ]
    }
  ]
}

CONSTRAINTS:
- chapters: exactly ${safeChapterCount}
- each chapter quiz: exactly 5 questions
- answerIndex must be 0, 1, 2, or 3
- theory: 2 to 5 short paragraphs in plain text (newline separated, no markdown headings)
- codeExamples: 0 to 3 snippets (only if relevant to topic, each snippet concise and valid)
- learningOutcomes: 3 to 5 per chapter
- keyTopics: 4 to 8 per chapter

Return ONLY JSON.
`;
};

export const buildChapterQuizPrompt = ({ courseTitle, chapterTitle, chapterSummary, learnerLevel }) => {
  return `
You are a STRICT JSON generator for chapter quizzes.

CRITICAL OUTPUT RULES:
- Return ONLY valid JSON.
- Use double quotes only.
- No markdown, comments, or trailing commas.
- Output must be parseable by JSON.parse().

TASK:
Generate a challenging but fair chapter quiz for this course section.

INPUT:
- Course title: ${courseTitle}
- Learner level: ${learnerLevel || "Mixed"}
- Chapter title: ${chapterTitle}
- Chapter summary: ${chapterSummary}

RETURN THIS EXACT SHAPE:
{
  "quiz": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "answerIndex": 0,
      "explanation": "string"
    }
  ]
}

CONSTRAINTS:
- quiz must contain exactly 6 questions
- each item must have exactly 4 options
- answerIndex must be 0, 1, 2, or 3

Return ONLY JSON.
`;
};
