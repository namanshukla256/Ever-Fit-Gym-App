import { useState, useEffect } from 'react';
import { Card, Button } from '../components/common';
import { attendanceAPI } from '../services/api';
import { format, formatDistanceToNow } from 'date-fns';

export function Attendance() {
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [statusRes, historyRes] = await Promise.all([
        attendanceAPI.getTodayStatus(),
        attendanceAPI.getHistory()
      ]);
      setStatus(statusRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handlePunchIn() {
    setActionLoading(true);
    try {
      await attendanceAPI.punchIn();
      fetchData();
    } catch (error) {
      console.error('Punch in failed:', error);
      alert(error.response?.data?.detail || 'Punch in failed');
    } finally {
      setActionLoading(false);
    }
  }

  async function handlePunchOut() {
    setActionLoading(true);
    try {
      await attendanceAPI.punchOut();
      fetchData();
    } catch (error) {
      console.error('Punch out failed:', error);
      alert(error.response?.data?.detail || 'Punch out failed');
    } finally {
      setActionLoading(false);
    }
  }

  function formatDuration(minutes) {
    if (!minutes) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Attendance ⏰</h1>

      {/* Punch In/Out Card */}
      <Card className="mb-6">
        <div className="text-center py-8">
          {status?.is_punched_in ? (
            <>
              <div className="mb-4">
                <span className="inline-block px-4 py-2 bg-green-100 text-green-800 rounded-full text-lg font-semibold">
                  ✅ Currently Checked In
                </span>
              </div>
              <p className="text-gray-600 mb-2">
                Checked in at: {format(new Date(status.current_session.punch_in), 'h:mm a')}
              </p>
              <p className="text-gray-500 mb-6">
                {formatDistanceToNow(new Date(status.current_session.punch_in), { addSuffix: true })}
              </p>
              <Button
                variant="danger"
                size="lg"
                onClick={handlePunchOut}
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : '🚪 Punch Out'}
              </Button>
            </>
          ) : (
            <>
              <div className="mb-4">
                <span className="inline-block px-4 py-2 bg-gray-100 text-gray-800 rounded-full text-lg font-semibold">
                  ⏸️ Not Checked In
                </span>
              </div>
              <p className="text-gray-500 mb-6">
                Ready to start your gym session?
              </p>
              <Button
                variant="success"
                size="lg"
                onClick={handlePunchIn}
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : '🏃 Punch In'}
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* Attendance History */}
      <Card title="Attendance History">
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Punch In</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Punch Out</th>
                  <th className="text-left py-3 px-2 font-semibold text-gray-600">Duration</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2">
                      {format(new Date(record.punch_in), 'MMM d, yyyy')}
                    </td>
                    <td className="py-3 px-2">
                      <span className="text-green-600">
                        {format(new Date(record.punch_in), 'h:mm a')}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      {record.punch_out ? (
                        <span className="text-red-600">
                          {format(new Date(record.punch_out), 'h:mm a')}
                        </span>
                      ) : (
                        <span className="text-yellow-600">In Progress</span>
                      )}
                    </td>
                    <td className="py-3 px-2 font-medium">
                      {formatDuration(record.duration_minutes)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No attendance records yet. Punch in to start tracking!
          </p>
        )}
      </Card>
    </div>
  );
}
