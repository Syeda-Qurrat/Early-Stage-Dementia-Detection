"use client";

import {
  classifyAssessmentResponse,
  generateClarificationResponse,
  generateConversationalReply,
  extractAnimalResponse,
} from "@/lib/groq";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, Brain } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Textarea } from "@/components/ui/textarea";

interface Message {
  role: "ai" | "user";
  text: string;
}

interface SpeechTestProps {
  onComplete: (data: {
    dayDescription: string;
    animalList: string;
    recordingDuration: number;
  }) => void;
}

declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export function SpeechTest({ onComplete }: SpeechTestProps) {
  const [step, setStep] = useState<"day" | "animals">("day");

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Hello 👋 I’m your cognitive assessment assistant.\n\nPlease describe your day in detail.",
    },
  ]);

  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);

  const [dayDescription, setDayDescription] = useState("");
  const [recordingDuration, setRecordingDuration] = useState(0);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // --------------------------------
  // SETUP SPEECH RECOGNITION
  // --------------------------------
  useEffect(() => {
    if (!window.webkitSpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let text = "";

      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }

      setTranscript(text);
    };

    recognition.onend = () => {
      setIsListening(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };

    recognitionRef.current = recognition;
  }, []);

  // --------------------------------
  // START RECORDING
  // --------------------------------
  const startListening = () => {
    if (!recognitionRef.current) return;

    setTranscript("");
    setRecordingDuration(0);
    setIsListening(true);

    recognitionRef.current.start();

    timerRef.current = setInterval(() => {
      setRecordingDuration((prev) => prev + 1);
    }, 1000);
  };

  // --------------------------------
  // STOP RECORDING
  // --------------------------------
  const stopListening = () => {
    if (!recognitionRef.current) return;

    recognitionRef.current.stop();

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  // --------------------------------
  // SEND RESPONSE
  // --------------------------------
  const handleSend = async () => {
    if (!transcript.trim()) return;

    const userMessage = transcript.trim();

    // ------------------------------
    // CLASSIFY RESPONSE
    // ------------------------------
    const intent =
      await classifyAssessmentResponse(
        step,
        userMessage
      );

    // ------------------------------
    // QUESTION
    // ------------------------------
    if (intent === "QUESTION") {
      // ------------------------------
      // QUESTION + VALID ANIMAL ANSWER
      // ------------------------------
      if (step === "animals") {

        const extractedAnimals =
          await extractAnimalResponse(userMessage);

        if (extractedAnimals !== "NONE") {

          const aiReply =
            await generateConversationalReply(
              step,
              "QUESTION",
              userMessage
            );

          setMessages((prev) => [
            ...prev,

            {
              role: "user",
              text: userMessage,
            },

            {
              role: "ai",
              text: `
    ${aiReply}

Thank you 😊 I’ve successfully recorded your animal naming response.
I’ll now analyze your cognitive and speech patterns to generate the assessment results.
    `,
            },
          ]);

          setTranscript("");
          
          setTimeout(() => {
            onComplete({
              dayDescription,
              animalList: extractedAnimals,
              recordingDuration,
            });
          }, 2500);

          return;
        }
      }

      // ------------------------------
      // NORMAL QUESTION
      // ------------------------------
      const aiReply =
        await generateConversationalReply(
          step,
          "QUESTION",
          userMessage
        );

      setMessages((prev) => [
        ...prev,

        {
          role: "user",
          text: userMessage,
        },

        {
          role: "ai",
          text: aiReply,
        },
      ]);

      setTranscript("");

      return;
    }

    // ------------------------------
    // OFF TOPIC
    // ------------------------------
    if (intent === "OFF_TOPIC") {
      const aiReply =
        await generateConversationalReply(
          step,
          "OFF_TOPIC",
          userMessage
        );

      setMessages((prev) => [
        ...prev,

        {
          role: "user",
          text: userMessage,
        },

        {
          role: "ai",
          text: aiReply,
        },
      ]);

      setTranscript("");

      return;
    }

    // ------------------------------
    // REFUSAL
    // ------------------------------
    if (intent === "REFUSAL") {
      const aiReply =
        await generateConversationalReply(
          step,
          "REFUSAL",
          userMessage
        );

      setMessages((prev) => [
        ...prev,

        {
          role: "user",
          text: userMessage,
        },

        {
          role: "ai",
          text: aiReply,
        },
      ]);

      setTranscript("");

      return;
    }

    // ------------------------------
    // DAY TASK
    // ------------------------------
    if (step === "day") {
      setDayDescription(userMessage);

      setMessages((prev) => [
        ...prev,
        { role: "user", text: userMessage },

        {
          role: "ai",
          text: "Great 👍 Now please name as many animals as you can.",
        },
      ]);

      setStep("animals");
    }

    // ------------------------------
    // ANIMAL TASK
    // ------------------------------
    else {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userMessage },

        {
          role: "ai",
          text:
            "Thank you 😊 Your responses have been recorded successfully.\n\nI’ll now analyze your cognitive and speech patterns to generate the assessment results.",
        },
      ]);

      setTimeout(() => {
        onComplete({
          dayDescription,
          animalList: userMessage,
          recordingDuration,
        });
      }, 2500);
    }

    setTranscript("");
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">

      <Card className="w-full max-w-3xl shadow-xl border-0">

        {/* Header */}
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary" />
            </div>

            <div>
              <CardTitle>Speech Assessment</CardTitle>
              <CardDescription>
                Speech and cognitive pattern analysis
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">

          {/* Chat Area */}
          <div className="space-y-4 mb-6 max-h-[350px] overflow-y-auto">

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${
                  msg.role === "ai"
                    ? "justify-start"
                    : "justify-end"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                    msg.role === "ai"
                      ? "bg-muted text-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

          </div>

          {/* Transcript */}
          <div className="mb-6">

            <div className="flex items-center justify-between mb-2">
              <p className="font-medium">Live Transcript</p>

              {isListening && (
                <p className="text-sm text-red-500 animate-pulse">
                  Listening...
                </p>
              )}
            </div>

            <Textarea
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
              }}
              placeholder="Your speech transcript will appear here..."
              className="min-h-[120px]"
            />

            <div className="mt-2">
              <p className="text-xs text-muted-foreground">
                You can edit the transcript before submitting.
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="border rounded-2xl p-4 bg-muted/40">

            <div className="flex items-center justify-between mb-4">

              <div>
                <p className="text-sm font-medium">
                  Recording Duration
                </p>

                <p className="text-2xl font-bold">
                  {recordingDuration}s
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm text-muted-foreground">
                  Current Task
                </p>

                <p className="font-medium capitalize">
                  {step === "day"
                    ? "Describe Day"
                    : "Animal Naming"}
                </p>
              </div>

            </div>

            <div className="flex gap-3">

              {!isListening ? (
                <Button
                  onClick={startListening}
                  className="flex-1 h-12 rounded-xl"
                >
                  <Mic className="w-4 h-4 mr-2" />
                  Start Recording
                </Button>
              ) : (
                <Button
                  onClick={stopListening}
                  variant="destructive"
                  className="flex-1 h-12 rounded-xl"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop Recording
                </Button>
              )}

              <Button
                onClick={handleSend}
                className="h-12 px-6 rounded-xl"
              >
                Submit
              </Button>

            </div>

          </div>

        </CardContent>
      </Card>
    </div>
  );
}