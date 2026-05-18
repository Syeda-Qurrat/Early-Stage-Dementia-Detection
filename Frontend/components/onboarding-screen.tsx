"use client";

import { useState } from "react";
import { Brain, Shield, Activity, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";

interface OnboardingScreenProps {
  onStart: (name: string, age: number) => void;
}

export function OnboardingScreen({ onStart }: OnboardingScreenProps) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [errors, setErrors] = useState<{ name?: string; age?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const ageNum = Number(age);

    const newErrors: { name?: string; age?: string } = {};

    if (!trimmedName) {
      newErrors.name = "Please enter your name";
    }

    if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 120) {
      newErrors.age = "Please enter a valid age (18–120)";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // 🔥 UX improvement: simulate processing
    setIsSubmitting(true);

    setTimeout(() => {
      onStart(trimmedName, ageNum);
      setIsSubmitting(false);
    }, 500); // slight delay for smooth UX
  };

  const features = [
    {
      icon: Brain,
      title: "Cognitive Assessment",
      description: "Memory and attention tests to evaluate cognitive function",
    },
    {
      icon: Activity,
      title: "Speech Analysis",
      description: "Advanced speech pattern analysis for early detection",
    },
    {
      icon: Shield,
      title: "Private & Secure",
      description: "Your data is protected and confidential",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-2xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
            <Brain className="w-8 h-8 text-primary" />
          </div>

          <h1 className="text-3xl md:text-4xl font-semibold text-foreground mb-3">
            Cognitive Health Screening
          </h1>

          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            This tool helps identify early signs of cognitive decline through speech and cognitive tests.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {features.map((feature) => (
            <Card key={feature.title} className="bg-card/50 border-border/50">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-medium text-foreground mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Form */}
        <Card className="border-border/50 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Get Started</CardTitle>
            <CardDescription>
              Enter your information to begin the assessment
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit}>
              <FieldGroup className="gap-4">

                {/* Name */}
                <Field>
                  <FieldLabel htmlFor="name">Full Name</FieldLabel>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive mt-1">{errors.name}</p>
                  )}
                </Field>

                {/* Age */}
                <Field>
                  <FieldLabel htmlFor="age">Age</FieldLabel>
                  <Input
                    id="age"
                    type="number"
                    placeholder="Enter your age"
                    value={age}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setAge(e.target.value);
                      setErrors((prev) => ({ ...prev, age: undefined }));
                    }}
                    className={errors.age ? "border-destructive" : ""}
                    min={18}
                    max={120}
                  />
                  {errors.age && (
                    <p className="text-sm text-destructive mt-1">{errors.age}</p>
                  )}
                </Field>

              </FieldGroup>

              {/* Button */}
              <Button
                type="submit"
                className="w-full mt-6"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Starting...
                  </>
                ) : (
                  "Start Assessment"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground text-center mt-6 max-w-md mx-auto">
          This screening tool is for informational purposes only and does not constitute medical advice.
          Please consult a healthcare professional for proper diagnosis.
        </p>
      </div>
    </div>
  );
}