import { useState } from 'react';
import { ChevronRight, Settings, ArrowRightLeft } from 'lucide-react';
import { getWorkoutDays, saveWorkoutDays } from '../data/storage';
import DayEditor from './DayEditor';
import ExerciseLibraryDrawer from './ExerciseLibraryDrawer';
import SwapConfirmModal from './SwapConfirmModal';

export default function PlanTab() {
  const [days, setDays] = useState(() => getWorkoutDays());
  const [week, setWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [swapTarget, setSwapTarget] = useState(null); // { exIdx }
  const [swapConfirm, setSwapConfirm] = useState(null); // { oldName, newEx, exIdx }

  const day = days[selectedDay];

  const getExercises = () => {
    if (!day) return [];
    return day.exercises.map((ex) => {
      const sets = week === 2 && ex.compound ? ex.sets + 1 : ex.sets;
      const boosted = week === 2 && ex.compound;
      return { ...ex, sets, boosted };
    });
  };

  const handleEditorSave = (updatedDays) => {
    saveWorkoutDays(updatedDays);
    setDays(updatedDays);
    setEditorOpen(false);
    if (selectedDay >= updatedDays.length) {
      setSelectedDay(Math.max(0, updatedDays.length - 1));
    }
  };

  const openSwap = (exIdx) => {
    setSwapTarget({ exIdx });
    setLibraryOpen(true);
  };

  const handleLibrarySelect = (newEx) => {
    setLibraryOpen(false);
    const oldName = day.exercises[swapTarget.exIdx].name;
    setSwapConfirm({ oldName, newEx, exIdx: swapTarget.exIdx });
  };

  const handleSwapConfirm = () => {
    // In Plan view, always save permanently
    const updated = days.map((d, di) => {
      if (di !== selectedDay) return d;
      const newExercises = [...d.exercises];
      newExercises[swapConfirm.exIdx] = {
        ...newExercises[swapConfirm.exIdx],
        name: swapConfirm.newEx.name,
      };
      return { ...d, exercises: newExercises };
    });
    saveWorkoutDays(updated);
    setDays(updated);
    setSwapConfirm(null);
    setSwapTarget(null);
  };

  if (!day) {
    return (
      <div className="tab-content">
        <p>No workout days configured.</p>
        <button className="btn-primary" onClick={() => setEditorOpen(true)}>Set Up Workouts</button>
        {editorOpen && <DayEditor days={days} onSave={handleEditorSave} onClose={() => setEditorOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="tab-content">
      <div className="plan-top-row">
        <div className="week-toggle">
          <button className={week === 1 ? 'active' : ''} onClick={() => setWeek(1)}>
            Week 1
          </button>
          <button className={week === 2 ? 'active' : ''} onClick={() => setWeek(2)}>
            Week 2
          </button>
        </div>
        <button className="icon-btn gear-btn" onClick={() => setEditorOpen(true)}>
          <Settings size={20} />
        </button>
      </div>

      <div className="day-selector">
        {days.map((d, i) => (
          <button
            key={d.id}
            className={`day-chip ${i === selectedDay ? 'active' : ''}`}
            onClick={() => setSelectedDay(i)}
          >
            {d.name.length > 8 ? d.name.slice(0, 6) + '…' : d.name}
          </button>
        ))}
      </div>

      <div className="plan-header">
        <h2>{day.label}</h2>
        <p className="subtitle">{day.subtitle}</p>
      </div>

      <div className="exercise-table">
        <div className="table-header">
          <span className="col-name">Exercise</span>
          <span className="col-sets">Sets</span>
          <span className="col-reps">Reps</span>
          <span className="col-rest">Rest</span>
        </div>
        {getExercises().map((ex, i) => (
          <div key={i} className="table-row">
            <span className="col-name">
              <button className="swap-btn" onClick={() => openSwap(i)} title="Swap exercise">
                <ArrowRightLeft size={12} />
              </button>
              {ex.name}
              {ex.compound && <ChevronRight size={12} className="compound-icon" />}
            </span>
            <span className="col-sets">
              {ex.sets}
              {ex.boosted && <span className="boost-badge">↑</span>}
            </span>
            <span className="col-reps">{ex.reps}</span>
            <span className="col-rest">{ex.rest}</span>
          </div>
        ))}
      </div>

      {editorOpen && <DayEditor days={days} onSave={handleEditorSave} onClose={() => setEditorOpen(false)} />}

      <ExerciseLibraryDrawer
        open={libraryOpen}
        onClose={() => { setLibraryOpen(false); setSwapTarget(null); }}
        onSelect={handleLibrarySelect}
      />

      {swapConfirm && (
        <SwapConfirmModal
          oldName={swapConfirm.oldName}
          newName={swapConfirm.newEx.name}
          onConfirm={() => handleSwapConfirm()}
          onCancel={() => { setSwapConfirm(null); setSwapTarget(null); }}
        />
      )}
    </div>
  );
}
