import { LessonMessage, PlacementQuestion, ProgressSnapshot, ReviewCard, Tutor } from "@/lib/types";

export const tutors: Tutor[] = [
  {
    id: "maya",
    name: "Maya",
    accent: "US",
    level: "Beginner",
    specialties: ["Travel", "Daily conversation"],
    avatar: "🧑🏽‍💼",
    intro: "I make English simple with practical travel situations."
  },
  {
    id: "liam",
    name: "Liam",
    accent: "UK",
    level: "Intermediate",
    specialties: ["Job interviews", "Confidence"],
    avatar: "🧑🏻‍🏫",
    intro: "I coach you for interview answers that sound natural."
  },
  {
    id: "sofia",
    name: "Sofia",
    accent: "US",
    level: "Advanced",
    specialties: ["Business", "Presentation"],
    avatar: "👩🏽‍💻",
    intro: "I polish your advanced vocabulary and speaking precision."
  }
];

export const lessonSeed: Record<string, LessonMessage[]> = {
  maya: [
    {
      id: "1",
      role: "coach",
      text: "Welcome! You are checking into a hotel in New York. Start by greeting me."
    },
    {
      id: "2",
      role: "student",
      text: "Hello, I have a reservation for two nights.",
      correction: 'Great sentence. Even smoother: "Hi, I booked a room for two nights."'
    }
  ],
  liam: [
    {
      id: "1",
      role: "coach",
      text: "You are in an interview. Tell me about your biggest strength."
    }
  ],
  sofia: [
    {
      id: "1",
      role: "coach",
      text: "Pitch your product in under 30 seconds."
    }
  ]
};

export const progressSeed: ProgressSnapshot = {
  streakDays: 8,
  minutesThisWeek: 162,
  fluencyScore: 74,
  weakPoints: ["Past tense consistency", "Linking words", "Pronunciation: th"]
};

export const reviewCardsSeed: ReviewCard[] = [
  {
    id: "c1",
    phrase: "Could you walk me through the process?",
    context: "Interview and business conversations",
    translationHint: "Demander une explication etape par etape",
    level: "Intermediate",
    box: 2
  },
  {
    id: "c2",
    phrase: "I am looking forward to hearing from you.",
    context: "Polite email ending",
    translationHint: "Formule de cloture professionnelle",
    level: "Beginner",
    box: 3
  },
  {
    id: "c3",
    phrase: "Let's circle back after we align on priorities.",
    context: "Team meetings and planning",
    translationHint: "Revenir sur un sujet une fois les priorites validees",
    level: "Advanced",
    box: 1
  },
  {
    id: "c4",
    phrase: "I would rather take the earlier train.",
    context: "Travel decisions",
    translationHint: "Exprimer une preference",
    level: "Beginner",
    box: 4
  },
  {
    id: "c5",
    phrase: "That deadline is tight, but still manageable.",
    context: "Project updates",
    translationHint: "Parler de delai serré mais faisable",
    level: "Intermediate",
    box: 2
  }
];

export const placementQuestions: PlacementQuestion[] = [
  {
    id: "q1",
    prompt: 'Choose the best sentence to express a past experience.',
    options: [
      { id: "a", label: "Yesterday I go to the office.", score: 0 },
      { id: "b", label: "Yesterday I went to the office.", score: 2 },
      { id: "c", label: "Yesterday I had went to the office.", score: 1 }
    ]
  },
  {
    id: "q2",
    prompt: 'You need a polite request. Pick the best option.',
    options: [
      { id: "a", label: "Give me the report now.", score: 0 },
      { id: "b", label: "Could you send me the report, please?", score: 2 },
      { id: "c", label: "You send me report?", score: 0 }
    ]
  },
  {
    id: "q3",
    prompt: 'Select the connector that shows contrast.',
    options: [
      { id: "a", label: "because", score: 0 },
      { id: "b", label: "however", score: 2 },
      { id: "c", label: "therefore", score: 1 }
    ]
  },
  {
    id: "q4",
    prompt: 'Pick the most natural response in a job interview.',
    options: [
      { id: "a", label: "I can do many things and I am nice.", score: 1 },
      { id: "b", label: "My biggest strength is structured problem-solving under pressure.", score: 3 },
      { id: "c", label: "I am worker and always try.", score: 0 }
    ]
  },
  {
    id: "q5",
    prompt: 'Choose the clearest business update sentence.',
    options: [
      { id: "a", label: "The project is delayed because we need client feedback.", score: 2 },
      { id: "b", label: "Project maybe delay maybe no, waiting something.", score: 0 },
      { id: "c", label: "The project delaying for feedback was needed by us.", score: 1 }
    ]
  }
];
