"use client";

import { useState } from "react";

import { supabase } from "@/lib/supabase";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    try {
      setLoading(true);

      if (isLogin) {
        const { error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) alert(error.message);
      } else {
        const { error } =
          await supabase.auth.signUp({
            email,
            password,
          });

        if (error) alert(error.message);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">

      <Card className="w-full max-w-md">

        <CardHeader>
          <CardTitle>
            {isLogin ? "Welcome Back" : "Create Account"}
          </CardTitle>

          <CardDescription>
            Sign in to access cognitive assessment history
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">

          <Input
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <Input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <Button
            onClick={handleAuth}
            className="w-full"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Create Account"}
          </Button>

          <Button
            variant="ghost"
            className="w-full"
            onClick={() =>
              setIsLogin(!isLogin)
            }
          >
            {isLogin
              ? "Need an account? Sign Up"
              : "Already have an account? Login"}
          </Button>

        </CardContent>

      </Card>
    </div>
  );
}