import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Sparkles, TrendingUp, AlertCircle, Lightbulb, RefreshCw } from 'lucide-react';
import ApiService from '../../services/api';
import { toast } from 'sonner';

export const Insights = () => {
  const [insight, setInsight] = useState('');
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, habitsData] = await Promise.all([
        ApiService.getStatistics(),
        ApiService.getHabits(),
      ]);
      setStats(statsData);
      setHabits(habitsData);
      await loadInitialInsights();
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const loadInitialInsights = async () => {
    setLoading(true);
    try {
      const [quoteResponse, insightResponse] = await Promise.all([
        ApiService.getMotivationalQuote('Give me a powerful motivational quote for building better habits'),
        ApiService.getProgressInsight(
          'Analyze my habit tracking progress',
          `Total habits: ${stats?.total_habits || 0}, Completed today: ${stats?.completed_today || 0}, Current streak: ${stats?.current_streak || 0}`
        ),
      ]);
      setQuote(quoteResponse.quote);
      setInsight(insightResponse.insight);
    } catch (error) {
      setQuote('Stay focused, stay strong, build your best self one day at a time.');
      setInsight('Keep tracking your habits consistently. Every small step counts toward your bigger goals!');
    } finally {
      setLoading(false);
    }
  };

  const refreshQuote = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getMotivationalQuote();
      setQuote(response.quote);
      toast.success('New quote loaded!');
    } catch (error) {
      toast.error('Failed to load new quote');
    } finally {
      setLoading(false);
    }
  };

  const refreshInsight = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getProgressInsight(
        'Give me personalized insights on my habit tracking progress',
        `Total habits: ${stats?.total_habits || 0}, Completed today: ${stats?.completed_today || 0}, Current streak: ${stats?.current_streak || 0}, Completions this month: ${stats?.completions_30_days || 0}`
      );
      setInsight(response.insight);
      toast.success('Insight refreshed!');
    } catch (error) {
      toast.error('Failed to refresh insight');
    } finally {
      setLoading(false);
    }
  };

  const getRecommendations = () => {
    const recommendations = [];

    if (stats?.current_streak === 0) {
      recommendations.push({
        title: 'Start Your Streak',
        description: 'Complete at least one habit today to begin building momentum!',
        icon: TrendingUp,
        color: 'gradient-primary',
      });
    }

    if (stats?.total_habits < 3) {
      recommendations.push({
        title: 'Add More Habits',
        description: 'Building 3-5 habits helps create a more balanced routine.',
        icon: Lightbulb,
        color: 'gradient-secondary',
      });
    }

    if (stats?.completed_today < stats?.total_habits) {
      recommendations.push({
        title: 'Complete Today\'s Goals',
        description: `You have ${stats.total_habits - stats.completed_today} habits left to complete today.`,
        icon: AlertCircle,
        color: 'gradient-accent',
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        title: 'You\'re Doing Great!',
        description: 'All your habits are on track. Keep up the excellent work!',
        icon: Sparkles,
        color: 'gradient-primary',
      });
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="min-h-screen gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="animate-slide-up">
          <h1 className="text-3xl font-bold mb-2">AI-Powered Insights</h1>
          <p className="text-muted-foreground">
            Get personalized recommendations and motivation to stay on track
          </p>
        </div>

        {/* Motivational Quote */}
        <Card className="gradient-primary text-primary-foreground border-0 shadow-glow-primary animate-fade-in">
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium mb-2 opacity-90">Daily Motivation</p>
                <p className="text-xl md:text-2xl font-semibold mb-4">
                  {loading && !quote ? 'Loading inspiration...' : quote}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshQuote}
                  disabled={loading}
                  className="text-primary-foreground hover:bg-white/20"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  New Quote
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Progress Insight */}
        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Progress Analysis
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={refreshInsight}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-6 rounded-lg bg-muted/50">
              <p className="text-lg leading-relaxed">
                {loading && !insight ? 'Analyzing your progress...' : insight}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <div className="space-y-4 animate-slide-up">
          <h2 className="text-2xl font-bold">Personalized Recommendations</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((rec, index) => {
              const Icon = rec.icon;
              return (
                <Card key={index} className="border-border hover:shadow-lg transition-smooth">
                  <CardContent className="p-6 space-y-4">
                    <div className={`w-12 h-12 rounded-xl ${rec.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{rec.title}</h3>
                      <p className="text-muted-foreground">{rec.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Quick Stats Summary */}
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Your Progress Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold gradient-primary bg-clip-text text-transparent">
                  {stats?.total_habits || 0}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Active Habits</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold gradient-secondary bg-clip-text text-transparent">
                  {stats?.completed_today || 0}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Done Today</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold gradient-accent bg-clip-text text-transparent">
                  {stats?.current_streak || 0}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Day Streak</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{stats?.completions_30_days || 0}</p>
                <p className="text-sm text-muted-foreground mt-1">This Month</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Insights;
