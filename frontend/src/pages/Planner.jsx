import { useState, useEffect } from 'react';
import { Card, Button, Input, Select } from '../components/common';
import { plansAPI } from '../services/api';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';

const WORKOUT_TYPES = [
  { value: 'cardio', label: 'Cardio' },
  { value: 'strength', label: 'Strength' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'hiit', label: 'HIIT' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'crossfit', label: 'CrossFit' },
  { value: 'sports', label: 'Sports' },
  { value: 'other', label: 'Other' },
];

export function Planner() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    workout_type: 'cardio',
    scheduled_date: '',
    notes: ''
  });
  const [editingId, setEditingId] = useState(null);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  useEffect(() => {
    fetchPlans();
  }, []);

  async function fetchPlans() {
    try {
      const res = await plansAPI.getAll();
      setPlans(res.data);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    } finally {
      setLoading(false);
    }
  }

  function getPlansForDate(date) {
    return plans.filter(plan => {
      const planDate = parseISO(plan.scheduled_date);
      return isSameDay(planDate, date);
    });
  }

  function handleDayClick(date) {
    setSelectedDate(date);
    setFormData({
      ...formData,
      scheduled_date: format(date, 'yyyy-MM-dd')
    });
    setShowForm(true);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await plansAPI.update(editingId, formData);
      } else {
        await plansAPI.create(formData);
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ title: '', workout_type: 'cardio', scheduled_date: '', notes: '' });
      fetchPlans();
    } catch (error) {
      console.error('Failed to save plan:', error);
      alert(error.response?.data?.detail || 'Failed to save plan');
    }
  }

  function handleEdit(plan) {
    setFormData({
      title: plan.title,
      workout_type: plan.workout_type,
      scheduled_date: plan.scheduled_date,
      notes: plan.notes || ''
    });
    setEditingId(plan.id);
    setShowForm(true);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this plan?')) return;
    try {
      await plansAPI.delete(id);
      fetchPlans();
    } catch (error) {
      console.error('Failed to delete plan:', error);
    }
  }

  async function handleComplete(id) {
    try {
      await plansAPI.complete(id);
      fetchPlans();
    } catch (error) {
      console.error('Failed to complete plan:', error);
    }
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
        <h1 className="text-3xl font-bold text-gray-800">Planner 📅</h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingId(null); }}>
          {showForm ? 'Cancel' : '+ New Plan'}
        </Button>
      </div>

      {/* Plan Form */}
      {showForm && (
        <Card className="mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? 'Edit Plan' : 'Create New Plan'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Morning cardio session"
                required
              />
              <Select
                label="Workout Type"
                value={formData.workout_type}
                onChange={(e) => setFormData({ ...formData, workout_type: e.target.value })}
                options={WORKOUT_TYPES}
                required
              />
            </div>
            <Input
              label="Scheduled Date"
              type="date"
              value={formData.scheduled_date}
              onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
              required
            />
            <Input
              label="Notes (optional)"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional notes..."
            />
            <div className="flex gap-2">
              <Button type="submit">{editingId ? 'Update' : 'Create'} Plan</Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Weekly Calendar View */}
      <Card title={`Week of ${format(weekStart, 'MMM d, yyyy')}`} className="mb-6">
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => {
            const dayPlans = getPlansForDate(day);
            const isToday = isSameDay(day, new Date());
            
            return (
              <div
                key={day.toISOString()}
                className={`min-h-32 p-2 rounded-lg border-2 cursor-pointer transition-colors ${
                  isToday 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => handleDayClick(day)}
              >
                <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-blue-600' : 'text-gray-600'}`}>
                  <div>{format(day, 'EEE')}</div>
                  <div className={`text-lg ${isToday ? 'text-blue-700' : 'text-gray-800'}`}>
                    {format(day, 'd')}
                  </div>
                </div>
                <div className="space-y-1">
                  {dayPlans.slice(0, 3).map((plan) => (
                    <div
                      key={plan.id}
                      className={`text-xs p-1 rounded truncate ${
                        plan.is_completed
                          ? 'bg-green-100 text-green-700 line-through'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(plan);
                      }}
                    >
                      {plan.title}
                    </div>
                  ))}
                  {dayPlans.length > 3 && (
                    <div className="text-xs text-gray-500">+{dayPlans.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Upcoming Plans List */}
      <Card title="All Plans">
        {plans.length > 0 ? (
          <div className="space-y-3">
            {plans
              .sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date))
              .map((plan) => (
                <div
                  key={plan.id}
                  className={`p-4 rounded-lg border ${
                    plan.is_completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className={`font-semibold ${plan.is_completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                        {plan.title}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                        <span>{format(parseISO(plan.scheduled_date), 'MMM d, yyyy')}</span>
                        <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                          {plan.workout_type}
                        </span>
                        {plan.is_completed && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                      {plan.notes && (
                        <p className="text-sm text-gray-500 mt-2">{plan.notes}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {!plan.is_completed && (
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => handleComplete(plan.id)}
                        >
                          ✓
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEdit(plan)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(plan.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No plans yet. Click on a day or use the button above to create one!
          </p>
        )}
      </Card>
    </div>
  );
}
