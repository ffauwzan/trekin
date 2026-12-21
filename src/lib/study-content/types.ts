export interface QuizQuestion {
  id: string
  passage?: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface TopicStudyContent {
  summary: string
  keyPoints: string[]
  commonTrap: string
  questions: QuizQuestion[]
}
