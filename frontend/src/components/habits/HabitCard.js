import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { CheckCircle2, Circle, MoreVertical, Pencil, Trash2, Flame } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import ApiService from '../../services/api';
import EditHabitDialog from './EditHabitDialog';
import { toast } from 'sonner';

export const HabitCard = ({ habit, onComplete, onUpdate, onDelete }) => {
  const [isCompleted, setIsCompleted] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    checkCompletionStatus();
    calculateStreak();
  }, [habit]);

  const checkCompletionStatus = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const completions = await ApiService.getCompletions({
        habit_id: habit._id,
        start_date: today,
        end_date: today,
      });
      setIsCompleted(completions.length > 0);
    } catch (error) {
      console.error('Error checking completion:', error);
    }
  };

  const calculateStreak = async () => {
    try {
      const completions = await ApiService.getCompletions({ habit_id: habit._id });
      let currentStreak = 0;
      let checkDate = new Date();

      while (true) {
        const dateStr = checkDate.toISOString().split('T')[0];
        const dayCompletion = completions.find((c) => c.date === dateStr);

        if (dayCompletion) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }

        if (currentStreak > 100) break; // Safety limit
      }

      setStreak(currentStreak);
    } catch (error) {
      console.error('Error calculating streak:', error);
    }
  };

  const handleComplete = async () => {
    if (isCompleted) {
      try {
        const today = new Date().toISOString().split('T')[0];
        await ApiService.deleteCompletion(habit._id, today);
        setIsCompleted(false);
        toast.success('Habit unmarked');
        if (onComplete) onComplete(habit._id);
      } catch (error) {
        toast.error('Failed to unmark habit');
      }
    } else {
      setIsCompleted(true);
      if (onComplete) onComplete(habit._id);
    }
  };

  const handleDelete = async () => {
    try {
      await ApiService.deleteHabit(habit._id);
      toast.success('Habit deleted');
      if (onDelete) onDelete();
    } catch (error) {
      toast.error('Failed to delete habit');
    }
  };

  const getCategoryGradient = () => {
    const gradients = {
      Fitness: 'gradient-primary',
      Health: 'gradient-secondary',
      Productivity: 'gradient-accent',
      Mindfulness: 'bg-purple-500',
      Learning: 'bg-blue-500',
      Social: 'bg-pink-500',
    };
    return gradients[habit.category] || 'gradient-primary';
  };

  return (
    <>
      <Card className="border-border hover:shadow-lg transition-smooth group">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-3 flex-1">
              <button
                onClick={handleComplete}
                className="mt-1 transition-smooth hover:scale-110"
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-6 h-6 text-secondary" />
                ) : (
                  <Circle className="w-6 h-6 text-muted-foreground" />
                )}
              </button>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">{habit.name}</h3>
                {habit.description && (
                  <p className="text-sm text-muted-foreground mb-2">
                    {habit.description}
                  </p>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <span
                    className={`px-3 py-1 rounded-full text-white ${getCategoryGradient()}`}
                  >
                    {habit.category}
                  </span>
                  {streak > 0 && (
                    <div className="flex items-center gap-1 text-primary">
                      <Flame className="w-4 h-4" />
                      <span className="font-medium">{streak} day streak</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-smooth"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{habit.frequency}</span>
            <span>Goal: {habit.goal_count}x</span>
          </div>
        </CardContent>
      </Card>

      {showEditDialog && (
        <EditHabitDialog
          habit={habit}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          onHabitUpdated={onUpdate}
        />
      )}
    </>
  );
};

export default HabitCard;
