"use client";

import { useEffect, useState } from "react";
import { Brain, Activity, BarChart3, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ProcessingScreenProps {
  isLoading: boolean;
}

const processingSteps = [
  { icon: Brain, label: "Analyzing cognitive responses" },
  { icon: Activity, label: "Processing speech patterns" },
  { icon: BarChart3, label: "Calculating risk indicators" },
  { icon: Shield, label: "Generating secure report" }
];

export function ProcessingScreen({ isLoading }: ProcessingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(10);

  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev; // stop at 90% until backend finishes
        return prev + 2;
      });

      setCurrentStep((prev) => {
        if (prev >= processingSteps.length - 1) return prev;
        return prev + (Math.random() > 0.6 ? 1 : 0);
      });
    }, 300);

    return () => clearInterval(interval);
  }, [isLoading]);

  // When loading finishes → jump to 100%
  useEffect(() => {
    if (!isLoading) {
      setProgress(100);
    }
  }, [isLoading]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-md mx-auto text-center">

        {/* Brain animation */}
        <div className="relative mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-primary/10">
            <Brain className="w-12 h-12 text-primary animate-pulse" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border-2 border-primary/20 animate-ping" />
          </div>
        </div>

        <h1 className="text-2xl font-semibold mb-2">
          Analyzing Your Assessment
        </h1>

        <p className="text-muted-foreground mb-8">
          Please wait while we process your cognitive and speech patterns...
        </p>

        {/* Progress */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <Progress value={progress} className="h-2 mb-4" />
            <p className="text-sm text-muted-foreground">
              {Math.round(progress)}% complete
            </p>
          </CardContent>
        </Card>

        {/* Steps */}
        <div className="space-y-3">
          {processingSteps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = index === currentStep;
            const isComplete = index < currentStep;

            return (
              <div
                key={step.label}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  isActive
                    ? "bg-primary/10 border border-primary/20"
                    : isComplete
                    ? "opacity-60"
                    : "opacity-30"
                }`}
              >
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted">
                  <StepIcon className="w-4 h-4" />
                </div>

                <span className="text-sm">{step.label}</span>

                {isActive && (
                  <div className="ml-auto w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                )}
              </div>
            );
          })}
        </div>

        <p className="text-sm text-muted-foreground mt-8">
          Step 3 of 3 • Processing Results
        </p>
      </div>
    </div>
  );
}