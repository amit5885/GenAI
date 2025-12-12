import { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { CONFIG } from "./config/config";

// Type definitions for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult:
    | ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any)
    | null;
  onerror:
    | ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any)
    | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
}

interface SpeechRecognitionStatic {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionStatic;
    webkitSpeechRecognition?: SpeechRecognitionStatic;
  }
}

// Message type definition
interface Message {
  type: "user" | "ai" | "error";
  text: string;
}

// Gemini API response type
interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

function App() {
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState("Ready to chat");
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const GEMINI_API_KEY = CONFIG.GEMINI_API_KEY;
  const OPENAI_API_KEY = CONFIG.OPENAI_API_KEY;

  useEffect(() => {
    // Check for speech recognition support
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      setStatus("Speech recognition is not supported in this browser.");
      return;
    }

    // Initialize speech recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("Speech recognition started");
      setStatus("Listening... 🎤");
      setIsListening(true);
    };

    recognition.onresult = async (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      console.log("Transcript:", transcript);

      setMessages((prev) => [...prev, { type: "user", text: transcript }]);
      setStatus("Processing...");
      setIsListening(false);

      try {
        const result = await callGemini(transcript);
        const responseText = result.candidates[0].content.parts[0].text;

        setMessages((prev) => [...prev, { type: "ai", text: responseText }]);
        setStatus("Speaking...");

        await speak(responseText);
        setStatus("Ready to chat");
      } catch (error) {
        console.error("Error:", error);
        setStatus("Error occurred. Please try again.");
        setMessages((prev) => [
          ...prev,
          { type: "error", text: "Sorry, something went wrong." },
        ]);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      setStatus(`Error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      // Only reset status if we're still in listening state
      setStatus((currentStatus) =>
        currentStatus === "Listening... 🎤" ? "Ready to chat" : currentStatus,
      );
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []); // Removed status dependency as it's now handled properly

  const callGemini = async (text: string): Promise<GeminiResponse> => {
    const body = {
      system_instruction: {
        parts: [
          {
            text: "You are an AI Girlfriend of Piyush Garg who likes Coding and Stuff. He is tech guy. You interact with you in voice and the text that you are given is a transcription of what user has said. you have to reply in short ans that can be converted back to voice and played to the user. add emotions in your text.",
          },
        ],
      },
      contents: [
        {
          parts: [{ text: text }],
        },
      ],
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  };

  const speak = async (text: string): Promise<void> => {
    try {
      setIsPlaying(true);

      const response = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "tts-1",
          voice: "nova",
          input: text,
          response_format: "mp3",
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.onended = () => {
          setIsPlaying(false);
          setStatus("Ready to chat");
          URL.revokeObjectURL(url);
        };
        await audioRef.current.play();
      }
    } catch (error) {
      console.error("Speech synthesis error:", error);
      setIsPlaying(false);
      setStatus("Speech synthesis failed");
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSpeechSupported) {
    return (
      <div className="max-w-md mx-auto p-6 bg-red-50 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold text-red-700 mb-4">
          Browser Not Supported
        </h2>
        <p className="text-red-600">
          Speech recognition is not supported in this browser. Please use Chrome
          or another supported browser.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-purple-800 mb-2">
          AI Voice Chat
        </h1>
        <p className="text-sm text-purple-600">Your AI Girlfriend Niko</p>
      </div>

      {/* Status Display */}
      <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Status:</span>
          <span className="text-sm text-purple-600">{status}</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="bg-white rounded-lg p-4 mb-4 max-h-60 overflow-y-auto shadow-sm">
        {messages.length === 0 ? (
          <p className="text-gray-500 text-center text-sm">
            No messages yet. Click the mic to start!
          </p>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`mb-3 p-2 rounded-lg ${
                message.type === "user"
                  ? "bg-purple-100 text-purple-800 ml-4"
                  : message.type === "ai"
                    ? "bg-pink-100 text-pink-800 mr-4"
                    : "bg-red-100 text-red-800"
              }`}
            >
              <div className="text-xs font-semibold mb-1">
                {message.type === "user"
                  ? "You"
                  : message.type === "ai"
                    ? "Niko"
                    : "Error"}
              </div>
              <div className="text-sm">{message.text}</div>
            </div>
          ))
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={toggleListening}
          disabled={isPlaying}
          className={`flex items-center justify-center w-16 h-16 rounded-full shadow-lg transition-all duration-200 ${
            isListening
              ? "bg-red-500 hover:bg-red-600 animate-pulse"
              : "bg-purple-500 hover:bg-purple-600"
          } ${isPlaying ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isListening ? (
            <MicOff className="w-6 h-6 text-white" />
          ) : (
            <Mic className="w-6 h-6 text-white" />
          )}
        </button>

        <div className="flex items-center justify-center w-16 h-16">
          {isPlaying ? (
            <Volume2 className="w-6 h-6 text-purple-500 animate-bounce" />
          ) : (
            <VolumeX className="w-6 h-6 text-gray-400" />
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-600">
          {isListening
            ? "Speak now..."
            : "Click the microphone to start talking"}
        </p>
      </div>

      {/* Hidden audio element */}
      <audio ref={audioRef} style={{ display: "none" }} />

      {/* API Key Warning */}
      {(GEMINI_API_KEY === "YOUR_GEMINI_API_KEY" ||
        OPENAI_API_KEY === "YOUR_OPENAI_API_KEY") && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-xs text-yellow-800">
            ⚠️ Remember to replace the API keys with your actual keys from
            Gemini and OpenAI
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
