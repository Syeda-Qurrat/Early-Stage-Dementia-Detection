"use client";

import {
  Download,
  RefreshCw,
  Activity,
  Brain,
  Mic,
  AlertTriangle,
  CheckCircle,
  Info,
  Timer,
  MessageSquareWarning,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

import type { AssessmentResult } from "@/lib/api";
import { generateReport } from "@/lib/api";

interface ResultsPageProps {
  result: AssessmentResult;
  userName: string;
  onRetake: () => void;
  onViewHistory: () => void;
}

export function ResultsPage({
  result,
  userName,
  onRetake,
  onViewHistory,
}: ResultsPageProps) {
  // --------------------------------
  // RISK CONFIG
  // --------------------------------
  const getRiskConfig = (level: "low" | "medium" | "high") => {
    switch (level) {
      case "low":
        return {
          color: "bg-green-500",
          textColor: "text-green-500",
          borderColor: "border-green-200",
          icon: CheckCircle,
          label: "Low Risk",
          description:
            "Your cognitive and speech patterns appear healthy.",
        };

      case "medium":
        return {
          color: "bg-yellow-500",
          textColor: "text-yellow-500",
          borderColor: "border-yellow-200",
          icon: Info,
          label: "Medium Risk",
          description:
            "Some mild cognitive irregularities were detected.",
        };

      case "high":
        return {
          color: "bg-red-500",
          textColor: "text-red-500",
          borderColor: "border-red-200",
          icon: AlertTriangle,
          label: "High Risk",
          description:
            "Several indicators suggest possible cognitive decline.",
        };
    }
  };

  const riskConfig = getRiskConfig(result.riskLevel);
  const RiskIcon = riskConfig.icon;

  // --------------------------------
  // DOWNLOAD REPORT
  // --------------------------------
  const handleDownload = async () => {
    const blob = await generateReport(result);

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = `assessment-report-${Date.now()}.txt`;

    a.click();

    URL.revokeObjectURL(url);
  };

  // --------------------------------
  // FEATURE CARDS
  // --------------------------------
  const safeNumber = (
    value: number,
    fallback = 0
  ) =>
    Number.isFinite(value)
      ? value
      : fallback;

  const featureCards = [
    {
      icon: Brain,
      label: "Memory Score",
      value: safeNumber(
        result.features.memoryScore
      ),
      description: "Word recall accuracy",
    },

    {
      icon: Brain,
      label: "Attention Score",
      value: safeNumber(
        result.features.attentionScore
      ),
      description:
        "Attention task performance",
    },

    {
      icon: Mic,
      label: "Speech Clarity",
      value: safeNumber(
        result.features.speechClarity
      ),
      description:
        "Overall speech fluency",
    },

    {
      icon: Activity,
      label: "Lexical Diversity",
      value: safeNumber(
        result.features
          .lexicalDiversity
      ),
      description:
        "Vocabulary richness",
    },

    {
      icon: Activity,
      label: "Speech Complexity",
      value: safeNumber(
        result.features
          .speechComplexity
      ),
      description:
        "Sentence structure quality",
    },

    {
      icon: Timer,
      label: "Speech Rate",
      value: safeNumber(
        Math.min(
          result.features.speechRate,
          100
        ),
        80
      ),
      description: "Words per minute",
    },

    {
      icon: MessageSquareWarning,
      label: "Filler Word Stability",
      value: safeNumber(
        result.features
          .fillerWordStability,
        75
      ),
      description:
        "Hesitation detection",
    },

    {
      icon: Activity,
      label: "Pause Stability",
      value: safeNumber(
        result.features.pauseStability,
        70
      ),
      description:
        "Speaking continuity",
    },
  ];

  // --------------------------------
  // AI INTERPRETATION
  // --------------------------------
  

  return (
    <div className="min-h-screen bg-muted/20 py-8 px-4">

      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold mb-2">
            Cognitive Assessment Results
          </h1>

          <p className="text-muted-foreground">
            Detailed analysis of cognitive and speech-based indicators
          </p>
        </div>

        {/* MAIN SCORE */}
        <Card className={`mb-8 border-2 ${riskConfig.borderColor}`}>
          <CardContent className="pt-8 pb-8">

            <div className="flex flex-col lg:flex-row items-center gap-8">

              {/* SCORE CIRCLE */}
              <div className="relative w-44 h-44">

                <svg className="w-full h-full -rotate-90">
                  <circle
                    cx="88"
                    cy="88"
                    r="78"
                    strokeWidth="10"
                    className="text-muted/20"
                    fill="none"
                  />

                  <circle
                    cx="88"
                    cy="88"
                    r="78"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={`${
                      (result.cognitiveScore / 100) * 490
                    } 490`}
                    className={riskConfig.textColor}
                    strokeLinecap="round"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-bold">
                    {result.cognitiveScore}
                  </span>

                  <span className="text-sm text-muted-foreground">
                    /100
                  </span>
                </div>

              </div>

              {/* RISK DETAILS */}
              <div className="flex-1">

                <div className="flex items-center gap-2 mb-3">
                  <RiskIcon className={riskConfig.textColor} />

                  <Badge className={`${riskConfig.color} text-white`}>
                    {riskConfig.label}
                  </Badge>
                </div>

                <p className="text-muted-foreground mb-4">
                  {riskConfig.description}
                </p>

                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Patient:</strong> {userName}
                  </p>

                  <p>
                    <strong>Confidence:</strong>{" "}
                    {result.confidence}%
                  </p>

                  <p>
                    <strong>Assessment Type:</strong>{" "}
                    Cognitive + NLP-based Speech Analysis
                  </p>
                </div>

              </div>

            </div>

          </CardContent>
        </Card>

        {/* FEATURE ANALYSIS */}
        <Card className="mb-8">

          <CardHeader>
            <CardTitle>Feature Analysis</CardTitle>

            <CardDescription>
              NLP and cognitive features extracted from assessment
            </CardDescription>
          </CardHeader>

          <CardContent>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">

              {featureCards.map((feature) => (
                <div
                  key={feature.label}
                  className="border rounded-2xl p-4 bg-background"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <feature.icon className="w-4 h-4 text-primary" />

                    <span className="text-sm font-medium">
                      {feature.label}
                    </span>
                  </div>

                  <Progress value={safeNumber(feature.value, 0)} className="mb-2"/>

                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-muted-foreground">
                      {feature.description}
                    </span>

                    <span className="font-medium">
                      {Math.round(safeNumber(feature.value))}
                    </span>
                  </div>
                </div>
              ))}

            </div>

          </CardContent>
        </Card>

        {/* AI INTERPRETATION */}
        <Card className="mb-8">

          <CardHeader>

            <CardTitle>AI Interpretation</CardTitle>
            <CardDescription>
              Gemini-generated cognitive language analysis
            </CardDescription>
            
          </CardHeader>

          <CardContent>

            <div className="p-5 rounded-2xl bg-muted/40 leading-7 whitespace-pre-wrap text-sm">
              {result.aiInterpretation}
            </div>

          </CardContent>

        </Card>

        {/* RECOMMENDATIONS */}
        <Card className="mb-8">

          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>

          <CardContent>

            <ul className="space-y-3 text-sm">

              {result.recommendations.map((rec, i) => (
                <li key={i}>
                  • {rec}
                </li>
              ))}

            </ul>

          </CardContent>
        </Card>

        {/* ACTIONS */}
        <div className="flex flex-col sm:flex-row gap-3">

          <Button
            onClick={handleDownload}
            variant="outline"
            className="h-12 rounded-xl"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Report
          </Button>

          <Button
            onClick={onViewHistory}
            variant="outline"
            className="h-12 rounded-xl"
          >
            <Activity className="w-4 h-4 mr-2" />
            View History
          </Button>

          <Button
            onClick={onRetake}
            className="h-12 rounded-xl"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retake Assessment
          </Button>

        </div>

      </div>

    </div>
  );
}