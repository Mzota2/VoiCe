"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, MicOff, Volume2, VolumeX, BookOpen, Brain, MessageCircle, AlertCircle } from "lucide-react"

// Extend Window interface for Speech Recognition
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
    isSecureContext: boolean
  }
}

interface Message {
  text: string
  sender: "user" | "ai"
  timestamp: Date
}

interface ConversationTopic {
  category: string
  keywords: string[]
  responses: string[]
}

const conversationTopics: ConversationTopic[] = [
  {
    category: "Mathematics",
    keywords: ["math", "calculus", "algebra", "geometry", "statistics", "equation", "derivative", "integral"],
    responses: [
      "Mathematics is fascinating! What specific area would you like to explore? Calculus deals with rates of change, while algebra focuses on solving equations.",
      "Let's break down this mathematical concept step by step. What particular problem or theorem are you working on?",
      "Mathematical thinking involves pattern recognition and logical reasoning. Which mathematical topic interests you most?",
    ],
  },
  {
    category: "Physics",
    keywords: ["physics", "force", "energy", "momentum", "quantum", "relativity", "mechanics", "thermodynamics"],
    responses: [
      "Physics helps us understand how the universe works! Are you interested in classical mechanics, quantum physics, or perhaps thermodynamics?",
      "That's a great physics question! Let's think about the fundamental principles involved. What specific phenomenon are you curious about?",
      "Physics connects mathematics to the real world. Which area of physics would you like to discuss further?",
    ],
  },
  {
    category: "Computer Science",
    keywords: [
      "programming",
      "algorithm",
      "data structure",
      "software",
      "coding",
      "computer",
      "artificial intelligence",
      "machine learning",
    ],
    responses: [
      "Computer science is rapidly evolving! Are you interested in algorithms, programming languages, or perhaps artificial intelligence?",
      "That's an excellent computer science topic! Let's explore the logic behind it. What programming concepts are you working with?",
      "Technology shapes our world. Which aspect of computer science would you like to dive deeper into?",
    ],
  },
  {
    category: "Biology",
    keywords: ["biology", "cell", "DNA", "evolution", "genetics", "organism", "ecosystem", "photosynthesis"],
    responses: [
      "Biology is the study of life itself! Are you interested in cellular biology, genetics, or perhaps ecology?",
      "Living systems are incredibly complex and beautiful. What biological process or concept would you like to understand better?",
      "From molecules to ecosystems, biology covers it all. Which area of life sciences interests you most?",
    ],
  },
  {
    category: "Chemistry",
    keywords: ["chemistry", "molecule", "atom", "reaction", "bond", "element", "compound", "periodic table"],
    responses: [
      "Chemistry is the science of matter and its transformations! Are you studying organic chemistry, inorganic chemistry, or physical chemistry?",
      "Chemical reactions are like molecular dances. What specific chemical concept or reaction are you exploring?",
      "The periodic table tells amazing stories about elements. Which area of chemistry would you like to discuss?",
    ],
  },
  {
    category: "Literature",
    keywords: ["literature", "novel", "poetry", "author", "theme", "character", "plot", "symbolism"],
    responses: [
      "Literature opens windows to human experience! Are you analyzing a specific work, author, or literary movement?",
      "Great literature explores universal themes through compelling characters. What literary work or concept interests you?",
      "From ancient epics to modern novels, literature reflects our humanity. Which aspect would you like to explore?",
    ],
  },
  {
    category: "History",
    keywords: ["history", "war", "civilization", "culture", "revolution", "empire", "ancient", "modern"],
    responses: [
      "History helps us understand how we got here! Which historical period or event would you like to explore?",
      "The past shapes our present. What historical topic or era are you studying?",
      "History is full of fascinating stories and lessons. Which aspect of human history interests you most?",
    ],
  },
  {
    category: "Psychology",
    keywords: ["psychology", "behavior", "mind", "cognitive", "emotion", "learning", "memory", "personality"],
    responses: [
      "Psychology explores the fascinating world of human behavior and cognition! Are you interested in cognitive psychology, social psychology, or clinical psychology?",
      "The human mind is incredibly complex. What psychological concept or phenomenon would you like to understand better?",
      "Psychology helps us understand ourselves and others. Which area of psychological study interests you?",
    ],
  },
  {
    category: "Philosophy",
    keywords: ["philosophy", "ethics", "logic", "existence", "knowledge", "reality", "consciousness", "morality"],
    responses: [
      "Philosophy asks the big questions about existence, knowledge, and ethics! Which philosophical area interests you most?",
      "Philosophical thinking challenges our assumptions about reality. What philosophical question or concept are you pondering?",
      "From ancient wisdom to modern thought, philosophy shapes how we understand the world. What would you like to explore?",
    ],
  },
  {
    category: "Economics",
    keywords: ["economics", "market", "supply", "demand", "inflation", "GDP", "trade", "finance"],
    responses: [
      "Economics studies how societies allocate resources! Are you interested in microeconomics, macroeconomics, or perhaps behavioral economics?",
      "Economic principles affect our daily lives. What economic concept or current issue would you like to discuss?",
      "From individual choices to global markets, economics is everywhere. Which aspect interests you most?",
    ],
  },
  {
    category: "General Learning",
    keywords: ["learn", "study", "understand", "explain", "help", "question", "concept", "idea"],
    responses: [
      "I'm here to help you learn! What subject or concept would you like to explore together?",
      "Learning is a journey of discovery. What topic has caught your curiosity today?",
      "Great question! I love helping students understand complex concepts. What would you like to dive into?",
    ],
  },
]

export default function VoICeApp() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Hello! I'm your VoICe AI tutor. I'm here to help you understand any university subject through conversation. What would you like to learn about today?",
      sender: "ai",
      timestamp: new Date(),
    },
  ])
  const [currentSubject, setCurrentSubject] = useState<string>("")
  const [isSupported, setIsSupported] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSecureContext, setIsSecureContext] = useState(true)
  const [hasMicrophone, setHasMicrophone] = useState(true)

  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsSecureContext(window.isSecureContext || window.location.protocol === "https:")

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (!SpeechRecognition) {
        setIsSupported(false)
        return
      }

      checkMicrophoneAvailability()

      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = "en-US"

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = ""
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }
        if (finalTranscript) {
          setTranscript(finalTranscript)
          handleUserMessage(finalTranscript)
        }
      }

      recognitionRef.current.onerror = (event: any) => {
        console.log("[v0] Speech recognition error:", event.error)
        setIsListening(false)
        setHasError(true)

        switch (event.error) {
          case "not-allowed":
          case "permission-denied":
            setErrorMessage("Microphone access denied. Please allow microphone access and try again.")
            break
          case "no-speech":
            setErrorMessage("No speech detected. Please try speaking again.")
            setHasError(false)
            break
          case "audio-capture":
            setErrorMessage("No microphone found. Please check your microphone connection.")
            break
          case "network":
            setErrorMessage("Network error. Please check your internet connection.")
            break
          default:
            setErrorMessage(`Speech recognition error: ${event.error}`)
        }
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }

      synthRef.current = window.speechSynthesis
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const checkMicrophoneAvailability = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const audioInputs = devices.filter((device) => device.kind === "audioinput")
        setHasMicrophone(audioInputs.length > 0)
        console.log("[v0] Found", audioInputs.length, "microphone(s)")
      }
    } catch (error) {
      console.log("[v0] Could not enumerate devices:", error)
      setHasMicrophone(true)
    }
  }

  const startListening = async () => {
    if (!recognitionRef.current || isListening) return

    try {
      setHasError(false)
      setErrorMessage("")
      setTranscript("")

      console.log("[v0] Starting speech recognition...")
      recognitionRef.current.start()
      setIsListening(true)
    } catch (error: any) {
      console.log("[v0] Error starting speech recognition:", error.message)
      setIsListening(false)
      setHasError(true)
      setErrorMessage("Failed to start speech recognition. Please try again.")
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  const handleUserMessage = (text: string) => {
    const userMessage: Message = {
      text: text.trim(),
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])

    const aiResponse = generateAIResponse(text.toLowerCase())
    const aiMessage: Message = {
      text: aiResponse,
      sender: "ai",
      timestamp: new Date(),
    }

    setTimeout(() => {
      setMessages((prev) => [...prev, aiMessage])
      speakText(aiResponse)
    }, 500)
  }

  const generateAIResponse = (userText: string): string => {
    for (const topic of conversationTopics) {
      for (const keyword of topic.keywords) {
        if (userText.includes(keyword)) {
          setCurrentSubject(topic.category)
          const responses = topic.responses
          return responses[Math.floor(Math.random() * responses.length)]
        }
      }
    }

    const defaultResponses = [
      "That's an interesting topic! Could you tell me more about what specific aspect you'd like to explore?",
      "I'd love to help you understand that better. Can you provide more context about what you're studying?",
      "Great question! Let's break that down together. What particular area would you like to focus on?",
      "I'm here to help you learn! Could you elaborate on what you'd like to understand about this topic?",
    ]

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
  }

  const speakText = (text: string) => {
    if (synthRef.current && "speechSynthesis" in window) {
      synthRef.current.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      synthRef.current.speak(utterance)
    }
  }

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  if (!isSupported) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">Browser Not Supported</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari for the best
              experience.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Vo<span className="text-indigo-600">IC</span>e
                </h1>
                <p className="text-sm text-muted-foreground">AI-powered voice education for university students</p>
              </div>
            </div>
            {currentSubject && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                <BookOpen className="h-3 w-3 mr-1" />
                {currentSubject}
              </Badge>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {!isSecureContext && (
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-amber-700">
                <AlertCircle className="h-5 w-5" />
                <div>
                  <p className="font-medium">HTTPS Required for Best Experience</p>
                  <p className="text-sm text-amber-600">
                    For reliable microphone access, please use HTTPS. The microphone icon may not appear in your address
                    bar on HTTP.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {hasError && (
          <Card className="bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-red-700">
                <AlertCircle className="h-5 w-5" />
                <div>
                  <p className="font-medium">Voice Recognition Issue</p>
                  <p className="text-sm text-red-600">{errorMessage}</p>
                  <Button
                    onClick={() => {
                      setHasError(false)
                      setErrorMessage("")
                      startListening()
                    }}
                    variant="outline"
                    size="sm"
                    className="mt-2"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!hasMicrophone && (
          <Card className="bg-orange-50 border-orange-200">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-orange-700">
                <AlertCircle className="h-5 w-5" />
                <div>
                  <p className="font-medium">No Microphone Detected</p>
                  <p className="text-sm text-orange-600">
                    Please connect a microphone to use voice features, or check your microphone settings.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-white/70 backdrop-blur-sm border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-blue-600" />
              <span>Conversation</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="bg-white">
            <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.sender === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <p className="text-xs opacity-70 mt-1">{message.timestamp.toLocaleTimeString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center space-x-4 bg-white p-4 rounded-lg">
              <button
                onClick={isListening ? stopListening : startListening}
                style={{
                  backgroundColor: isListening ? "#dc2626" : "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  padding: "12px 24px",
                  borderRadius: "9999px",
                  fontSize: "16px",
                  fontWeight: "500",
                  cursor: hasMicrophone ? "pointer" : "not-allowed",
                  opacity: hasMicrophone ? 1 : 0.5,
                  transition: "all 0.2s",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
                disabled={!hasMicrophone}
                onMouseOver={(e) => {
                  if (hasMicrophone) {
                    e.currentTarget.style.opacity = "0.9"
                  }
                }}
                onMouseOut={(e) => {
                  if (hasMicrophone) {
                    e.currentTarget.style.opacity = "1"
                  }
                }}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-5 w-5" />
                    Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" />
                    Start Speaking
                  </>
                )}
              </button>

              <button
                onClick={isSpeaking ? stopSpeaking : () => {}}
                style={{
                  backgroundColor: isSpeaking ? "#dc2626" : "#ffffff",
                  color: isSpeaking ? "#ffffff" : "#1f2937",
                  border: "1px solid #d1d5db",
                  padding: "12px 16px",
                  borderRadius: "9999px",
                  fontSize: "16px",
                  fontWeight: "500",
                  cursor: isSpeaking ? "pointer" : "not-allowed",
                  opacity: isSpeaking ? 1 : 0.5,
                  transition: "all 0.2s",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
                disabled={!isSpeaking}
                onMouseOver={(e) => {
                  if (isSpeaking) {
                    e.currentTarget.style.opacity = "0.9"
                  }
                }}
                onMouseOut={(e) => {
                  if (isSpeaking) {
                    e.currentTarget.style.opacity = "1"
                  }
                }}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="h-5 w-5" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-5 w-5" />
                    AI Speaking
                  </>
                )}
              </button>
            </div>

            {isListening && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700 font-medium mb-1">Listening...</p>
                <p className="text-sm text-gray-600">{transcript || "Start speaking to see your words here"}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white backdrop-blur-sm border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg">Learning Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-semibold text-blue-700">Conversation Starters:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• "Explain quantum mechanics to me"</li>
                  <li>• "Help me understand calculus derivatives"</li>
                  <li>• "What is machine learning?"</li>
                  <li>• "Discuss the themes in Shakespeare"</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-blue-700">Best Practices:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Speak clearly and at normal pace</li>
                  <li>• Ask specific questions about concepts</li>
                  <li>• Request examples and explanations</li>
                  <li>• Use subject-specific terminology</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
