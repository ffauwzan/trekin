import { describe, expect, it } from "vitest"
import { SUBTES, TOTAL_MATERI } from "../../../../core/config/constants"
import { getTopicStudyContent, type QuizQuestion } from "./study-content"

const EXPECTED_QUESTION_COUNT: Record<string, number> = {
  pu: 3,
  ppu: 3,
  pbm: 3,
  pk: 2,
  lbi: 3,
  lbe: 2,
  pm: 2,
}

const STOP_WORDS = new Set([
  "dan",
  "atau",
  "serta",
  "pada",
  "dalam",
  "yang",
  "dari",
  "untuk",
  "dengan",
  "terhadap",
  "secara",
  "sebagai",
  "adalah",
  "ke",
  "di",
  "the",
  "and",
  "or",
  "of",
  "to",
  "in",
  "on",
  "a",
  "an",
  "as",
  "for",
])

const allTopics = SUBTES.flatMap((subtes) =>
  subtes.items.map((topicTitle, itemIndex) => ({
    subtesId: subtes.id,
    itemIndex,
    topicTitle,
    content: getTopicStudyContent(subtes.id, itemIndex, topicTitle),
  }))
)

const allQuestions = allTopics.flatMap((topic) =>
  topic.content.questions.map((question) => ({
    ...topic,
    question,
  }))
)

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase()
}

function allStringValues(question: QuizQuestion): string[] {
  return [
    question.id,
    question.passage ?? "",
    question.prompt,
    ...question.options,
    question.explanation,
  ]
}

function topicTokens(title: string): string[] {
  return title
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((token) => token.replace(/^(ber|me|pe|di|ke|ter)/, ""))
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token))
}

describe("study content", () => {
  it("provides content for all 80 topics, matching the total in constants", () => {
    expect(TOTAL_MATERI).toBe(80)
    expect(allTopics).toHaveLength(TOTAL_MATERI)
    expect(new Set(allTopics.map((topic) => topic.subtesId)).size).toBe(
      SUBTES.length
    )
  })

  it("has the agreed question count for every subtest and 192 questions overall", () => {
    for (const subtes of SUBTES) {
      const topics = allTopics.filter((topic) => topic.subtesId === subtes.id)
      expect(topics).toHaveLength(subtes.items.length)

      const expectedPerTopic = EXPECTED_QUESTION_COUNT[subtes.id]
      for (const topic of topics) {
        expect(
          topic.content.questions,
          `${subtes.id}:${topic.itemIndex} ${topic.topicTitle}`
        ).toHaveLength(expectedPerTopic)
      }
    }

    expect(allQuestions).toHaveLength(192)
  })

  it("gives every topic its own non-generic guide", () => {
    const summaries = allTopics.map((topic) =>
      normalizeText(topic.content.summary)
    )
    const traps = allTopics.map((topic) =>
      normalizeText(topic.content.commonTrap)
    )

    expect(new Set(summaries).size).toBe(allTopics.length)
    expect(new Set(traps).size).toBe(allTopics.length)

    for (const topic of allTopics) {
      const { summary, keyPoints, commonTrap, questions } = topic.content
      expect(summary.length, topic.topicTitle).toBeGreaterThan(30)
      expect(keyPoints.length, topic.topicTitle).toBeGreaterThanOrEqual(3)
      expect(keyPoints.every((point) => point.trim().length > 15)).toBe(true)
      expect(commonTrap.trim().length, topic.topicTitle).toBeGreaterThan(20)
      expect(questions.length).toBeGreaterThanOrEqual(2)

      const guideText = normalizeText(
        [summary, ...keyPoints, commonTrap].join(" ")
      )
      expect(guideText, topic.topicTitle).not.toContain("topicTitle")
      expect(guideText, topic.topicTitle).not.toMatch(/\bgen-\d/)
      expect(guideText, topic.topicTitle).not.toMatch(/\bbacaan umum\b/)

      const tokens = topicTokens(topic.topicTitle)
      expect(
        tokens.some((token) => guideText.includes(token)),
        `${topic.subtesId}:${topic.itemIndex} ${topic.topicTitle}`
      ).toBe(true)
    }
  })

  it("uses unique sequential question ids scoped to each topic", () => {
    const ids = allQuestions.map((entry) => entry.question.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const topic of allTopics) {
      const expectedPrefix = `${topic.subtesId}-${topic.itemIndex}-`
      topic.content.questions.forEach((question, questionIndex) => {
        expect(question.id).toBe(`${expectedPrefix}${questionIndex + 1}`)
      })
    }
  })

  it("does not reuse the same question across topics", () => {
    const prompts = allQuestions.map((entry) =>
      normalizeText(entry.question.prompt)
    )
    const questionSignatures = allQuestions.map((entry) =>
      normalizeText(
        `${entry.question.passage ?? ""}|${entry.question.prompt}|${entry.question.options.join("|")}`
      )
    )
    const optionSets = allQuestions.map((entry) =>
      [...entry.question.options].map(normalizeText).sort().join("|")
    )

    expect(new Set(prompts).size).toBe(prompts.length)
    expect(new Set(questionSignatures).size).toBe(questionSignatures.length)
    expect(new Set(optionSets).size).toBe(optionSets.length)
  })

  it("keeps every question well-formed and unambiguous by structure", () => {
    for (const entry of allQuestions) {
      const { question, subtesId, itemIndex } = entry
      const label = `${subtesId}:${itemIndex} ${question.id}`

      expect(question.prompt.trim().length, label).toBeGreaterThan(10)
      expect(question.options, label).toHaveLength(5)
      expect(
        new Set(question.options.map((option) => option.trim())).size,
        `${label} duplicate option`
      ).toBe(5)
      expect(question.options.every((option) => option.trim().length > 0)).toBe(
        true
      )
      expect(Number.isInteger(question.correctIndex), label).toBe(true)
      expect(question.correctIndex, label).toBeGreaterThanOrEqual(0)
      expect(question.correctIndex, label).toBeLessThan(question.options.length)
      expect(question.explanation.trim().length, label).toBeGreaterThan(25)
      expect(question.explanation.toLowerCase(), label).not.toContain(
        "topicTitle"
      )

      if (/bacaan tersebut|teks tersebut|passage (above|below)|bacaan di atas/i.test(question.prompt)) {
        expect(question.passage?.trim().length, `${label} missing passage`).toBeGreaterThan(
          20
        )
      }

      const serialized = allStringValues(question).join(" ")
      expect(serialized, label).not.toMatch(/\bPUEBI\b/i)
      expect(serialized, label).not.toMatch(/\bLBI\b/)
      expect(serialized, label).not.toContain("*")
    }
  })

  it("throws a clear error when content is requested out of range", () => {
    expect(() => getTopicStudyContent("pu", 99, "Topik tidak ada")).toThrow(
      /tidak tersedia/
    )
    expect(() => getTopicStudyContent("not-a-subtest", 0, "Topik")).toThrow(
      /tidak tersedia/
    )
  })
})
