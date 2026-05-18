"use client";

import { useEffect, useState } from "react";

import { OnboardingScreen } from "@/components/onboarding-screen";
import { CognitiveTest } from "@/components/cognitive-test";
import { SpeechTest } from "@/components/speech-test";
import { ProcessingScreen } from "@/components/processing-screen";
import { ResultsPage } from "@/components/results-page";
import { DashboardPage } from "@/components/dashboard-page";
import { AuthPage } from "@/components/auth-page";

import {
  analyzeAssessment,
  type AssessmentResult,
  type AssessmentData,
} from "@/lib/api";

import { supabase } from "@/lib/supabase";

import { saveAssessment } from "@/lib/db";

import {
  generateAssessmentTasks,
} from "@/lib/task-selector";

import type {
  CognitiveTask,
} from "@/lib/tasks";

import {
  scoreAssessment,
} from "@/lib/scoring-engine";

// =========================================
// SCREEN TYPES
// =========================================

type AppScreen =
  | "onboarding"
  | "cognitive"
  | "speech"
  | "processing"
  | "results"
  | "dashboard";

// =========================================
// TYPES
// =========================================

interface UserData {
  name: string;
  age: number;
}

interface SpeechData {
  dayDescription: string;
  animalList: string;
  recordingDuration: number;
}

// =========================================
// MAIN COMPONENT
// =========================================

export default function Home() {

  // =======================================
  // APP STATE
  // =======================================

  const [currentScreen, setCurrentScreen] =
    useState<AppScreen>("onboarding");

  const [userData, setUserData] =
    useState<UserData | null>(null);

  const [speechData, setSpeechData] =
    useState<SpeechData | null>(null);

  const [result, setResult] =
    useState<AssessmentResult | null>(null);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [user, setUser] =
    useState<any>(null);

  // =======================================
  // DYNAMIC TASK ENGINE
  // =======================================

  const [tasks, setTasks] =
    useState<CognitiveTask[]>([]);

  const [
    currentTaskIndex,
    setCurrentTaskIndex,
  ] = useState(0);

  const [
    taskResponses,
    setTaskResponses,
  ] = useState<
    Record<string, string>
  >({});

  const currentTask =
    tasks[currentTaskIndex];

  // =======================================
  // AUTH LISTENER
  // =======================================

  useEffect(() => {
    supabase.auth
      .getUser()
      .then(({ data }) => {
        setUser(data.user);
      });

    const {
      data: { subscription },
    } =
      supabase.auth.onAuthStateChange(
        (_, session) => {
          setUser(
            session?.user ?? null
          );
        }
      );

    return () =>
      subscription.unsubscribe();
  }, []);

  // =======================================
  // ONBOARDING COMPLETE
  // =======================================

  const handleOnboardingComplete = (
    name: string,
    age: number
  ) => {

    setUserData({
      name,
      age,
    });

    // -----------------------------------
    // GENERATE DYNAMIC TASKS
    // -----------------------------------

    const generatedTasks =
      generateAssessmentTasks();

    setTasks(generatedTasks);

    setCurrentTaskIndex(0);

    setTaskResponses({});

    console.log(
      "GENERATED TASKS:",
      generatedTasks
    );

    setCurrentScreen("cognitive");
  };

  // =======================================
  // HANDLE TASK RESPONSE
  // =======================================

  const handleTaskResponse = (
    response: string
  ) => {

    if (!currentTask) return;

    // -----------------------------------
    // SAVE RESPONSE
    // -----------------------------------

    setTaskResponses((prev) => ({
      ...prev,

      [currentTask.id]:
        response,
    }));

    // -----------------------------------
    // NEXT TASK
    // -----------------------------------

    if (
      currentTaskIndex <
      tasks.length - 1
    ) {

      setCurrentTaskIndex(
        (prev) => prev + 1
      );

      return;
    }

    // -----------------------------------
    // ALL TASKS COMPLETE
    // -----------------------------------

    console.log(
      "FINAL TASK RESPONSES:",
      taskResponses
    );

    setCurrentScreen("speech");
  };

  // =======================================
  // MAIN ASSESSMENT PROCESS
  // =======================================

  const handleSpeechComplete =
    async (data: SpeechData) => {

      setSpeechData(data);

      setCurrentScreen(
        "processing"
      );

      setIsLoading(true);

      setError(null);

      // -----------------------------------
      // VALIDATION
      // -----------------------------------

      if (!userData) {

        setError(
          "Missing assessment data."
        );

        setCurrentScreen(
          "onboarding"
        );

        setIsLoading(false);

        return;
      }

      // ===================================
      // DYNAMIC TASK SCORING
      // ===================================

      const scoredResponses =
        tasks.map((task) => ({
          task,

          response:
            taskResponses[
              task.id
            ] || "",
        }));

      const dynamicScores =
        scoreAssessment(
          scoredResponses
        );

      console.log(
        "DYNAMIC SCORES:",
        dynamicScores
      );

      // ===================================
      // PREPARE API DATA
      // ===================================

      const assessmentData: AssessmentData =
        {
          userId: user.id,

          name: userData.name,

          age: userData.age,

          cognitiveTest: {
            memoryWords: [],

            recalledWords: [],

            attentionAnswer:
              "",

            attentionCorrect:
              dynamicScores.attention_score >
              60,
          },

          speechTest: data,
        };

      try {

        // =================================
        // AI INTERPRETATION
        // =================================

        const res =
          await analyzeAssessment(
            assessmentData
          );

        // =================================
        // OVERRIDE WITH DYNAMIC SCORES
        // =================================

        res.cognitiveScore =
          dynamicScores.risk_score;

        res.riskLevel =
          dynamicScores.risk_level;

        res.features.memoryScore =
          dynamicScores.memory_score;

        res.features.attentionScore =
          dynamicScores.attention_score;

        res.features.speechClarity =
          dynamicScores.speech_clarity;

        res.features.lexicalDiversity =
          dynamicScores.lexical_diversity;

        res.features.speechComplexity =
          dynamicScores.speech_complexity;

        res.features.speechRate =
          dynamicScores.speech_rate;

        res.features.fillerWordStability =
          dynamicScores.filler_word_stability;

        res.features.pauseStability =
          dynamicScores.pause_stability;

        console.log(
          "FINAL RESULT:",
          res
        );

        // =================================
        // SAVE TO DATABASE
        // =================================

        await saveAssessment({
          user_id: user.id,

          memory_score:
            res.features
              .memoryScore,

          attention_score:
            res.features
              .attentionScore,

          speech_clarity:
            res.features
              .speechClarity,

          lexical_diversity:
            res.features
              .lexicalDiversity,

          speech_complexity:
            res.features
              .speechComplexity,

          speech_rate:
            res.features
              .speechRate,

          filler_word_stability:
            res.features
              .fillerWordStability,

          pause_stability:
            res.features
              .pauseStability,

          transcript:
            data.dayDescription,

          animal_response:
            data.animalList,

          ai_interpretation:
            res.aiInterpretation,

          risk_score:
            res.cognitiveScore,

          risk_level:
            res.riskLevel,
        });

        // =================================
        // SET RESULT
        // =================================

        setResult(res);

        setCurrentScreen(
          "results"
        );

      } catch (err) {

        console.error(err);

        setError(
          "Something went wrong. Please try again."
        );

        setCurrentScreen(
          "cognitive"
        );

      } finally {

        setIsLoading(false);

      }
    };

  // =======================================
  // RETAKE
  // =======================================

  const handleRetake = () => {

    setSpeechData(null);

    setResult(null);

    const generatedTasks =
      generateAssessmentTasks();

    setTasks(generatedTasks);

    setCurrentTaskIndex(0);

    setTaskResponses({});

    setCurrentScreen(
      "cognitive"
    );
  };

  // =======================================
  // DASHBOARD
  // =======================================

  const handleViewHistory = () => {
    setCurrentScreen("dashboard");
  };

  const handleBackFromDashboard =
    () => {

      if (result) {

        setCurrentScreen(
          "results"
        );

      } else {

        setCurrentScreen(
          "onboarding"
        );
      }
    };

  // =======================================
  // NEW ASSESSMENT
  // =======================================

  const handleNewAssessment =
    () => {

      setSpeechData(null);

      setResult(null);

      const generatedTasks =
        generateAssessmentTasks();

      setTasks(generatedTasks);

      setCurrentTaskIndex(0);

      setTaskResponses({});

      setCurrentScreen(
        userData
          ? "cognitive"
          : "onboarding"
      );
    };

  // =======================================
  // FULL RESET
  // =======================================

  const handleFullReset = () => {

    setUserData(null);

    setSpeechData(null);

    setResult(null);

    setError(null);

    setCurrentScreen(
      "onboarding"
    );
  };

  // =======================================
  // AUTH GATE
  // =======================================

  if (!user) {
    return <AuthPage />;
  }

  // =======================================
  // UI
  // =======================================

  return (
    <main className="min-h-screen flex flex-col">

      {/* ERROR */}
      {error && (
        <div className="bg-red-100 text-red-600 p-3 text-center text-sm">
          {error}
        </div>
      )}

      {/* ONBOARDING */}
      {currentScreen ===
        "onboarding" && (
        <OnboardingScreen
          onStart={
            handleOnboardingComplete
          }
        />
      )}

      {/* COGNITIVE */}
      {currentScreen ===
        "cognitive" &&
        currentTask && (
          <CognitiveTest
            task={currentTask}
            onComplete={
              handleTaskResponse
            }
          />
        )}

      {/* SPEECH */}
      {currentScreen ===
        "speech" && (
        <SpeechTest
          onComplete={
            handleSpeechComplete
          }
        />
      )}

      {/* PROCESSING */}
      {currentScreen ===
        "processing" && (
        <ProcessingScreen
          isLoading={isLoading}
        />
      )}

      {/* RESULTS */}
      {currentScreen ===
        "results" &&
        result &&
        userData && (
          <ResultsPage
            result={result}
            userName={
              userData.name
            }
            onRetake={
              handleRetake
            }
            onViewHistory={
              handleViewHistory
            }
          />
        )}

      {/* DASHBOARD */}
      {currentScreen ===
        "dashboard" && (
        <DashboardPage
          onBack={
            handleBackFromDashboard
          }
          onNewAssessment={
            handleNewAssessment
          }
        />
      )}

    </main>
  );
}