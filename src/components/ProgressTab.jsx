import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Trophy, Activity } from 'lucide-react';
import { getPRs, getExerciseHistory, getAllExerciseNames, getWorkoutDays } from '../data/storage';

function getAllPlanExercises() {
  const names = new Set();
  for (const day of getWorkoutDays()) {
    for (const ex of day.exercises) {
      names.add(ex.name);
    }
  }
  return [...names].sort();
}

export default function ProgressTab() {
  const allNames = useMemo(() => {
    const logged = getAllExerciseNames();
    const planned = getAllPlanExercises();
    const combined = new Set([...logged, ...planned]);
    return [...combined].sort();
  }, []);

  const [selected, setSelected] = useState(allNames[0] || '');
  const prs = getPRs();
  const pr = prs[selected];
  const history = useMemo(() => getExerciseHistory(selected), [selected]);

  const chartData = history.map((s) => ({
    date: s.date.slice(5),
    weight: s.topWeight,
  }));

  return (
    <div className="tab-content">
      <h2 className="section-title">Progress</h2>

      <select
        className="exercise-picker"
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
      >
        {allNames.map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>

      <div className="stats-row">
        <div className="stat-card">
          <Trophy size={20} />
          <div>
            <span className="stat-value">{pr ? `${pr.weight} lb` : '—'}</span>
            <span className="stat-label">PR Weight</span>
          </div>
        </div>
        <div className="stat-card">
          <Activity size={20} />
          <div>
            <span className="stat-value">{history.length}</span>
            <span className="stat-label">Sessions</span>
          </div>
        </div>
      </div>

      {chartData.length > 1 ? (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1c20" />
              <XAxis dataKey="date" stroke="#666" fontSize={11} />
              <YAxis stroke="#666" fontSize={11} />
              <Tooltip
                contentStyle={{ background: '#12141a', border: '1px solid #2a2d35', borderRadius: 8 }}
                labelStyle={{ color: '#999' }}
                itemStyle={{ color: '#C8FF00' }}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#C8FF00"
                strokeWidth={2}
                dot={{ fill: '#C8FF00', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-chart">
          <p>{chartData.length === 1 ? 'Log one more session to see your chart' : 'No data yet — start logging!'}</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="recent-sessions">
          <h3>Last {Math.min(5, history.length)} Sessions</h3>
          {history.slice(-5).reverse().map((s, i) => (
            <div key={i} className="session-row">
              <span className="session-date">{s.date}</span>
              <span className="session-detail">{s.topWeight} lb x {s.topReps} — {s.totalSets} sets</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
