const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
        throw new Error(error.detail || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Habits
  async createHabit(habitData) {
    return this.request('/api/habits', {
      method: 'POST',
      body: JSON.stringify(habitData),
    });
  }

  async getHabits() {
    return this.request('/api/habits');
  }

  async getHabit(habitId) {
    return this.request(`/api/habits/${habitId}`);
  }

  async updateHabit(habitId, habitData) {
    return this.request(`/api/habits/${habitId}`, {
      method: 'PUT',
      body: JSON.stringify(habitData),
    });
  }

  async deleteHabit(habitId) {
    return this.request(`/api/habits/${habitId}`, {
      method: 'DELETE',
    });
  }

  // Completions
  async markHabitComplete(completionData) {
    return this.request('/api/completions', {
      method: 'POST',
      body: JSON.stringify(completionData),
    });
  }

  async getCompletions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/api/completions${queryString ? `?${queryString}` : ''}`);
  }

  async deleteCompletion(habitId, date) {
    return this.request(`/api/completions/${habitId}/${date}`, {
      method: 'DELETE',
    });
  }

  // Statistics
  async getStatistics() {
    return this.request('/api/statistics');
  }

  // AI Services
  async getMotivationalQuote(prompt = 'Give me a motivational quote for building habits') {
    return this.request('/api/ai/motivational-quote', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  async getHabitSuggestion(prompt, context = '') {
    return this.request('/api/ai/habit-suggestion', {
      method: 'POST',
      body: JSON.stringify({ prompt, context }),
    });
  }

  async getWorkoutTip(prompt, context = '') {
    return this.request('/api/ai/workout-tip', {
      method: 'POST',
      body: JSON.stringify({ prompt, context }),
    });
  }

  async getProgressInsight(prompt, context = '') {
    return this.request('/api/ai/progress-insight', {
      method: 'POST',
      body: JSON.stringify({ prompt, context }),
    });
  }
}

export default new ApiService();
