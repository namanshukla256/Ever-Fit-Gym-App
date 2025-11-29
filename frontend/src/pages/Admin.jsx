import { useState, useEffect } from 'react';
import { Card, Button } from '../components/common';
import { adminAPI } from '../services/api';
import { format } from 'date-fns';

export function Admin() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getStats()
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      if (error.response?.status === 403) {
        alert('Admin access required');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteUser(userId, email) {
    if (!confirm(`Delete user ${email}? This will remove all their data.`)) return;
    try {
      await adminAPI.deleteUser(userId);
      fetchData();
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert(error.response?.data?.detail || 'Failed to delete user');
    }
  }

  async function handleToggleAdmin(userId) {
    try {
      await adminAPI.toggleAdmin(userId);
      fetchData();
    } catch (error) {
      console.error('Failed to toggle admin:', error);
      alert(error.response?.data?.detail || 'Failed to toggle admin status');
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard 🔐</h1>

      {/* Overall Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{stats.total_users}</p>
              <p className="text-gray-500">Total Users</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{stats.total_workouts}</p>
              <p className="text-gray-500">Total Workouts</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">{stats.total_attendance}</p>
              <p className="text-gray-500">Gym Visits</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">{stats.total_plans}</p>
              <p className="text-gray-500">Scheduled Plans</p>
            </div>
          </Card>
        </div>
      )}

      {/* Workouts by Type */}
      {stats && Object.keys(stats.workouts_by_type).length > 0 && (
        <Card title="Workouts by Type (All Users)" className="mb-6">
          <div className="flex flex-wrap gap-3">
            {Object.entries(stats.workouts_by_type).map(([type, count]) => (
              <div key={type} className="px-4 py-2 bg-gray-100 rounded-lg">
                <span className="font-semibold capitalize">{type}</span>
                <span className="ml-2 text-blue-600">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Users Table */}
      <Card title="All Users">
        {users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">User</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Email</th>
                  <th className="text-center py-3 px-2 font-semibold text-gray-600">Role</th>
                  <th className="text-center py-3 px-2 font-semibold text-gray-600">Workouts</th>
                  <th className="text-center py-3 px-2 font-semibold text-gray-600">Visits</th>
                  <th className="text-center py-3 px-2 font-semibold text-gray-600">Plans</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Joined</th>
                  <th className="text-right py-3 px-2 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2 font-medium">{user.name}</td>
                    <td className="py-3 px-2 text-gray-600">{user.email}</td>
                    <td className="py-3 px-2 text-center">
                      {user.is_admin ? (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-semibold">
                          Admin
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          Member
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center">{user.total_workouts}</td>
                    <td className="py-3 px-2 text-center">{user.total_attendance}</td>
                    <td className="py-3 px-2 text-center">{user.total_plans}</td>
                    <td className="py-3 px-2 text-gray-500 text-sm">
                      {format(new Date(user.created_at), 'MMM d, yyyy')}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleToggleAdmin(user.id)}
                        >
                          {user.is_admin ? 'Remove Admin' : 'Make Admin'}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDeleteUser(user.id, user.email)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No users found.</p>
        )}
      </Card>
    </div>
  );
}
