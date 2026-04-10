import { useState, useEffect } from 'react';
import { ClipboardList, Dumbbell, TrendingUp } from 'lucide-react';
import PlanTab from './components/PlanTab';
import LogTab from './components/LogTab';
import ProgressTab from './components/ProgressTab';
import { getActive, getWorkoutDays } from './data/storage';

const TABS = [
  { id: 'plan', label: 'Plan', icon: ClipboardList },
  { id: 'log', label: 'Log', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

export default function App() {
  const [tab, setTab] = useState('plan');
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [showResume, setShowResume] = useState(false);

  useEffect(() => {
    const saved = getActive();
    if (saved) {
      setActiveWorkout(saved);
      setShowResume(true);
    }
  }, []);

  const handleResume = () => {
    setShowResume(false);
    setTab('log');
  };

  const handleDecline = () => {
    setShowResume(false);
    setActiveWorkout(null);
  };

  const dayName = activeWorkout
    ? getWorkoutDays().find((d) => d.id === activeWorkout.dayId)?.name || 'Unknown'
    : '';

  return (
    <div className="app-shell">
      {showResume && (
        <div className="resume-overlay">
          <div className="resume-card">
            <Dumbbell size={32} />
            <h3>Resume your {dayName} workout?</h3>
            <p>You have an in-progress session.</p>
            <div className="resume-actions">
              <button className="btn-secondary" onClick={handleDecline}>
                Discard
              </button>
              <button className="btn-primary" onClick={handleResume}>
                Resume
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="main-content">
        {tab === 'plan' && <PlanTab />}
        {tab === 'log' && <LogTab activeWorkout={activeWorkout} setActiveWorkout={setActiveWorkout} />}
        {tab === 'progress' && <ProgressTab />}
      </main>

      <nav className="bottom-nav">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-btn ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
