"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { questions } from "@/lib/questions";
import { generateRandomSalary, formatSalary, salaryRanges } from "@/lib/salary";
import { hasRelevantKeywords, extractKeywords } from "@/lib/keywords";
import { shuffleArray } from "@/lib/shuffle";

type UIState =
  | "idle"
  | "speaking"
  | "recording"
  | "listening_for_more"
  | "thinking"
  | "feedback"
  | "interrupting"
  | "weak_answer"
  | "salary_discussion"
  | "negotiation"
  | "interview_complete";

const RECORDING_TIMEOUT_MS = 45000; // 45 seconds max
const MIN_ANSWER_MS = 3000; // Minimum 3 seconds
const KEYWORD_THRESHOLD = 2; // Minimum keywords required

function InterviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get("role") || "frontend-developer";

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [uiState, setUIState] = useState<UIState>("speaking");
  const [transcript, setTranscript] = useState("");
  const [isOffer, setIsOffer] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [salary, setSalary] = useState<{ min: number; max: number } | null>(null);
  const [feedback, setFeedback] = useState<string>("");
  const [showAutoNext, setShowAutoNext] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [offeredSalary, setOfferedSalary] = useState<number>(0);
  const [salaryComfortable, setSalaryComfortable] = useState<boolean | null>(null);
  const [negotiationRounds, setNegotiationRounds] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<string[]>([]);
  const [foundKeywords, setFoundKeywords] = useState<string[]>([]);
  const [isTimeoutTriggered, setIsTimeoutTriggered] = useState(false);
  const [roleQuestions, setRoleQuestions] = useState<string[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const autoNextTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const recordingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const recordingStartTimeRef = useRef<number>(0);

  const currentQuestion =
    currentQuestionIndex < roleQuestions.length
      ? roleQuestions[currentQuestionIndex]
      : null;

  // Initialize shuffled questions and salary on mount
  useEffect(() => {
    // Shuffle questions for this role
    const originalQuestions = questions[role] || [];
    setRoleQuestions(shuffleArray(originalQuestions));
    setCurrentQuestionIndex(0);
    
    // Set salary range
    const range = salaryRanges[role];
    setSalary(range || null);
  }, [role]);

  // Feedback messages for instant audio response
  const feedbackMessages = [
    "Thank you for that answer.",
    "That's a great point.",
    "I appreciate your perspective.",
    "Excellent response.",
    "Very insightful.",
    "That's exactly what we're looking for.",
    "Nice thinking.",
    "Well explained."
  ];

  const getRandomFeedback = () => {
    return feedbackMessages[
      Math.floor(Math.random() * feedbackMessages.length)
    ];
  };

  // Auto-advance after feedback is spoken
  useEffect(() => {
    if (uiState === "feedback" && showAutoNext) {
      autoNextTimeoutRef.current = setTimeout(() => {
        proceedToNextQuestion();
      }, 2000);
      return () => {
        if (autoNextTimeoutRef.current) {
          clearTimeout(autoNextTimeoutRef.current);
        }
      };
    }
  }, [uiState, showAutoNext]);

  // Speak text using SpeechSynthesis with callback
  const speakText = (text: string, onComplete?: () => void) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    if (onComplete) {
      utterance.onend = onComplete;
    }

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  // Speak question and auto-start recording
  useEffect(() => {
    if (uiState === "speaking" && currentQuestion) {
      speakText(currentQuestion, () => {
        // Auto-start recording after question is asked
        setTimeout(() => {
          startRecordingAuto();
        }, 800);
      });

      return () => {
        speechSynthesis.cancel();
      };
    }
  }, [uiState, currentQuestion]);

  // Handle timeout interruption
  useEffect(() => {
    if (uiState === "interrupting") {
      const interruptMessage =
        "I appreciate that, but let's keep our answers concise. Let me move on to the next question.";
      speakText(interruptMessage, () => {
        proceedToNextQuestion();
      });
    }
  }, [uiState]);

  // Handle weak answer re-prompt
  useEffect(() => {
    if (uiState === "weak_answer") {
      const maxAttemptsMessage =
        attemptCount >= 2
          ? "Let me accept that answer and move forward."
          : "I need a bit more detail. Let me ask that again.";

      speakText(maxAttemptsMessage, () => {
        if (attemptCount >= 2) {
          // Force accept
          const randomFeedback = getRandomFeedback();
          setFeedback(randomFeedback);
          setUIState("feedback");
          setAnsweredQuestions([...answeredQuestions, transcript]);
          setAttemptCount(0);
        } else {
          // Re-ask the question
          setTranscript("");
          setFoundKeywords([]);
          setUIState("speaking");
        }
      });
    }
  }, [uiState, attemptCount]);

  // Handle salary discussion
  useEffect(() => {
    if (uiState === "salary_discussion" && offeredSalary > 0) {
      const salaryMessage = `Congratulations! We would like to offer you the position. The salary we're offering is ${formatSalary(offeredSalary)} per year. Are you comfortable with this?`;
      speakText(salaryMessage);
    }
  }, [uiState, offeredSalary]);

  // Handle negotiation
  useEffect(() => {
    if (uiState === "negotiation") {
      const negotiationMessage =
        "I understand. What salary range would you be comfortable with?";
      speakText(negotiationMessage);
    }
  }, [uiState]);

  // Speak feedback
  useEffect(() => {
    if (uiState === "feedback" && feedback) {
      speakText(feedback, () => {
        setShowAutoNext(true);
      });
    }
  }, [uiState, feedback]);

  // Speak final result
  useEffect(() => {
    if (uiState === "interview_complete") {
      if (isOffer && salaryComfortable !== null) {
        const finalMessage = salaryComfortable
          ? `Excellent! Welcome to the team at ${formatSalary(offeredSalary)} per year. We look forward to working with you!`
          : `Thank you for the negotiation. We will finalize the details and send you an offer letter shortly.`;
        speakText(finalMessage);
      } else if (!isOffer) {
        const rejectionMessage = "Thank you for your time today. We will definitely be in touch.";
        speakText(rejectionMessage);
      }
    }
  }, [uiState, isOffer, salaryComfortable, offeredSalary]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      audioStreamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunks, {
          type: "audio/webm"
        });
        console.log(
          "🎙️ Recording stopped:",
          `${(audioBlob.size / 1024).toFixed(2)}KB`,
          `| Type: ${audioBlob.type}`
        );
        await transcribeAudio(audioBlob);
        setRecordedChunks([]);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      recordingStartTimeRef.current = Date.now();
      setRecordedChunks(chunks);
      setUIState("recording");
      setIsTimeoutTriggered(false);
      console.log("🔴 Recording started");

      // Set up recording timeout - AI will interrupt if too long
      recordingTimeoutRef.current = setTimeout(() => {
        console.log("⏰ Recording timeout triggered!");
        setIsTimeoutTriggered(true);
        stopRecordingForTimeout();
      }, RECORDING_TIMEOUT_MS);
    } catch (error) {
      console.error("❌ Error accessing microphone:", error);
      alert("Could not access your microphone. Please check permissions.");
    }
  };

  // Auto-start recording (called after question is spoken)
  const startRecordingAuto = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      audioStreamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunks, {
          type: "audio/webm"
        });
        if (audioBlob.size > 0) {
          await transcribeAudio(audioBlob);
        }
        setRecordedChunks([]);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      recordingStartTimeRef.current = Date.now();
      setRecordedChunks(chunks);
      setUIState("recording");
      setIsTimeoutTriggered(false);

      // Set recording timeout
      recordingTimeoutRef.current = setTimeout(() => {
        console.log("⏰ Auto: Recording timeout triggered!");
        setIsTimeoutTriggered(true);
        stopRecordingForTimeout();
      }, RECORDING_TIMEOUT_MS);
    } catch (error) {
      console.error("Auto-record error:", error);
      setUIState("idle");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
      }
      mediaRecorderRef.current.stop();
      setUIState("thinking");
      setTimeout(() => {
        setUIState("idle");
      }, 500);
    }
  };

  const stopRecordingForTimeout = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setUIState("interrupting");
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    try {
      console.log(`📤 Sending audio to /api/transcribe`);
      console.log(`   Size: ${(audioBlob.size / 1024).toFixed(2)}KB`);
      console.log(`   Type: ${audioBlob.type}`);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        headers: {
          "Content-Type": audioBlob.type || "audio/webm"
        },
        body: audioBlob
      });

      console.log(`📨 Response status: ${response.status}`);

      const data = await response.json();

      if (!response.ok) {
        console.error("❌ Transcription error response:", data);
        throw new Error(
          data.error || `Transcription failed with status ${response.status}`
        );
      }

      const userTranscript = data.transcript || "Could not transcribe audio.";
      console.log("✅ Transcription successful");
      console.log(`   Text: "${userTranscript.substring(0, 60)}${userTranscript.length > 60 ? "..." : ""}"`);
      
      setTranscript(userTranscript);

      // Check for relevant keywords
      const keywords = extractKeywords(
        userTranscript,
        role,
        currentQuestionIndex
      );
      setFoundKeywords(keywords);

      const hasKeywords = hasRelevantKeywords(
        userTranscript,
        role,
        currentQuestionIndex,
        KEYWORD_THRESHOLD
      );

      if (!hasKeywords && attemptCount < 2) {
        // Weak answer - ask again
        console.log("⚠️ Weak answer - keywords not found. Asking again...");
        setAttemptCount(attemptCount + 1);
        setUIState("weak_answer");
      } else {
        // Good answer accepted or max attempts reached
        setAttemptCount(0);
        const randomFeedback = getRandomFeedback();
        setFeedback(randomFeedback);
        setUIState("feedback");
        setAnsweredQuestions([...answeredQuestions, userTranscript]);
      }
    } catch (error) {
      console.error("❌ Transcription error:", error);
      setTranscript("Error transcribing. Let me ask again.");
      setUIState("weak_answer");
      setAttemptCount(attemptCount + 1);
    }
  };

  const proceedToNextQuestion = () => {
    setShowAutoNext(false);
    if (currentQuestionIndex < roleQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTranscript("");
      setFeedback("");
      setAttemptCount(0);
      setFoundKeywords([]);
      setUIState("speaking");
    } else {
      // All questions done - move to salary discussion
      const randomOffer = Math.random() > 0.5;
      setIsOffer(randomOffer);
      if (randomOffer) {
        const offering = generateRandomSalary(role);
        setOfferedSalary(offering);
        setUIState("salary_discussion");
      } else {
        setUIState("interview_complete");
      }
    }
  };

  const handleSalaryResponse = (comfortable: boolean) => {
    setSalaryComfortable(comfortable);
    if (comfortable) {
      setUIState("interview_complete");
    } else {
      // Start negotiation
      setNegotiationRounds(negotiationRounds + 1);
      if (negotiationRounds < 2) {
        setUIState("negotiation");
      } else {
        // Max negotiation rounds reached
        const negotiatedSalary = Math.round(offeredSalary * 1.1);
        setOfferedSalary(negotiatedSalary);
        setUIState("interview_complete");
      }
    }
  };

  const handlePlayQuestion = () => {
    if (currentQuestion && uiState === "idle") {
      setUIState("speaking");
    }
  };

  const handleBackHome = () => {
    speechSynthesis.cancel();
    router.push("/");
  };

  if (!currentQuestion && currentQuestionIndex === 0) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center bg-white px-4 py-8">
        <p className="text-black">Loading interview...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-white px-4 py-8">
      <div className="w-full max-w-2xl">
        {/* Salary Badge - Always Visible */}
        {uiState !== "interview_complete" && salary && (
          <div className="mb-8 p-4 border-2 border-black text-center bg-white">
            <p className="text-sm text-black opacity-60 mb-1">
              {role
                .replace(/-/g, " ")
                .replace(/\b\w/g, (l) => l.toUpperCase())} Salary Range
            </p>
            <p className="text-2xl font-bold text-black">
              {formatSalary(salary.min)} — {formatSalary(salary.max)}
            </p>
          </div>
        )}

        {/* Interview Complete State */}
        {uiState === "interview_complete" && (
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-black mb-6">
              {isOffer ? "Congratulations! 🎉" : "Thank You"}
            </h1>
            <p className="text-xl text-black mb-8">
              {isOffer
                ? `We would like to offer you the role of ${role
                    .replace(/-/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}.`
                : "Thank you for your time today. We will definitely be in touch."}
            </p>
            {isOffer && salary && (
              <div className="mb-8 p-6 border-2 border-black bg-white">
                <p className="text-sm text-black opacity-60 mb-2">
                  Salary Offer
                </p>
                <p className="text-3xl font-bold text-black">
                  {formatSalary(salary.min)} — {formatSalary(salary.max)}
                </p>
                <p className="text-sm text-black opacity-60 mt-2">per year</p>
              </div>
            )}
            <button
              onClick={handleBackHome}
              className="px-6 py-3 text-lg font-medium text-black border-2 border-black hover:bg-black hover:text-white transition-all duration-200"
            >
              Back Home
            </button>
          </div>
        )}

        {/* Active Interview State */}
        {uiState !== "interview_complete" &&
          uiState !== "salary_discussion" &&
          uiState !== "negotiation" && (
            <>
              {/* Progress */}
              <div className="text-center mb-8">
                <p className="text-sm text-black opacity-60 mb-4">
                  Question {currentQuestionIndex + 1} of {roleQuestions.length}
                </p>
                <div className="w-full h-1 bg-black mb-4">
                  <div
                    className="h-1 bg-black transition-all duration-300"
                    style={{
                      width: `${
                        ((currentQuestionIndex + 1) / roleQuestions.length) *
                        100
                      }%`
                    }}
                  />
                </div>
              </div>

              {/* Question */}
              {uiState !== "feedback" &&
                uiState !== "weak_answer" &&
                uiState !== "interrupting" && (
                  <div className="mb-8 text-center">
                    <h2 className="text-2xl md:text-3xl font-bold text-black">
                      {currentQuestion}
                    </h2>
                  </div>
                )}

              {/* Feedback or Status */}
              <div className="text-center mb-8 min-h-12">
                {uiState === "recording" && (
                  <div className="space-y-2">
                    <p className="text-xl text-black font-light">Listening…</p>
                    <p className="text-sm text-black opacity-60">
                      🎙️ Speak your answer
                    </p>
                  </div>
                )}
                {uiState === "thinking" && (
                  <div className="space-y-2">
                    <p className="text-xl text-black font-light">Thinking…</p>
                    <p className="text-sm text-black opacity-60">
                      Processing your response
                    </p>
                  </div>
                )}
                {uiState === "speaking" && (
                  <div className="space-y-2">
                    <p className="text-xl text-black font-light">Speaking…</p>
                    <p className="text-sm text-black opacity-60">
                      Reading the question
                    </p>
                  </div>
                )}
                {uiState === "feedback" && (
                  <div className="space-y-3 animate-pulse">
                    <p className="text-2xl font-bold text-black">{feedback}</p>
                    <p className="text-sm text-black opacity-60">
                      ✓ Auto-advancing to next question…
                    </p>
                  </div>
                )}
                {uiState === "weak_answer" && (
                  <div className="space-y-2 text-orange-600">
                    <p className="text-xl font-light">
                      ⚠️ I need more detail
                    </p>
                    <p className="text-sm opacity-60">
                      I'm listening for more relevant information
                    </p>
                  </div>
                )}
                {uiState === "interrupting" && (
                  <div className="space-y-2 text-red-600">
                    <p className="text-xl font-light">⏸️ Time's up!</p>
                    <p className="text-sm opacity-60">
                      Let's keep moving forward
                    </p>
                  </div>
                )}
              </div>

              {/* Keywords Found */}
              {foundKeywords.length > 0 && uiState === "weak_answer" && (
                <div className="mb-6 p-3 border-2 border-orange-600 bg-white">
                  <p className="text-sm text-black opacity-60 mb-2">
                    Keywords detected:
                  </p>
                  <p className="text-black">
                    {foundKeywords.join(", ")}
                  </p>
                </div>
              )}

              {/* Transcript */}
              {transcript && (
                <div className="mb-8 p-4 border-2 border-black bg-white">
                  <p className="text-sm text-black opacity-60 mb-2">
                    Your answer:
                  </p>
                  <p className="text-black text-lg">{transcript}</p>
                </div>
              )}

              {/* Buttons */}
              <div className="space-y-3 md:space-y-4">
                {uiState === "weak_answer" ? (
                  <>
                    <button
                      onClick={() => {
                        setTranscript("");
                        setFoundKeywords([]);
                        setUIState("speaking");
                      }}
                      className="w-full px-6 py-3 text-lg font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200"
                    >
                      🔄 Ask Again
                    </button>
                  </>
                ) : uiState === "feedback" ? (
                  <button
                    onClick={proceedToNextQuestion}
                    className="w-full px-6 py-3 text-lg font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200"
                  >
                    {currentQuestionIndex === roleQuestions.length - 1
                      ? "See Final Result"
                      : "Next Question"}
                  </button>
                ) : !transcript ? (
                  <>
                    <button
                      onClick={handlePlayQuestion}
                      disabled={uiState !== "idle"}
                      className="w-full px-6 py-3 text-lg font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      🔊 Play Question
                    </button>
                    <button
                      onClick={startRecording}
                      disabled={uiState !== "idle"}
                      className="w-full px-6 py-3 text-lg font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      🎙️ Start Recording
                    </button>
                    {uiState === "recording" && (
                      <button
                        onClick={stopRecording}
                        className="w-full px-6 py-3 text-lg font-medium text-white bg-black border-2 border-black hover:bg-white hover:text-black transition-all duration-200 animate-pulse"
                      >
                        ⏹️ Stop Recording
                      </button>
                    )}
                  </>
                ) : null}
                <button
                  onClick={handleBackHome}
                  disabled={
                    uiState !== "idle" &&
                    uiState !== "feedback" &&
                    uiState !== "weak_answer"
                  }
                  className="w-full px-6 py-3 text-sm font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Back Home
                </button>
              </div>
            </>
          )}

        {/* Salary Discussion State */}
        {uiState === "salary_discussion" && (
          <div className="text-center">
            <div className="mb-8 p-6 border-2 border-black bg-white">
              <p className="text-sm text-black opacity-60 mb-4">
                Salary Offer
              </p>
              <p className="text-4xl font-bold text-black mb-2">
                {formatSalary(offeredSalary)}
              </p>
              <p className="text-sm text-black opacity-60">per year</p>
            </div>
            <h2 className="text-2xl font-bold text-black mb-8">
              Are you comfortable with this salary?
            </h2>
            <div className="space-y-3 md:space-y-4">
              <button
                onClick={() => handleSalaryResponse(true)}
                className="w-full px-6 py-3 text-lg font-medium text-white bg-black border-2 border-black hover:bg-white hover:text-black transition-all duration-200"
              >
                ✓ Yes, I Accept
              </button>
              <button
                onClick={() => handleSalaryResponse(false)}
                className="w-full px-6 py-3 text-lg font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200"
              >
                💬 Let's Negotiate
              </button>
            </div>
          </div>
        )}

        {/* Negotiation State */}
        {uiState === "negotiation" && (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-black mb-6">
              Salary Negotiation
            </h2>
            <p className="text-lg text-black mb-8">
              Current offer: {formatSalary(offeredSalary)}
            </p>
            <p className="text-sm text-black opacity-60 mb-4">
              What salary would you like? (Just say the number)
            </p>
            <button
              onClick={() => {
                setUIState("recording");
                setTranscript("");
                startRecording();
              }}
              className="w-full px-6 py-3 text-lg font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200 mb-4"
            >
              🎙️ Record Your Counter Offer
            </button>
            <button
              onClick={() => {
                const increased = Math.round(offeredSalary * 1.1);
                setOfferedSalary(increased);
                setUIState("interview_complete");
              }}
              className="w-full px-6 py-3 text-sm font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200"
            >
              Accept +10% ({formatSalary(Math.round(offeredSalary * 1.1))})
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function InterviewPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen w-full flex flex-col items-center justify-center bg-white px-4 py-8">
          <p className="text-black">Loading interview...</p>
        </main>
      }
    >
      <InterviewContent />
    </Suspense>
  );
}
