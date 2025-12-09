import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Target, TrendingUp, Users, Zap, ArrowRight, Sparkles, Flame, Award } from 'lucide-react';

export const Hero = ({ onGetStarted }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 gradient-hero opacity-50" />
      
      {/* Hero Section */}
      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Navigation */}
          <nav className="flex items-center justify-between mb-20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow-primary">
                <Target className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-bold">HabitForge</span>
            </div>
            <Button 
              onClick={onGetStarted}
              variant="outline"
              className="hover:bg-primary hover:text-primary-foreground"
            >
              Sign In
            </Button>
          </nav>

          {/* Hero Content */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
            <div className={`space-y-8 ${isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">AI-Powered Habit Building</span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
                Build Better
                <span className="block mt-2">
                  <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                    Habits Daily
                  </span>
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
                Transform your life one habit at a time. Get AI-powered insights,
                personalized workout tips, and stay motivated with our intelligent
                habit tracking system.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  onClick={onGetStarted}
                  className="gradient-primary text-primary-foreground shadow-glow-primary hover:shadow-glow-primary hover:scale-105 transition-smooth text-lg h-14 px-8"
                >
                  Start Building Habits
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-8 text-lg hover:bg-accent hover:text-accent-foreground"
                >
                  Learn More
                </Button>
              </div>

              {/* Social Proof */}
              <div className="flex items-center gap-8 pt-4">
                <div>
                  <p className="text-3xl font-bold">10K+</p>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">50K+</p>
                  <p className="text-sm text-muted-foreground">Habits Tracked</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">4.9</p>
                  <p className="text-sm text-muted-foreground">User Rating</p>
                </div>
              </div>
            </div>

            {/* Hero Image */}
            <div className={`relative ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1589451431369-f569890dfd84"
                  alt="Fitness motivation"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                
                {/* Floating Stats Cards */}
                <Card className="absolute top-6 right-6 glass border-white/20 animate-scale-in">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg gradient-secondary flex items-center justify-center">
                      <Flame className="w-5 h-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">30 Day Streak</p>
                      <p className="text-xs text-muted-foreground">Keep going!</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="absolute bottom-6 left-6 glass border-white/20 animate-scale-in" style={{ animationDelay: '0.2s' }}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg gradient-accent flex items-center justify-center">
                      <Award className="w-5 h-5 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">5 Habits Done</p>
                      <p className="text-xs text-muted-foreground">Today</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Features Section */}
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need to Succeed</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Powerful features designed to help you build and maintain life-changing habits
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-border hover:shadow-lg transition-smooth group">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center group-hover:shadow-glow-primary transition-smooth">
                    <Sparkles className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold">AI Insights</h3>
                  <p className="text-muted-foreground">
                    Get personalized habit suggestions and motivational quotes powered by AI
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-smooth group">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center group-hover:shadow-glow-secondary transition-smooth">
                    <Zap className="w-6 h-6 text-secondary-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold">Workout Tips</h3>
                  <p className="text-muted-foreground">
                    Expert exercise form guides and training tips to maximize your results
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-smooth group">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center group-hover:shadow-glow-accent transition-smooth">
                    <TrendingUp className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold">Progress Tracking</h3>
                  <p className="text-muted-foreground">
                    Visualize your progress with detailed charts and streak tracking
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-smooth group">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center group-hover:shadow-lg transition-smooth">
                    <Users className="w-6 h-6 text-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold">Community</h3>
                  <p className="text-muted-foreground">
                    Join thousands of users building better habits together
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-20 text-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Ready to Transform Your Life?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start your journey to better habits today. No credit card required.
            </p>
            <Button
              size="lg"
              onClick={onGetStarted}
              className="gradient-primary text-primary-foreground shadow-glow-primary hover:shadow-glow-primary hover:scale-105 transition-smooth text-lg h-14 px-8"
            >
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
