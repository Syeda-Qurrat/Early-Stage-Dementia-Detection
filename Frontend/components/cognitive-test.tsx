"use client";

import { useState } from "react";

import {
  Brain,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Textarea } from "@/components/ui/textarea";

import { Badge } from "@/components/ui/badge";

import { Progress } from "@/components/ui/progress";

import type {
  CognitiveTask,
} from "@/lib/tasks";

interface CognitiveTestProps {
  task: CognitiveTask;

  onComplete: (
    response: string
  ) => void;
}

export function CognitiveTest({
  task,
  onComplete,
}: CognitiveTestProps) {
  const [response, setResponse] =
    useState("");

  // --------------------------------
  // WORD COUNT
  // --------------------------------
  const wordCount = response
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // --------------------------------
  // PROGRESS SIMULATION
  // --------------------------------
  const progress = Math.min(
    (wordCount / 40) * 100,
    100
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-4 md:p-8">

      <div className="w-full max-w-3xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-8">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Brain className="w-4 h-4" />

            <span className="text-sm font-medium">
              Adaptive Cognitive Assessment
            </span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight mb-3">
            Cognitive Task
          </h1>

          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-7">
            Please complete the following cognitive task carefully and naturally.
          </p>

        </div>

        {/* TASK CARD */}
        <Card className="border-0 shadow-2xl rounded-3xl overflow-hidden bg-background/90 backdrop-blur">

          {/* TOP BAR */}
          <div className="h-2 bg-gradient-to-r from-primary to-primary/60" />

          <CardHeader className="space-y-6 pt-8">

            {/* BADGES */}
            <div className="flex flex-wrap items-center gap-3">

              <Badge
                variant="secondary"
                className="rounded-full px-4 py-1 text-sm"
              >
                {task.type.toUpperCase()}
              </Badge>

              <Badge
                className="rounded-full px-4 py-1 text-sm"
              >
                {task.difficulty.toUpperCase()}
              </Badge>

            </div>

            {/* TITLE */}
            <div className="space-y-3">

              <CardTitle className="text-3xl leading-tight">
                {task.title}
              </CardTitle>

              <CardDescription className="text-base leading-8 text-muted-foreground">

                {task.instruction}

              </CardDescription>

            </div>

          </CardHeader>

          <CardContent className="space-y-6 pb-8">

            {/* RESPONSE BOX */}
            <div className="space-y-3">

              <Textarea
                placeholder="Type your response here..."
                value={response}
                onChange={(e) =>
                  setResponse(
                    e.target.value
                  )
                }
                className="min-h-[220px] rounded-2xl border-muted resize-none text-base leading-7 p-5"
              />

              {/* LIVE STATS */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">

                <div className="flex items-center gap-2 text-muted-foreground">

                  <Sparkles className="w-4 h-4" />

                  <span>
                    Word Count:
                    {" "}
                    {wordCount}
                  </span>

                </div>

                <div className="text-muted-foreground">
                  Format:
                  {" "}
                  {task.expectedFormat}
                </div>

              </div>

            </div>

            {/* PROGRESS */}
            <div className="space-y-2">

              <div className="flex items-center justify-between text-sm">

                <span className="text-muted-foreground">
                  Response Progress
                </span>

                <span className="font-medium">
                  {Math.round(progress)}%
                </span>

              </div>

              <Progress
                value={progress}
                className="h-2"
              />

            </div>

            {/* CONTINUE */}
            <Button
              className="w-full h-14 rounded-2xl text-base font-medium"
              disabled={
                response.trim().length < 3
              }
              onClick={() =>
                onComplete(response)
              }
            >
              Continue Assessment

              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

          </CardContent>

        </Card>

        {/* FOOTER */}
        <p className="text-center text-sm text-muted-foreground mt-6">

          AI-powered adaptive cognitive analysis system

        </p>

      </div>

    </div>
  );
}