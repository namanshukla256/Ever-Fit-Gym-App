import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/common';
import { useAuth } from '../hooks/useAuth';
import { workoutsAPI, plansAPI, attendanceAPI } from '../services/api';
import { format } from 'date-fns';

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalWorkouts: 0, totalHours: 0, totalCalories: 0 });
  const [recentWorkouts, setRecentWorkouts] = useState([]);
  const [upcomingPlans, setUpcomingPlans] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [workoutsRes, plansRes, statusRes] = await Promise.all([
          workoutsAPI.getAll(),
          plansAPI.getAll(),
          attendanceAPI.getTodayStatus()
        ]);

        const workouts = workoutsRes.data;
        setRecentWorkouts(workouts.slice(0, 5));

        // Calculate stats
        const totalWorkouts = workouts.length;
        const totalMinutes = workouts.reduce((sum, w) => sum + w.duration_minutes, 0);
        const totalCalories = workouts.reduce((sum, w) => sum + (w.calories_burned || 0), 0);
        setStats({
          totalWorkouts,
          totalHours: (totalMinutes / 60).toFixed(1),
          totalCalories
        });

        // Get upcoming plans (not completed)
        const plans = plansRes.data.filter(p => !p.is_completed);
        setUpcomingPlans(plans.slice(0, 5));

        setAttendanceStatus(statusRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const handlePunchIn = async () => {
    try {
      await attendanceAPI.punchIn();
      const statusRes = await attendanceAPI.getTodayStatus();
      setAttendanceStatus(statusRes.data);
    } catch (error) {
      console.error('Punch in failed:', error);
    }
  };

  const handlePunchOut = async () => {
    try {
      await attendanceAPI.punchOut();
      const statusRes = await attendanceAPI.getTodayStatus();
      setAttendanceStatus(statusRes.data);
    } catch (error) {
      console.error('Punch out failed:', error);
    }
  };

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
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome back, {user?.name}! 👋
        </h1>
        
        {/* Quick Punch In/Out */}
        <div className="flex items-center gap-3">
          {attendanceStatus?.is_punched_in ? (
            <button
              onClick={handlePunchOut}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              ⏱️ Punch Out
            </button>
          ) : (
            <button
              onClick={handlePunchIn}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              ⏱️ Punch In
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-blue-50 border-l-4 border-blue-500">
          <div className="flex items-center">
            <span className="text-3xl mr-4">💪</span>
            <div>
              <p className="text-sm text-gray-600">Total Workouts</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalWorkouts}</p>
            </div>
          </div>
        </Card>

        <Card className="bg-green-50 border-l-4 border-green-500">
          <div className="flex items-center">
            <span className="text-3xl mr-4">⏱️</span>
            <div>
              <p className="text-sm text-gray-600">Total Hours</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalHours}</p>
            </div>
          </div>
        </Card>

        <Card className="bg-orange-50 border-l-4 border-orange-500">
          <div className="flex items-center">
            <span className="text-3xl mr-4">🔥</span>
            <div>
              <p className="text-sm text-gray-600">Calories Burned</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalCalories}</p>
            </div>
          </div>
        </Card>

        <Card className="bg-purple-50 border-l-4 border-purple-500">
          <div className="flex items-center">
            <span className="text-3xl mr-4">📅</span>
            <div>
              <p className="text-sm text-gray-600">Upcoming Plans</p>
              <p className="text-2xl font-bold text-gray-800">{upcomingPlans.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Workouts">
          {recentWorkouts.length > 0 ? (
            <div className="space-y-3">
              {recentWorkouts.map((workout) => (
                <div key={workout.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">{workout.workout_type}</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(workout.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-blue-600">{workout.duration_minutes} min</p>
                    {workout.calories_burned && (
                      <p className="text-sm text-gray-500">{workout.calories_burned} cal</p>
                    )}
                  </div>
                </div>
              ))}
              <Link to="/workouts" className="block text-center text-blue-600 hover:underline mt-4">
                View all workouts →
              </Link>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No workouts logged yet. <Link to="/workouts" className="text-blue-600 hover:underline">Start tracking!</Link>
            </p>
          )}
        </Card>

        <Card title="Upcoming Plans">
          {upcomingPlans.length > 0 ? (
            <div className="space-y-3">
              {upcomingPlans.map((plan) => (
                <div key={plan.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">{plan.title}</p>
                    <p className="text-sm text-gray-500">{plan.workout_type}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-purple-600">
                      {format(new Date(plan.scheduled_date), 'MMM d')}
                    </p>
                  </div>
                </div>
              ))}
              <Link to="/planner" className="block text-center text-blue-600 hover:underline mt-4">
                View all plans →
              </Link>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No plans scheduled. <Link to="/planner" className="text-blue-600 hover:underline">Create a plan!</Link>
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
