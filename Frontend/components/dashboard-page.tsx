"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Calendar, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchHistory, type HistoryEntry } from "@/lib/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface DashboardPageProps {
  onBack: () => void;
  onNewAssessment: () => void;
}

export function DashboardPage({ onBack, onNewAssessment }: DashboardPageProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await fetchHistory();
        setHistory(data);
      } catch (error) {
        console.error("Failed to load history:", error);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  const getRiskBadge = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'low':
        return <Badge className="bg-success text-success-foreground border-0">Low Risk</Badge>;
      case 'medium':
        return <Badge className="bg-warning text-warning-foreground border-0">Medium Risk</Badge>;
      case 'high':
        return <Badge className="bg-danger text-danger-foreground border-0">High Risk</Badge>;
    }
  };

  const getTrend = () => {
    if (history.length < 2) return null;
    const latest = history[0].cognitiveScore;
    const previous = history[1].cognitiveScore;
    const diff = latest - previous;
    
    if (diff > 2) {
      return { icon: TrendingUp, label: "Improving", color: "text-success" };
    } else if (diff < -2) {
      return { icon: TrendingDown, label: "Declining", color: "text-danger" };
    }
    return { icon: Minus, label: "Stable", color: "text-muted-foreground" };
  };

  const trend = getTrend();

  // Prepare chart data (reverse to show oldest first)
  const chartData = [...history].reverse().map((entry) => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: entry.cognitiveScore,
  }));

  // Calculate stats
  const averageScore = history.length > 0 
    ? Math.round(history.reduce((sum, h) => sum + h.cognitiveScore, 0) / history.length)
    : 0;
  const highestScore = history.length > 0 
    ? Math.max(...history.map(h => h.cognitiveScore))
    : 0;
  const lowestScore = history.length > 0 
    ? Math.min(...history.map(h => h.cognitiveScore))
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 md:px-8">
      <div className="w-full max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Assessment History</h1>
              <p className="text-muted-foreground">Track your cognitive health over time</p>
            </div>
          </div>
          <Button onClick={onNewAssessment}>
            New Assessment
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Total Assessments</p>
              <p className="text-2xl font-bold text-foreground">{history.length}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Average Score</p>
              <p className="text-2xl font-bold text-foreground">{averageScore}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Highest Score</p>
              <p className="text-2xl font-bold text-success">{highestScore}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">
                {trend ? "Trend" : "Lowest Score"}
              </p>
              {trend ? (
                <div className="flex items-center gap-2">
                  <trend.icon className={`w-5 h-5 ${trend.color}`} />
                  <span className={`text-lg font-semibold ${trend.color}`}>{trend.label}</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-foreground">{lowestScore}</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card className="border-border/50 shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Score Trend
            </CardTitle>
            <CardDescription>
              Your cognitive scores over the past assessments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length > 1 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "hsl(var(--foreground))" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <p>Not enough data to display trend. Complete more assessments to see your progress.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* History List */}
        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Past Results
            </CardTitle>
            <CardDescription>
              Detailed view of your previous assessments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {history.length > 0 ? (
              <div className="space-y-3">
                {history.map((entry, index) => (
                  <div 
                    key={entry.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary">{entry.cognitiveScore}</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          Assessment #{history.length - index}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(entry.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {index > 0 && (
                        <div className="text-sm text-muted-foreground">
                          {entry.cognitiveScore > history[index - 1].cognitiveScore ? (
                            <span className="text-danger">
                              -{entry.cognitiveScore - history[index - 1].cognitiveScore}
                            </span>
                          ) : entry.cognitiveScore < history[index - 1].cognitiveScore ? (
                            <span className="text-success">
                              +{history[index - 1].cognitiveScore - entry.cognitiveScore}
                            </span>
                          ) : (
                            <span>No change</span>
                          )}
                        </div>
                      )}
                      {getRiskBadge(entry.riskLevel)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No assessment history yet.</p>
                <Button onClick={onNewAssessment} className="mt-4">
                  Take Your First Assessment
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
