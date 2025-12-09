import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Plus, Sparkles } from 'lucide-react';
import ApiService from '../../services/api';
import { toast } from 'sonner';

export const CreateHabitDialog = ({ onHabitCreated }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiSuggestionLoading, setAiSuggestionLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Fitness',
    frequency: 'daily',
    goal_count: 1,
  });

  const categories = ['Fitness', 'Health', 'Productivity', 'Mindfulness', 'Learning', 'Social'];
  const frequencies = ['daily', 'weekly', 'custom'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter a habit name');
      return;
    }

    setLoading(true);
    try {
      await ApiService.createHabit(formData);
      toast.success('Habit created successfully! 🎉');
      setOpen(false);
      setFormData({
        name: '',
        description: '',
        category: 'Fitness',
        frequency: 'daily',
        goal_count: 1,
      });
      if (onHabitCreated) onHabitCreated();
    } catch (error) {
      toast.error('Failed to create habit');
    } finally {
      setLoading(false);
    }
  };

  const getAISuggestion = async () => {
    setAiSuggestionLoading(true);
    try {
      const response = await ApiService.getHabitSuggestion(
        'Suggest a new habit for someone who wants to improve their fitness and discipline',
        `Current category interest: ${formData.category}`
      );
      
      try {
        const suggestion = JSON.parse(response.suggestion);
        setFormData({
          ...formData,
          name: suggestion.name || '',
          description: suggestion.description || '',
          category: suggestion.category || formData.category,
          frequency: suggestion.frequency || 'daily',
        });
        toast.success('AI suggestion applied!');
      } catch {
        toast.info('Got a suggestion, but applying manually');
      }
    } catch (error) {
      toast.error('Failed to get AI suggestion');
    } finally {
      setAiSuggestionLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gradient-primary text-primary-foreground shadow-glow-primary hover:scale-105 transition-smooth">
          <Plus className="w-4 h-4 mr-2" />
          New Habit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create New Habit</DialogTitle>
        </DialogHeader>
        
        <Button
          variant="outline"
          onClick={getAISuggestion}
          disabled={aiSuggestionLoading}
          className="w-full mb-4"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {aiSuggestionLoading ? 'Getting AI Suggestion...' : 'Get AI Suggestion'}
        </Button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Habit Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Morning Workout"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your habit..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value) => setFormData({ ...formData, frequency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {frequencies.map((freq) => (
                    <SelectItem key={freq} value={freq}>
                      {freq.charAt(0).toUpperCase() + freq.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal_count">Daily Goal</Label>
            <Input
              id="goal_count"
              type="number"
              min="1"
              value={formData.goal_count}
              onChange={(e) =>
                setFormData({ ...formData, goal_count: parseInt(e.target.value) || 1 })
              }
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 gradient-primary text-primary-foreground"
            >
              {loading ? 'Creating...' : 'Create Habit'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateHabitDialog;
