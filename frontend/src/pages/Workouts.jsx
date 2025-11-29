import { useState, useEffect } from 'react';
import { Card, Button, Input, Select } from '../components/common';
import { workoutsAPI } from '../services/api';
import { format } from 'date-fns';

const WORKOUT_TYPES = [
  { value: 'Cardio', label: '🏃 Cardio' },
  { value: 'Strength', label: '🏋️ Strength' },
  { value: 'Flexibility', label: '🧘 Flexibility' },
  { value: 'HIIT', label: '⚡ HIIT' },
  { value: 'Sports', label: '⚽ Sports' },
];

export function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    workout_type: 'Cardio',
    duration_minutes: '',
    calories_burned: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchWorkouts();
  }, []);

  async function fetchWorkouts() {
    try {
      const response = await workoutsAPI.getAll();
      setWorkouts(response.data);
    } catch (error) {
      console.error('Failed to fetch workouts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = {
        ...formData,
        duration_minutes: parseInt(formData.duration_minutes),
        calories_burned: formData.calories_burned ? parseInt(formData.calories_burned) : null,
      };

      if (editingId) {
        await workoutsAPI.update(editingId, data);
      } else {
        await workoutsAPI.create(data);
      }

      setFormData({ workout_type: 'Cardio', duration_minutes: '', calories_burned: '', notes: '' });
      setShowForm(false);
      setEditingId(null);
      fetchWorkouts();
    } catch (error) {
      console.error('Failed to save workout:', error);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this workout?')) return;

    try {
      await workoutsAPI.delete(id);
      fetchWorkouts();
    } catch (error) {
      console.error('Failed to delete workout:', error);
    }
  }

  function handleEdit(workout) {
    setFormData({
      workout_type: workout.workout_type,
      duration_minutes: workout.duration_minutes.toString(),
      calories_burned: workout.calories_burned?.toString() || '',
      notes: workout.notes || '',
    });
    setEditingId(workout.id);
    setShowForm(true);
  }

  function cancelForm() {
    setFormData({ workout_type: 'Cardio', duration_minutes: '', calories_burned: '', notes: '' });
    setShowForm(false);
    setEditingId(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Workouts 💪</h1>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            + Log Workout
          </Button>
        )}
      </div>

      {/* Workout Form */}
      {showForm && (
        <Card className="mb-6" title={editingId ? 'Edit Workout' : 'Log New Workout'}>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Workout Type"
                value={formData.workout_type}
                onChange={(e) => setFormData({ ...formData, workout_type: e.target.value })}
                options={WORKOUT_TYPES}
                required
              />
              <Input
                label="Duration (minutes)"
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                placeholder="30"
                min="1"
                required
              />
              <Input
                label="Calories Burned (optional)"
                type="number"
                value={formData.calories_burned}
                onChange={(e) => setFormData({ ...formData, calories_burned: e.target.value })}
                placeholder="200"
                min="0"
              />
              <Input
                label="Notes (optional)"
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Great session!"
              />
            </div>
            <div className="flex gap-3 mt-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : (editingId ? 'Update Workout' : 'Log Workout')}
              </Button>
              <Button type="button" variant="secondary" onClick={cancelForm}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Workouts List */}
      <Card title="Workout History">
        {workouts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Type</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Duration</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Calories</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Notes</th>
                  <th className="text-right py-3 px-2 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {workouts.map((workout) => (
                  <tr key={workout.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2">
                      {format(new Date(workout.date), 'MMM d, yyyy')}
                    </td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {workout.workout_type}
                      </span>
                    </td>
                    <td className="py-3 px-2">{workout.duration_minutes} min</td>
                    <td className="py-3 px-2">{workout.calories_burned || '-'}</td>
                    <td className="py-3 px-2 text-gray-600 max-w-xs truncate">
                      {workout.notes || '-'}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => handleEdit(workout)}
                        className="text-blue-600 hover:underline mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(workout.id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No workouts logged yet. Click "Log Workout" to get started!
          </p>
        )}
      </Card>
    </div>
  );
}
