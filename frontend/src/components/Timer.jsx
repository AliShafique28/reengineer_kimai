import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';

/**
 * Timer Component — Live Start/Stop timer
 * Reengineered from: Kimai's "buzzer" (startRecord/stopRecord AJAX calls)
 * Legacy: jQuery timer in kimai.php that polled the server
 * Modern: React setInterval with POST /api/time-entries/start and PATCH /:id/stop
 */
const Timer = ({ projects, onTimerStop }) => {
  const [running, setRunning] = useState(null); // current running entry from DB
  const [elapsed, setElapsed] = useState(0); // seconds elapsed
  const [selectedProject, setSelectedProject] = useState('');
  const [task, setTask] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);

  // Check for a running timer on mount
  useEffect(() => {
    const fetchRunning = async () => {
      try {
        const { data } = await api.get('/time-entries/running');
        if (data.running) {
          setRunning(data.running);
          const startMs = new Date(data.running.startTime).getTime();
          setElapsed(Math.floor((Date.now() - startMs) / 1000));
        }
      } catch (_) {}
    };
    fetchRunning();
  }, []);

  // Tick the elapsed time every second when running
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  // Format seconds → HH:MM:SS
  const formatTime = (secs) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleStart = async () => {
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/time-entries/start', {
        project: selectedProject,
        task,
        description,
      });
      setRunning(data.entry);
      setElapsed(0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start timer');
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    if (!running) return;
    setLoading(true);
    try {
      await api.patch(`/time-entries/${running._id}/stop`);
      setRunning(null);
      setElapsed(0);
      setTask('');
      setDescription('');
      if (onTimerStop) onTimerStop();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to stop timer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Live Timer</h3>
        {running && (
          <span className="badge-green">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse mr-1.5"></span>
            Recording
          </span>
        )}
      </div>

      {/* Timer display */}
      <div className={`text-5xl font-mono font-bold text-center my-4 tracking-tight transition-colors ${
        running ? 'text-primary-400' : 'text-slate-500'
      }`}>
        {formatTime(elapsed)}
      </div>

      {/* Input fields (disabled while timer is running) */}
      <div className="space-y-3 mb-4">
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          disabled={!!running}
          className="form-input disabled:opacity-50 disabled:cursor-not-allowed"
          id="timer-project-select"
        >
          <option value="">Select project...</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} {p.customer?.name ? `(${p.customer.name})` : ''}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Task (optional)"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={!!running}
          className="form-input disabled:opacity-50"
          id="timer-task-input"
        />

        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={!!running}
          className="form-input disabled:opacity-50"
          id="timer-description-input"
        />
      </div>

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {/* Start / Stop button */}
      {!running ? (
        <button
          onClick={handleStart}
          disabled={loading}
          className="btn-primary w-full justify-center"
          id="timer-start-btn"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
          </svg>
          {loading ? 'Starting...' : 'Start Timer'}
        </button>
      ) : (
        <button
          onClick={handleStop}
          disabled={loading}
          className="btn-danger w-full justify-center border-red-500/50 bg-red-600/20 hover:bg-red-600/30 text-red-300"
          id="timer-stop-btn"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
          </svg>
          {loading ? 'Stopping...' : 'Stop Timer'}
        </button>
      )}

      {/* Running entry info */}
      {running && (
        <div className="mt-3 p-3 bg-dark-700 rounded-xl text-xs text-slate-400">
          <span className="text-slate-500">Recording for: </span>
          <span className="text-slate-300">{running.project?.name || 'Unknown project'}</span>
        </div>
      )}
    </div>
  );
};

export default Timer;
