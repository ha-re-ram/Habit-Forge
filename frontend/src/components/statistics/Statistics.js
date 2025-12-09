import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BarChart3, Calendar, Flame, TrendingUp, Target } from 'lucide-react';
import ApiService from '../../services/api';
import { toast } from 'sonner';

export const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, habitsData, completionsData] = await Promise.all([
        ApiService.getStatistics(),
        ApiService.getHabits(),
        ApiService.getCompletions(),
      ]);
      setStats(statsData);
      setHabits(habitsData);
      setCompletions(completionsData);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load statistics');
      setLoading(false);
    }
  };

  const getCompletionRate = () => {
    if (!stats || stats.total_habits === 0) return 0;
    return Math.round((stats.completed_today / stats.total_habits) * 100);
  };

  const getWeeklyData = () => {
    const weekData = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayCompletions = completions.filter((c) => c.date === dateStr).length;
      
      weekData.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        completions: dayCompletions,
      });
    }
    
    return weekData;
  };

  const getCategoryBreakdown = () => {
    const breakdown = {};
    habits.forEach((habit) => {
      breakdown[habit.category] = (breakdown[habit.category] || 0) + 1;
    });
    return Object.entries(breakdown).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / habits.length) * 100),
    }));
  };

  const weeklyData = getWeeklyData();
  const categoryData = getCategoryBreakdown();
  const completionRate = getCompletionRate();

  if (loading) {
    return (
      <div className="min-h-screen gradient-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-32 bg-muted rounded-xl" />
            <div className="h-64 bg-muted rounded-xl" />
            <div className="h-64 bg-muted rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="animate-slide-up">
          <h1 className="text-3xl font-bold mb-2">Statistics & Progress</h1>
          <p className="text-muted-foreground">
            Track your habit-building journey and celebrate your wins
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-fade-in">
          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-3xl font-bold">{stats?.total_habits || 0}</span>
              </div>
              <p className="text-sm font-medium">Total Habits</p>
              <p className="text-xs text-muted-foreground mt-1">Active tracking</p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-secondary-foreground" />
                </div>
                <span className="text-3xl font-bold">{stats?.completed_today || 0}</span>
              </div>
              <p className="text-sm font-medium">Completed Today</p>
              <p className="text-xs text-muted-foreground mt-1">{completionRate}% completion rate</p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center">
                  <Flame className="w-6 h-6 text-accent-foreground" />
                </div>
                <span className="text-3xl font-bold">{stats?.current_streak || 0}</span>
              </div>
              <p className="text-sm font-medium">Current Streak</p>
              <p className="text-xs text-muted-foreground mt-1">Keep it going!</p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-foreground" />
                </div>
                <span className="text-3xl font-bold">{stats?.completions_30_days || 0}</span>
              </div>
              <p className="text-sm font-medium">This Month</p>
              <p className="text-xs text-muted-foreground mt-1">Total completions</p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Progress Chart */}
        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Weekly Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weeklyData.map((day, index) => {
                const maxCompletions = Math.max(...weeklyData.map((d) => d.completions), 1);
                const percentage = (day.completions / maxCompletions) * 100;
                
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{day.day}</span>
                      <span className="text-muted-foreground">{day.completions} habits</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full gradient-primary transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <div className="grid md:grid-cols-2 gap-6 animate-slide-up">
          <Card>
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {categoryData.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No habits to display
                  </p>
                ) : (
                  categoryData.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.category}</span>
                        <span className="text-muted-foreground">
                          {item.count} habits ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full gradient-secondary transition-all duration-500"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Achievement Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                    <Flame className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Streak Master</p>
                    <p className="text-sm text-muted-foreground">
                      {stats?.current_streak || 0} day consistency streak
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center">
                    <Target className="w-6 h-6 text-secondary-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Habit Builder</p>
                    <p className="text-sm text-muted-foreground">
                      {stats?.total_habits || 0} active habits tracked
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Progress Champion</p>
                    <p className="text-sm text-muted-foreground">
                      {stats?.completions_30_days || 0} completions this month
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
