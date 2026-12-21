import type { TopicStudyContent } from "./types"

export const LBE_CONTENT: TopicStudyContent[] = [
  {
    summary:
      "Main idea and purpose questions test whether you understand the central claim of a passage and why the author wrote it.",
    keyPoints: [
      "Focus on thesis statements in the opening paragraph and the concluding synthesis.",
      "Check the verb of purpose options ('to criticize', 'to illustrate', 'to propose') against the text's tone.",
      "Reject choices that are either too narrow (one detail) or too broad (beyond the passage).",
    ],
    commonTrap:
      "Selecting a true detail from paragraph 2 as the main idea of the entire multi-paragraph passage.",
    questions: [
      {
        id: "lbe-0-1",
        passage:
          "While urban vertical farms dramatically reduce water usage and transportation emissions, their heavy reliance on artificial LED lighting creates substantial electricity costs. Consequently, researchers argue that vertical agriculture works best as a complement to—rather than a replacement for—traditional open-field farming.",
        prompt: "What is the author's primary purpose in this passage?",
        options: [
          "To urge cities to replace all rural farms with indoor vertical facilities.",
          "To evaluate both the environmental benefits and energy constraints of vertical farming.",
          "To prove that LED lighting technology is unsuitable for food production.",
          "To compare the nutritional quality of indoor crops with organic produce.",
          "To criticize municipal governments for ignoring agricultural subsidies.",
        ],
        correctIndex: 1,
        explanation:
          "The passage balances benefits (less water and transport emissions) with limitations (electricity costs) and concludes with a complementary role, matching option B.",
      },
      {
        id: "lbe-0-2",
        passage:
          "Many schools have replaced printed textbooks with tablets. Supporters point to lower printing costs and instant updates, while critics worry about screen fatigue and unequal internet access. The debate therefore centers less on technology itself than on whether schools can provide equitable support.",
        prompt: "What is the main idea of the passage?",
        options: [
          "Tablets are always better than printed textbooks.",
          "The textbook-to-tablet shift depends on equitable support, not just the technology.",
          "Schools should ban tablets because of screen fatigue.",
          "Printing textbooks has become more expensive than tablets.",
          "Internet access is equal in all schools.",
        ],
        correctIndex: 1,
        explanation:
          "The last sentence states the central claim: the debate is less about technology than about whether schools can provide equitable support.",
      },
    ],
  },
  {
    summary:
      "Detail questions ask for information stated explicitly or clearly implied in a specific part of the passage.",
    keyPoints: [
      "Locate the keyword or paraphrase of the question in the passage first.",
      "Check dates, groups, and exceptions carefully before choosing.",
      "Do not import outside knowledge that is not stated in the text.",
    ],
    commonTrap:
      "Choosing an option that sounds generally true but is not supported by the specific details in the passage.",
    questions: [
      {
        id: "lbe-1-1",
        passage:
          "The city's new night bus service operates from 9 p.m. to 4 a.m. and runs every 20 minutes. Riders can buy a single ticket on board or use a monthly pass. During its first month, the service carried 12,000 passengers, mostly hospital and restaurant workers.",
        prompt: "Who made up most of the night bus passengers during its first month?",
        options: [
          "Hospital and restaurant workers",
          "University students",
          "Tourists",
          "Bus drivers",
          "Office workers on a day shift",
        ],
        correctIndex: 0,
        explanation:
          "The passage explicitly says the service carried 'mostly hospital and restaurant workers' during its first month.",
      },
      {
        id: "lbe-1-2",
        passage:
          "The museum will close its east wing for renovation starting on March 3. During the work, the main gallery and the café remain open, but guided tours are suspended. Visitors with tickets for canceled tours can request a refund at the front desk.",
        prompt: "Which of the following remains open during the renovation?",
        options: [
          "The east wing",
          "Guided tours",
          "The main gallery and the café",
          "The ticket office only",
          "The entire museum",
        ],
        correctIndex: 2,
        explanation:
          "The second sentence says the main gallery and the café remain open, while the east wing closes and guided tours are suspended.",
      },
    ],
  },
  {
    summary:
      "Inference questions ask for a logical conclusion that is not stated directly but is supported by clues in the passage.",
    keyPoints: [
      "Base every inference on specific evidence in the text.",
      "Choose the most modest conclusion that covers the evidence.",
      "Eliminate options that go far beyond the passage or contradict it.",
    ],
    commonTrap:
      "Overreading a correlation as proof of a cause, or choosing a dramatic conclusion that the passage does not fully support.",
    questions: [
      {
        id: "lbe-2-1",
        passage:
          "When the neighborhood library extended its weekend hours, visits by families rose sharply. However, the number of weekday visitors stayed almost the same. The library director concluded that the extension had attracted people who could not come during the week.",
        prompt: "Which conclusion is best supported by the passage?",
        options: [
          "The new weekend hours attracted visitors who were unable to come on weekdays.",
          "Weekday visitors stopped using the library.",
          "The library should close on weekdays.",
          "Families never visited the library before.",
          "The extension reduced the number of weekend visitors.",
        ],
        correctIndex: 0,
        explanation:
          "Weekend family visits rose sharply while weekday visits stayed almost the same, which supports the director's conclusion that the new hours attracted people who could not come during the week.",
      },
      {
        id: "lbe-2-2",
        passage:
          "A small bakery began posting its daily bread schedule online. Within two weeks, most of its afternoon bread was sold out before 3 p.m. The owner noticed that customers often arrived right after the online post.",
        prompt: "What can be inferred from the passage?",
        options: [
          "The online schedule probably influenced customers' arrival times.",
          "The bakery stopped baking bread in the afternoon.",
          "Online posts reduced bread sales.",
          "Customers preferred to buy bread only in the morning.",
          "The bakery had too few customers.",
        ],
        correctIndex: 0,
        explanation:
          "Customers often arrived right after the online post, and afternoon bread sold out earlier. This supports the inference that the schedule influenced when customers came.",
      },
    ],
  },
  {
    summary:
      "Vocabulary-in-context and pronoun-reference questions test your ability to use surrounding sentences to determine meaning and grammatical links.",
    keyPoints: [
      "Substitute each option into the original sentence and check whether it fits the meaning.",
      "For pronouns, identify the nearest logical noun phrase that matches number and sense.",
      "Watch for academic collocations such as 'hinges on' or 'accounts for'.",
    ],
    commonTrap:
      "Choosing a familiar dictionary meaning that does not fit the sentence, or linking a pronoun to the nearest noun without checking logic.",
    questions: [
      {
        id: "lbe-3-1",
        passage:
          "Although early electric vehicles suffered from limited battery range, rapid advances in solid-state chemistry have steadily narrowed the convenience gap with combustion cars. Still, widespread adoption hinges on expanding fast-charging networks in rural corridors.",
        prompt: "The word 'hinges' in the second sentence is closest in meaning to...",
        options: ["ignores", "depends", "competes", "hesitates", "declines"],
        correctIndex: 1,
        explanation:
          "In academic prose, 'hinges on' means 'depends critically on'—widespread adoption depends on expanding rural fast-charging networks.",
      },
      {
        id: "lbe-3-2",
        passage:
          "The city council approved the new bike-lane plan after a long hearing. Many shop owners opposed it, arguing that removing parking spaces would reduce their customers. The council, however, promised to add loading zones near stores.",
        prompt: "In the second sentence, the word 'it' refers to...",
        options: [
          "the city council",
          "the long hearing",
          "the new bike-lane plan",
          "removing parking spaces",
          "the group of shop owners",
        ],
        correctIndex: 2,
        explanation:
          "Shop owners opposed the new bike-lane plan, which had just been approved. The plan is the logical object of 'opposed', and removing parking spaces is given later as their reason.",
      },
    ],
  },
  {
    summary:
      "Tone and attitude questions ask you to identify the author's feeling or stance through word choice and emphasis.",
    keyPoints: [
      "Notice evaluative adjectives, adverbs, and punctuation that reveal attitude.",
      "Distinguish neutral reporting from criticism, praise, or skepticism.",
      "Check whether the author acknowledges opposing views or dismisses them.",
    ],
    commonTrap:
      "Assuming a passage is neutral just because it reports facts, when the author's word choices clearly show approval or criticism.",
    questions: [
      {
        id: "lbe-4-1",
        passage:
          "Once again, the transportation agency has announced a 'major improvement' that consists mainly of repainting bus stops. It has ignored the crowded routes that commuters have complained about for years. Calling this plan ambitious would be generous.",
        prompt: "What is the author's tone toward the transportation agency?",
        options: [
          "Supportive and admiring",
          "Skeptical and critical",
          "Neutral and objective",
          "Amused and playful",
          "Indifferent and uninterested",
        ],
        correctIndex: 1,
        explanation:
          "The scare quotes around 'major improvement', the word 'ignored', and the sarcastic final sentence all show a skeptical, critical tone.",
      },
      {
        id: "lbe-4-2",
        passage:
          "The new policy requires companies to publish wage ranges in job ads. This is a sensible step: it gives applicants basic information before they invest hours in interviews. Some employers complain about the cost, but transparency is not an unreasonable expectation.",
        prompt: "What is the author's attitude toward the wage-range policy?",
        options: [
          "Strongly opposed",
          "Favorable while acknowledging employer concerns",
          "Completely neutral",
          "Confused",
          "Angry at applicants",
        ],
        correctIndex: 1,
        explanation:
          "The author calls the policy 'sensible' and transparency 'not unreasonable', while acknowledging employers' cost complaint. That is favorable but balanced.",
      },
    ],
  },
  {
    summary:
      "Text organization questions test how sentences or paragraphs are arranged and what idea is likely to come before or after the passage.",
    keyPoints: [
      "Look for sequence markers (first, then, finally) and contrast markers (however, nevertheless).",
      "For preceding/following paragraph questions, follow the logical flow of ideas.",
      "Predict the next topic from the final sentence and overall structure.",
    ],
    commonTrap:
      "Choosing a next topic that is merely related to the passage's theme but does not logically follow from the ending.",
    questions: [
      {
        id: "lbe-5-1",
        passage:
          "First, the report explains why the old bridge needs repairs. It then describes three engineering options. Finally, it compares the cost and expected lifespan of each option before recommending one.",
        prompt: "How is the report organized?",
        options: [
          "By presenting a problem, options, and a final recommendation",
          "By comparing two unrelated cities",
          "By telling a personal story in chronological order",
          "By listing random statistics",
          "By arguing against all repairs",
        ],
        correctIndex: 0,
        explanation:
          "The sequence 'First... then... Finally...' moves from the repair problem to three options and ends with a recommendation.",
      },
      {
        id: "lbe-5-2",
        passage:
          "Urban gardens offer fresh produce and shade. They also bring neighbors together, which can strengthen community ties. The benefits therefore go beyond food.",
        prompt: "What would most likely be discussed in the paragraph following this passage?",
        options: [
          "Specific examples of how community ties were strengthened",
          "The history of farming in ancient Rome",
          "Why shade is harmful to cities",
          "A list of grocery store prices",
          "Reasons urban gardens have no social benefits",
        ],
        correctIndex: 0,
        explanation:
          "The passage ends by highlighting social benefits beyond food, so the next paragraph would most logically elaborate on how community ties were strengthened.",
      },
    ],
  },
  {
    summary:
      "Paired-text and thread questions test whether you can compare viewpoints, identify agreement or disagreement, and track each speaker's main point.",
    keyPoints: [
      "Summarize each text or post in one sentence before comparing.",
      "Identify whether the second text supports, qualifies, or challenges the first.",
      "Match each statement in the question to the correct speaker or text.",
    ],
    commonTrap:
      "Assuming that because two texts share a topic, they agree, or confusing one speaker's point with another's.",
    questions: [
      {
        id: "lbe-6-1",
        passage:
          "Text A: Remote work reduces commuting time and lets employees focus on deep tasks.\nText B: Remote work can blur the boundary between job and home, and new employees may miss informal mentoring.",
        prompt: "How do the two texts relate to each other?",
        options: [
          "Both focus only on the benefits of remote work.",
          "Text A emphasizes benefits, while Text B raises drawbacks.",
          "Text B completely rejects Text A's points.",
          "Both argue that offices should be abolished.",
          "Text A discusses mentoring, while Text B discusses commuting.",
        ],
        correctIndex: 1,
        explanation:
          "Text A lists benefits of remote work, whereas Text B presents drawbacks. Text B does not deny Text A's benefits, so it qualifies rather than completely rejects them.",
      },
      {
        id: "lbe-6-2",
        passage:
          "Post 1 (Maya): Our school should start later because teenagers need more sleep.\nPost 2 (Dedi): Starting later would push sports practice into the evening, which is hard for students who go home by bus.\nPost 3 (Sari): Could we keep the start time but reduce morning homework meetings?",
        prompt: "What does Dedi mainly point out about Maya's proposal?",
        options: [
          "It would create a practical scheduling problem for after-school activities.",
          "It would increase the amount of homework.",
          "It would remove school buses entirely.",
          "It would make teenagers sleep less.",
          "It is exactly the same as Sari's idea.",
        ],
        correctIndex: 0,
        explanation:
          "Dedi explains that a later start would push sports practice into the evening, which is difficult for students who take the bus home. That is a practical scheduling concern.",
      },
    ],
  },
  {
    summary:
      "Restatement and summary questions ask you to express the passage's core meaning accurately in different words.",
    keyPoints: [
      "A good restatement keeps the original meaning and scope without adding opinions.",
      "Eliminate options that drop important qualifications or exaggerate the claim.",
      "For summaries, combine the main point with only the essential supporting ideas.",
    ],
    commonTrap:
      "Choosing a paraphrase that changes the strength of the claim or leaves out a crucial condition.",
    questions: [
      {
        id: "lbe-7-1",
        passage:
          "The town installed sensors in public trash bins that alert workers when the bins are nearly full. As a result, overflowing bins decreased by half, and collection trucks made fewer unnecessary trips. The sensors cost money upfront, but the town expects savings in fuel and labor over time.",
        prompt: "Which of the following best restates the passage?",
        options: [
          "Trash sensors reduce overflow and extra collection trips, though they require an initial investment.",
          "Trash sensors are too expensive to ever save money.",
          "The town replaced all its collection trucks with sensors.",
          "Overflowing bins doubled after the sensors were installed.",
          "Sensors alert workers only when bins are completely empty.",
        ],
        correctIndex: 0,
        explanation:
          "The passage says sensors cut overflow and unnecessary trips but cost money upfront. Option A captures both the benefit and the condition without exaggerating.",
      },
      {
        id: "lbe-7-2",
        passage:
          "Learning a language as an adult is not impossible; it simply requires more deliberate practice than it often does for children. Adults can use their knowledge of grammar and vocabulary strategies to compensate for a less flexible pronunciation system. Regular speaking practice remains essential.",
        prompt: "Which sentence best summarizes the passage?",
        options: [
          "Adults can learn languages through deliberate practice, using their existing knowledge to compensate for pronunciation challenges.",
          "Adults cannot learn pronunciation after childhood.",
          "Children never need regular practice to learn a language.",
          "Grammar knowledge makes adult language learning automatic.",
          "Vocabulary strategies are useless for adult learners.",
        ],
        correctIndex: 0,
        explanation:
          "The passage says adult language learning is possible with deliberate practice, using grammar/vocabulary knowledge to offset pronunciation challenges, and regular speaking practice. Option A best summarizes these points.",
      },
    ],
  },
]
