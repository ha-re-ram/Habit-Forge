import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Target, TrendingUp, Flame, Calendar, Sparkles } from 'lucide-react';
import ApiService from '../services/api';
import HabitCard from '../components/habits/HabitCard';
import CreateHabitDialog from '../components/habits/CreateHabitDialog';
import { toast } from 'sonner';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    total_habits: 0,
    completed_today: 0,
    current_streak: 0,
    completions_30_days: 0,
  });
  const [habits, setHabits] = useState([]);
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(true);
  const [quoteLoading, setQuoteLoading] = useState(false);

  useEffect(() => {
    loadData();
    loadQuote();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, habitsData] = await Promise.all([
        ApiService.getStatistics(),
        ApiService.getHabits(),
      ]);
      setStats(statsData);
      setHabits(habitsData.slice(0, 4)); // Show only first 4 habits on dashboard
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const loadQuote = async () => {
    try {
      setQuoteLoading(true);
      const response = await ApiService.getMotivationalQuote();
      setQuote(response.quote);
    } catch (error) {
      setQuote('Stay focused, stay strong, build your best self one day at a time.');
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleHabitComplete = async (habitId) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await ApiService.markHabitComplete({
        habit_id: habitId,
        date: today,
        count: 1,
      });
      toast.success('Habit completed! 🎉');
      loadData();
    } catch (error) {
      toast.error('Failed to mark habit as complete');
    }
  };

  const handleHabitCreated = () => {
    loadData();
  };

  return (
    <div className="min-h-screen gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Motivational Quote Section */}
        <Card className="gradient-primary text-primary-foreground border-0 shadow-glow-primary animate-slide-up">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="text-lg md:text-xl font-medium mb-2">
                  {quoteLoading ? 'Loading inspiration...' : quote}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadQuote}
                  className="text-primary-foreground hover:bg-white/20 mt-2"
                >
                  Get New Quote
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary-foreground" />
                </div>
                <p className="text-2xl font-bold">{stats.total_habits}</p>
                <p className="text-sm text-muted-foreground">Active Habits</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-lg gradient-secondary flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-secondary-foreground" />
                </div>
                <p className="text-2xl font-bold">{stats.completed_today}</p>
                <p className="text-sm text-muted-foreground">Completed Today</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-lg gradient-accent flex items-center justify-center">
                  <Flame className="w-5 h-5 text-accent-foreground" />
                </div>
                <p className="text-2xl font-bold">{stats.current_streak}</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-foreground" />
                </div>
                <p className="text-2xl font-bold">{stats.completions_30_days}</p>
                <p className="text-sm text-muted-foreground">This Month</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Habits */}
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Today's Habits</h2>
            <CreateHabitDialog onHabitCreated={handleHabitCreated} />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-20 bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : habits.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-12 text-center">
                <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No habits yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start building better habits today!
                </p>
                <CreateHabitDialog onHabitCreated={handleHabitCreated} />
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {habits.map((habit) => (
                <HabitCard
                  key={habit._id}
                  habit={habit}
                  onComplete={handleHabitComplete}
                  onUpdate={loadData}
                  onDelete={loadData}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
