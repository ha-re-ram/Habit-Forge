import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dumbbell, Search, Sparkles, ChevronRight, Play } from 'lucide-react';
import ApiService from '../../services/api';
import { toast } from 'sonner';

export const WorkoutGuide = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [workoutTip, setWorkoutTip] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);

  const exerciseCategories = [
    {
      name: 'Strength Training',
      exercises: [
        { name: 'Push-ups', description: 'Upper body strength builder', image: 'https://images.unsplash.com/photo-1597347409198-f190c008a3bd' },
        { name: 'Squats', description: 'Lower body power exercise', image: 'https://images.unsplash.com/photo-1566241477600-ac026ad43874' },
        { name: 'Deadlifts', description: 'Full body compound movement', image: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155' },
        { name: 'Pull-ups', description: 'Back and arm strengthener', image: 'https://images.unsplash.com/photo-1589451431369-f569890dfd84' },
      ],
    },
    {
      name: 'Cardio',
      exercises: [
        { name: 'Running', description: 'Cardiovascular endurance', image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5' },
        { name: 'Cycling', description: 'Low-impact cardio', image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f' },
        { name: 'Jump Rope', description: 'High-intensity cardio', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a' },
        { name: 'Swimming', description: 'Full body cardio workout', image: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487' },
      ],
    },
    {
      name: 'Flexibility',
      exercises: [
        { name: 'Yoga', description: 'Mind-body flexibility', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b' },
        { name: 'Stretching', description: 'Muscle flexibility routine', image: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0' },
        { name: 'Pilates', description: 'Core strength and flexibility', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a' },
      ],
    },
  ];

  const handleGetWorkoutTip = async (exerciseName) => {
    setLoading(true);
    setSelectedExercise(exerciseName);
    try {
      const response = await ApiService.getWorkoutTip(
        `Provide detailed form guide and tips for ${exerciseName}`,
        'Include proper form cues, common mistakes to avoid, and safety tips'
      );
      setWorkoutTip(response.tip);
      toast.success('Workout tip loaded!');
    } catch (error) {
      toast.error('Failed to load workout tip');
      setWorkoutTip('Focus on proper form over weight. Engage your core, maintain neutral spine, and control the movement through full range of motion.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter an exercise name');
      return;
    }

    setLoading(true);
    setSelectedExercise(searchQuery);
    try {
      const response = await ApiService.getWorkoutTip(
        `Provide detailed form guide and tips for ${searchQuery}`,
        'Include proper form cues, common mistakes to avoid, and safety tips'
      );
      setWorkoutTip(response.tip);
      toast.success('Workout tip loaded!');
    } catch (error) {
      toast.error('Failed to load workout tip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="animate-slide-up">
          <h1 className="text-3xl font-bold mb-2">Workout & Exercise Guide</h1>
          <p className="text-muted-foreground">
            Get AI-powered form tips and exercise guidance to maximize your results
          </p>
        </div>

        {/* Search */}
        <Card className="animate-fade-in">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search for any exercise... (e.g., bench press, lunges)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={loading}
                className="gradient-primary text-primary-foreground"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Get Tips
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* AI Workout Tip Display */}
        {workoutTip && (
          <Card className="animate-slide-up border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                {selectedExercise} - Form Guide
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none">
                <p className="text-base leading-relaxed whitespace-pre-wrap">{workoutTip}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Exercise Categories */}
        <div className="space-y-6 animate-slide-up">
          {exerciseCategories.map((category, categoryIndex) => (
            <div key={categoryIndex}>
              <h2 className="text-2xl font-bold mb-4">{category.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {category.exercises.map((exercise, exerciseIndex) => (
                  <Card
                    key={exerciseIndex}
                    className="border-border hover:shadow-lg transition-smooth group cursor-pointer overflow-hidden"
                    onClick={() => handleGetWorkoutTip(exercise.name)}
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={exercise.image}
                        alt={exercise.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-smooth"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                      <Button
                        size="icon"
                        className="absolute bottom-4 right-4 gradient-primary text-primary-foreground shadow-glow-primary opacity-0 group-hover:opacity-100 transition-smooth"
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-1">{exercise.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {exercise.description}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-smooth"
                      >
                        Get Form Tips
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Tips */}
        <Card className="animate-fade-in gradient-accent text-accent-foreground border-0">
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Pro Training Tips</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Always warm up for 5-10 minutes before intense exercise</li>
                  <li>• Focus on proper form over lifting heavy weights</li>
                  <li>• Stay hydrated throughout your workout</li>
                  <li>• Allow adequate rest between sets and workout days</li>
                  <li>• Listen to your body and avoid pushing through pain</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WorkoutGuide;
