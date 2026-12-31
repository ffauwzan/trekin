import { SUBTES } from "../../../../core/config/constants"
import { LBE_CONTENT } from "./study-content/lbe"
import { LIP_CONTENT } from "./study-content/lip"
import { PBM_CONTENT } from "./study-content/pbm"
import { PK_FIRST_HALF } from "./study-content/pk-a"
import { PK_SECOND_HALF } from "./study-content/pk-b"
import { PM_CONTENT } from "./study-content/pm"
import { PPU_CONTENT } from "./study-content/ppu"
import { PU_CONTENT } from "./study-content/pu"
import type { TopicStudyContent } from "./study-content/types"

export type { QuizQuestion, TopicStudyContent } from "./study-content/types"

const CONTENT_BY_SUBTES: Record<string, readonly TopicStudyContent[]> = {
  pu: PU_CONTENT,
  ppu: PPU_CONTENT,
  pbm: PBM_CONTENT,
  pk: [...PK_FIRST_HALF, ...PK_SECOND_HALF],
  lbi: LIP_CONTENT,
  lbe: LBE_CONTENT,
  pm: PM_CONTENT,
}

export function getTopicStudyContent(
  subtesId: string,
  itemIndex: number,
  topicTitle: string
): TopicStudyContent {
  const content = CONTENT_BY_SUBTES[subtesId]?.[itemIndex]
  if (!content) {
    const subtes = SUBTES.find((item) => item.id === subtesId)
    const topic = subtes?.items[itemIndex] ?? topicTitle
    throw new Error(
      `Konten studi untuk ${subtesId}:${itemIndex} (${topic}) tidak tersedia.`
    )
  }
  return content
}
