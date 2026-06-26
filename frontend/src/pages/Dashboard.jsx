import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Timer from '../components/Timer';
import api from '../api/axios';
import useAuthStore from '../store/authStore';

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const formatMinutes = (mins) => {
  if (!mins) return '0h 0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

/**
 * Dashboard Page
 * Reengineered from: ki_timesheets/processor.php get_time_users, get_time_projects
 * Legacy: server-rendered PHP with annotations arrays
 * Modern: React + Recharts with data from GET /api/time-entries/report
 */
const Dashboard = () => {
  const { user } = useAuthStore();
  const [report, setReport] = useState({ summary: {}, byGroup: [] });
  const [recentEntries, setRecentEntries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
      const [reportRes, entriesRes, projectsRes] = await Promise.all([
        api.get(`/time-entries/report?from=${monthStart}&groupBy=project`),
        api.get('/time-entries?from=' + new Date(Date.now() - 7 * 86400000).toISOString()),
        api.get('/projects'),
      ]);
      setReport(reportRes.data);
      setRecentEntries(entriesRes.data.slice(0, 10));
      setProjects(projectsRes.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const chartData = report.byGroup?.slice(0, 6).map((g) => ({
    name: g.label?.split(' (')[0] || 'Unknown',
    hours: +(g.totalMinutes / 60).toFixed(1),
  })) || [];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Dashboard" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Welcome */}
          <div className="fade-in">
            <h2 className="text-2xl font-bold text-white">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
              <span className="text-primary-400">{user?.name}</span> 👋
            </h2>
            <p className="text-slate-400 mt-1">Here's your time tracking overview</p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-in">
            <StatCard label="Today" value={formatMinutes(report.summary?.todayMinutes)} icon="📅" color="blue" />
            <StatCard label="This Week" value={formatMinutes(report.summary?.weekMinutes)} icon="📆" color="purple" />
            <StatCard label="This Month" value={formatMinutes(report.summary?.monthMinutes)} icon="🗓️" color="green" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Timer */}
            <div className="fade-in">
              <Timer projects={projects} onTimerStop={fetchData} />
            </div>

            {/* Chart */}
            <div className="xl:col-span-2 glass-card p-6 fade-in">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
                Hours by Project (This Month)
              </h3>
              {loading ? (
                <div className="h-48 flex items-center justify-center text-slate-500">Loading...</div>
              ) : chartData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-slate-500">No data yet — start tracking!</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#fff' }}
                      formatter={(v) => [`${v}h`, 'Hours']}
                    />
                    <Bar dataKey="hours" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Recent Entries */}
          <div className="glass-card fade-in">
            <div className="p-5 border-b border-slate-700/50">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Recent Time Entries</h3>
            </div>
            {loading ? (
              <div className="p-8 text-center text-slate-500">Loading...</div>
            ) : recentEntries.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No time entries yet</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Project</th>
                      <th>Task</th>
                      <th>Duration</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEntries.map((e) => (
                      <tr key={e._id}>
                        <td className="text-slate-400">{new Date(e.date).toLocaleDateString()}</td>
                        <td className="font-medium text-white">{e.project?.name || '—'}</td>
                        <td className="text-slate-400">{e.task || e.description || '—'}</td>
                        <td>
                          {e.endTime ? (
                            <span className="text-emerald-400 font-mono">{formatMinutes(e.duration)}</span>
                          ) : (
                            <span className="badge-blue">Running</span>
                          )}
                        </td>
                        <td>
                          {e.endTime ? (
                            <span className="badge-green">Done</span>
                          ) : (
                            <span className="badge-blue">Active</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }) => {
  const colors = {
    blue: 'from-blue-500/10 to-blue-600/5 border-blue-500/20 text-blue-400',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/20 text-purple-400',
    green: 'from-emerald-500/10 to-emerald-600/5 border-emerald-500/20 text-emerald-400',
  };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-2xl p-5`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
};

export default Dashboard;
