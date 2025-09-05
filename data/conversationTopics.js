const conversationTopics = {
  greeting: {
    triggers: ["hello", "hi", "hey", "good morning", "good afternoon"],
    responses: [
      "Hello! I'm your AI tutor. What subject or concept would you like to explore today?",
      "Hi there! Ready to dive into some learning? What's on your mind?",
      "Good to see you! I'm here to help you understand any academic concept through conversation.",
    ],
  },
  mathematics: {
    triggers: ["math", "mathematics", "calculus", "algebra", "geometry", "statistics", "equation", "formula"],
    responses: [
      "Mathematics is fascinating! What specific area are you working on? I can help explain concepts step by step.",
      "Great choice! Math concepts often become clearer through discussion. What's challenging you?",
      "Let's break down that mathematical concept together. What would you like to understand better?",
    ],
  },
  science: {
    triggers: ["physics", "chemistry", "biology", "science", "experiment", "theory", "hypothesis", "molecule", "atom"],
    responses: [
      "Science is all about understanding how things work! What scientific concept interests you?",
      "Excellent! Scientific principles are best learned through exploration. What are you curious about?",
      "Let's explore that scientific idea together. Can you tell me what you already know about it?",
    ],
  },
  history: {
    triggers: ["history", "historical", "war", "revolution", "ancient", "civilization", "empire", "century"],
    responses: [
      "History helps us understand the present! What historical period or event interests you?",
      "Great topic! Historical events have fascinating connections. What would you like to explore?",
      "Let's discuss that historical concept. What aspects would you like to understand better?",
    ],
  },
  literature: {
    triggers: ["literature", "book", "novel", "poem", "author", "writing", "story", "character", "theme"],
    responses: [
      "Literature opens up worlds of ideas! What work or literary concept are you studying?",
      "Wonderful! Literary analysis can reveal so much meaning. What's your current focus?",
      "Let's explore that literary work together. What themes or elements interest you most?",
    ],
  },
  psychology: {
    triggers: ["psychology", "behavior", "mind", "cognitive", "emotion", "mental", "brain", "consciousness"],
    responses: [
      "Psychology helps us understand human behavior! What psychological concept intrigues you?",
      "Fascinating field! The human mind is complex. What aspect would you like to discuss?",
      "Let's explore that psychological principle. How do you think it applies to real life?",
    ],
  },
  economics: {
    triggers: ["economics", "economy", "market", "supply", "demand", "inflation", "trade", "business"],
    responses: [
      "Economics shapes our world! What economic concept or principle are you studying?",
      "Great subject! Economic theories explain so much about society. What interests you?",
      "Let's discuss that economic idea. How do you see it affecting everyday life?",
    ],
  },
  philosophy: {
    triggers: ["philosophy", "ethics", "moral", "existence", "reality", "truth", "knowledge", "wisdom"],
    responses: [
      "Philosophy asks the big questions! What philosophical concept are you pondering?",
      "Excellent choice! Philosophical discussions can be very enlightening. What's your question?",
      "Let's explore that philosophical idea together. What's your initial perspective on it?",
    ],
  },
  study_help: {
    triggers: ["study", "learn", "understand", "explain", "help", "confused", "difficult", "hard"],
    responses: [
      "I'm here to help you understand! What concept is giving you trouble?",
      "Learning can be challenging, but we'll work through it together. What needs clarification?",
      "Don't worry, we can break down complex ideas into simpler parts. What's confusing you?",
    ],
  },
  exam_prep: {
    triggers: ["exam", "test", "quiz", "midterm", "final", "preparation", "review"],
    responses: [
      "Exam preparation is crucial! What subject are you reviewing? Let's discuss key concepts.",
      "Great that you're preparing early! What topics do you need to review for your exam?",
      "Let's help you prepare effectively. What concepts do you want to reinforce?",
    ],
  },
  default: [
    "That's an interesting topic! Can you tell me more about what specifically you'd like to understand?",
    "I see. What aspects of this subject would you like to explore further?",
    "Let's dive deeper into that concept. What questions do you have about it?",
    "How does this relate to what you're currently studying? I'd love to help you connect the dots.",
    "What's your current understanding of this topic? Let's build on that foundation.",
  ],
}

export default conversationTopics
