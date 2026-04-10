import { useState, useEffect, useCallback } from 'react';
import { Minus, Plus, Trophy, Dumbbell, CheckCircle2, Circle, ArrowRightLeft } from 'lucide-react';
import { getWorkoutDays, saveWorkoutDays, getLogs, saveLogs, saveActive, clearActive, getPRs } from '../data/storage';
import ExerciseLibraryDrawer from './ExerciseLibraryDrawer';
import SwapConfirmModal from './SwapConfirmModal';

function weightStep(ex) {
  return ex?.compound ? 5 : 2.5;
}

export default function LogTab({ activeWorkout, setActiveWorkout }) {
  const [days] = useState(() => getWorkoutDays());
  const [phase, setPhase] = useState(activeWorkout ? 'logging' : 'pick');
  const [dayIdx, setDayIdx] = useState(() => {
    if (!activeWorkout?.dayId) return 0;
    const idx = days.findIndex(d => d.id === activeWorkout.dayId);
    return idx >= 0 ? idx : 0;
  });
  const [exIdx, setExIdx] = useState(activeWorkout?.exIdx || 0);
  const [logSets, setLogSets] = useState(activeWorkout?.logSets || {});
  // Snapshot of exercises for this session (supports mid-session swaps)
  const [sessionExercises, setSessionExercises] = useState(() => {
    if (activeWorkout?.exercises) return activeWorkout.exercises;
    if (activeWorkout?.dayId) {
      const d = days.find(d => d.id === activeWorkout.dayId);
      return d?.exercises || [];
    }
    return [];
  });
  const [weight, setWeight] = useState(0);
  const [reps, setReps] = useState(0);
  const [finishData, setFinishData] = useState(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [swapConfirm, setSwapConfirm] = useState(null);

  const day = days[dayIdx];
  const exercises = phase === 'logging' ? sessionExercises : (day?.exercises || []);
  const currentEx = exercises[exIdx];

  const currentSets = currentEx ? (logSets[currentEx.name] || []) : [];
  const targetSets = currentEx?.sets || 0;

  useEffect(() => {
    if (currentEx && currentSets.length === 0) {
      const prs = getPRs();
      const pr = prs[currentEx.name];
      setWeight(pr ? pr.weight : 0);
      const repStr = currentEx.reps;
      const match = repStr.match(/(\d+)/);
      setReps(match ? parseInt(match[1]) : 10);
    }
  }, [exIdx, currentEx?.name]);

  const persist = useCallback((newLogSets, newExIdx, newExercises) => {
    const exList = newExercises || sessionExercises;
    const data = { dayId: day.id, exIdx: newExIdx, logSets: newLogSets, exercises: exList };
    saveActive(data);
    setActiveWorkout(data);
  }, [day?.id, setActiveWorkout, sessionExercises]);

  const toggleSet = (setIndex) => {
    const sets = [...currentSets];
    if (setIndex === sets.length) {
      sets.push({ w: weight, r: reps, done: true });
    } else if (setIndex === sets.length - 1) {
      sets.pop();
    }
    const newLogSets = { ...logSets, [currentEx.name]: sets };
    setLogSets(newLogSets);
    persist(newLogSets, exIdx);
  };

  const nextExercise = () => {
    if (exIdx < exercises.length - 1) {
      const next = exIdx + 1;
      setExIdx(next);
      persist(logSets, next);
    } else {
      finishWorkout();
    }
  };

  const prevExercise = () => {
    if (exIdx > 0) {
      const prev = exIdx - 1;
      setExIdx(prev);
      persist(logSets, prev);
    }
  };

  const startWorkout = (idx) => {
    const d = days[idx];
    const exSnapshot = d.exercises.map(e => ({ ...e }));
    setDayIdx(idx);
    setExIdx(0);
    setLogSets({});
    setSessionExercises(exSnapshot);
    setPhase('logging');
    const data = { dayId: d.id, exIdx: 0, logSets: {}, exercises: exSnapshot };
    saveActive(data);
    setActiveWorkout(data);
  };

  const finishWorkout = () => {
    const oldPRs = getPRs();
    const newPRs = [];

    for (const [exName, sets] of Object.entries(logSets)) {
      for (const s of sets) {
        const w = Number(s.w) || 0;
        if (!oldPRs[exName] || w > oldPRs[exName].weight) {
          newPRs.push({ name: exName, weight: w, reps: s.r });
        }
      }
    }

    const log = {
      id: Date.now().toString(36),
      date: new Date().toISOString().slice(0, 10),
      dayId: day.id,
      sets: logSets,
    };
    const logs = getLogs();
    logs.push(log);
    saveLogs(logs);
    clearActive();
    setActiveWorkout(null);
    setFinishData({ newPRs, dayName: day.name });
    setPhase('done');
  };

  // --- Swap logic ---
  const openSwap = () => setLibraryOpen(true);

  const handleLibrarySelect = (newEx) => {
    setLibraryOpen(false);
    setSwapConfirm({ oldName: currentEx.name, newEx, exIdx });
  };

  const handleSwapConfirm = (savePermanently) => {
    const newExercises = [...sessionExercises];
    newExercises[swapConfirm.exIdx] = {
      ...newExercises[swapConfirm.exIdx],
      name: swapConfirm.newEx.name,
    };
    setSessionExercises(newExercises);
    persist(logSets, exIdx, newExercises);

    if (savePermanently) {
      const allDays = getWorkoutDays();
      const updated = allDays.map((d) => {
        if (d.id !== day.id) return d;
        const updatedEx = [...d.exercises];
        updatedEx[swapConfirm.exIdx] = {
          ...updatedEx[swapConfirm.exIdx],
          name: swapConfirm.newEx.name,
        };
        return { ...d, exercises: updatedEx };
      });
      saveWorkoutDays(updated);
    }

    setSwapConfirm(null);
  };

  if (phase === 'pick') {
    return (
      <div className="tab-content">
        <h2 className="section-title">Start a Workout</h2>
        <div className="day-list">
          {days.map((d, i) => (
            <button key={d.id} className="day-card" onClick={() => startWorkout(i)}>
              <Dumbbell size={20} />
              <div>
                <strong>{d.label}</strong>
                <span className="day-card-sub">{d.subtitle}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="tab-content finish-screen">
        <div className="finish-icon">
          <CheckCircle2 size={64} />
        </div>
        <h2>{finishData.dayName} Complete!</h2>
        {finishData.newPRs.length > 0 ? (
          <>
            <h3 className="pr-title">New PRs!</h3>
            <div className="pr-list">
              {finishData.newPRs.map((pr, i) => (
                <div key={i} className="pr-item">
                  <Trophy size={16} />
                  <span>{pr.name}: {pr.weight} lb x {pr.reps}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="no-prs">No new PRs this session. Keep pushing!</p>
        )}
        <button className="btn-primary" onClick={() => { setPhase('pick'); setLogSets({}); }}>
          Done
        </button>
      </div>
    );
  }

  const prs = getPRs();
  const currentPR = prs[currentEx?.name];
  const isPR = currentSets.some(s => currentPR && Number(s.w) > currentPR.weight);

  return (
    <div className="tab-content log-view">
      <div className="log-progress">
        <span className="log-day-name">{day.label}</span>
        <span className="log-counter">{exIdx + 1} / {exercises.length}</span>
      </div>

      <div className="exercise-dots">
        {exercises.map((_, i) => (
          <div key={i} className={`dot ${i < exIdx ? 'done' : i === exIdx ? 'current' : ''}`} />
        ))}
      </div>

      <div className="current-exercise">
        <div className="current-exercise-header">
          <h2>{currentEx.name}</h2>
          <button className="swap-btn-log" onClick={openSwap} title="Swap exercise">
            <ArrowRightLeft size={16} />
          </button>
        </div>
        <p className="ex-meta">{currentEx.sets} sets x {currentEx.reps} — Rest {currentEx.rest}</p>
        {isPR && (
          <div className="pr-badge-inline">
            <Trophy size={14} /> PR!
          </div>
        )}
      </div>

      <div className="stepper-row">
        <div className="stepper">
          <label>Weight (lb)</label>
          <div className="stepper-controls">
            <button onClick={() => setWeight(w => Math.max(0, w - weightStep(currentEx)))}>
              <Minus size={18} />
            </button>
            <span className="stepper-value">{weight}</span>
            <button onClick={() => setWeight(w => w + weightStep(currentEx))}>
              <Plus size={18} />
            </button>
          </div>
        </div>
        <div className="stepper">
          <label>Reps</label>
          <div className="stepper-controls">
            <button onClick={() => setReps(r => Math.max(1, r - 1))}>
              <Minus size={18} />
            </button>
            <span className="stepper-value">{reps}</span>
            <button onClick={() => setReps(r => r + 1)}>
              <Plus size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="set-circles">
        {Array.from({ length: targetSets }).map((_, i) => (
          <button
            key={i}
            className={`set-circle ${i < currentSets.length ? 'completed' : ''}`}
            onClick={() => toggleSet(i)}
            disabled={i > currentSets.length}
          >
            {i < currentSets.length ? (
              <>
                <CheckCircle2 size={28} />
                <span className="set-detail">{currentSets[i].w}x{currentSets[i].r}</span>
              </>
            ) : (
              <>
                <Circle size={28} />
                <span className="set-label">Set {i + 1}</span>
              </>
            )}
          </button>
        ))}
      </div>

      <div className="log-nav">
        <button className="btn-secondary" onClick={prevExercise} disabled={exIdx === 0}>
          Prev
        </button>
        <button className="btn-primary" onClick={nextExercise}>
          {exIdx === exercises.length - 1 ? 'Finish' : 'Next'}
        </button>
      </div>

      <ExerciseLibraryDrawer
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onSelect={handleLibrarySelect}
      />

      {swapConfirm && (
        <SwapConfirmModal
          oldName={swapConfirm.oldName}
          newName={swapConfirm.newEx.name}
          onConfirm={handleSwapConfirm}
          onCancel={() => setSwapConfirm(null)}
        />
      )}
    </div>
  );
}
