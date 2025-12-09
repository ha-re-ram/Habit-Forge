import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Target, Search, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import ApiService from '../../services/api';
import HabitCard from './HabitCard';
import CreateHabitDialog from './CreateHabitDialog';
import { toast } from 'sonner';

export const HabitList = () => {
  const [habits, setHabits] = useState([]);
  const [filteredHabits, setFilteredHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = ['all', 'Fitness', 'Health', 'Productivity', 'Mindfulness', 'Learning', 'Social'];

  useEffect(() => {
    loadHabits();
  }, []);

  useEffect(() => {
    filterHabits();
  }, [habits, searchQuery, categoryFilter]);

  const loadHabits = async () => {
    try {
      const data = await ApiService.getHabits();
      setHabits(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load habits');
      setLoading(false);
    }
  };

  const filterHabits = () => {
    let filtered = habits;

    if (searchQuery) {
      filtered = filtered.filter((habit) =>
        habit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        habit.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((habit) => habit.category === categoryFilter);
    }

    setFilteredHabits(filtered);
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
    } catch (error) {
      toast.error('Failed to mark habit as complete');
    }
  };

  return (
    <div className="min-h-screen gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between animate-slide-up">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Habits</h1>
            <p className="text-muted-foreground">
              Manage and track all your habits in one place
            </p>
          </div>
          <CreateHabitDialog onHabitCreated={loadHabits} />
        </div>

        {/* Filters */}
        <Card className="animate-fade-in">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search habits..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Habits Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-32 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredHabits.length === 0 ? (
          <Card className="border-dashed animate-scale-in">
            <CardContent className="p-12 text-center">
              <Target className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">
                {searchQuery || categoryFilter !== 'all' ? 'No habits found' : 'No habits yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery || categoryFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Create your first habit to get started!'}
              </p>
              {!searchQuery && categoryFilter === 'all' && (
                <CreateHabitDialog onHabitCreated={loadHabits} />
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up">
            {filteredHabits.map((habit) => (
              <HabitCard
                key={habit._id}
                habit={habit}
                onComplete={handleHabitComplete}
                onUpdate={loadHabits}
                onDelete={loadHabits}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HabitList;
