import { useState } from 'react';
import { X, ChevronUp, ChevronDown, Trash2, Plus, ArrowRightLeft } from 'lucide-react';
import ExerciseLibraryDrawer from './ExerciseLibraryDrawer';

function generateId() {
  return 'day-' + Date.now().toString(36);
}

export default function DayEditor({ days, onSave, onClose }) {
  const [editDays, setEditDays] = useState(() => days.map((d) => ({ ...d, exercises: [...d.exercises] })));
  const [addingDay, setAddingDay] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [expandedDay, setExpandedDay] = useState(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [addExTarget, setAddExTarget] = useState(null); // dayId to add exercise to

  const moveDay = (idx, dir) => {
    const next = [...editDays];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    // Update labels
    next.forEach((d, i) => {
      d.label = `Day ${i + 1} — ${d.name}`;
    });
    setEditDays(next);
  };

  const removeDay = (idx) => {
    const next = editDays.filter((_, i) => i !== idx);
    next.forEach((d, i) => {
      d.label = `Day ${i + 1} — ${d.name}`;
    });
    setEditDays(next);
  };

  const addDay = () => {
    if (!newName.trim()) return;
    const next = [...editDays, {
      id: generateId(),
      name: newName.trim(),
      label: `Day ${editDays.length + 1} — ${newName.trim()}`,
      subtitle: newSubtitle.trim() || 'Custom Day',
      exercises: [],
    }];
    setEditDays(next);
    setNewName('');
    setNewSubtitle('');
    setAddingDay(false);
  };

  const removeExercise = (dayIdx, exIdx) => {
    const next = [...editDays];
    next[dayIdx] = { ...next[dayIdx], exercises: next[dayIdx].exercises.filter((_, i) => i !== exIdx) };
    setEditDays(next);
  };

  const addExerciseFromLibrary = (ex) => {
    if (addExTarget == null) return;
    const dayIdx = editDays.findIndex((d) => d.id === addExTarget);
    if (dayIdx === -1) return;
    const next = [...editDays];
    next[dayIdx] = {
      ...next[dayIdx],
      exercises: [...next[dayIdx].exercises, {
        name: ex.name,
        sets: 3,
        reps: '10-12',
        rest: '90s',
      }],
    };
    setEditDays(next);
    setLibraryOpen(false);
    setAddExTarget(null);
  };

  const handleSave = () => {
    onSave(editDays);
  };

  return (
    <div className="editor-overlay">
      <div className="editor-container">
        <div className="editor-header">
          <h2>Edit Workouts</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="editor-list">
          {editDays.map((day, idx) => (
            <div key={day.id} className="editor-day-card">
              <div className="editor-day-main">
                <div className="editor-day-arrows">
                  <button className="icon-btn-sm" onClick={() => moveDay(idx, -1)} disabled={idx === 0}>
                    <ChevronUp size={16} />
                  </button>
                  <button className="icon-btn-sm" onClick={() => moveDay(idx, 1)} disabled={idx === editDays.length - 1}>
                    <ChevronDown size={16} />
                  </button>
                </div>
                <div
                  className="editor-day-info"
                  onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                >
                  <strong>{day.label}</strong>
                  <span className="editor-day-sub">{day.subtitle} — {day.exercises.length} exercises</span>
                </div>
                <button className="icon-btn-sm danger" onClick={() => removeDay(idx)}>
                  <Trash2 size={16} />
                </button>
              </div>

              {expandedDay === day.id && (
                <div className="editor-exercises">
                  {day.exercises.map((ex, ei) => (
                    <div key={ei} className="editor-ex-row">
                      <span className="editor-ex-name">{ex.name}</span>
                      <span className="editor-ex-meta">{ex.sets}x{ex.reps}</span>
                      <button className="icon-btn-sm danger" onClick={() => removeExercise(idx, ei)}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    className="editor-add-ex-btn"
                    onClick={() => { setAddExTarget(day.id); setLibraryOpen(true); }}
                  >
                    <Plus size={14} /> Add Exercise
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {addingDay ? (
          <div className="editor-add-form">
            <input
              type="text"
              placeholder="Day name (e.g. Push)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="editor-input"
            />
            <input
              type="text"
              placeholder="Subtitle (e.g. Chest / Shoulders)"
              value={newSubtitle}
              onChange={(e) => setNewSubtitle(e.target.value)}
              className="editor-input"
            />
            <div className="editor-add-form-actions">
              <button className="btn-secondary" onClick={() => setAddingDay(false)}>Cancel</button>
              <button className="btn-primary" onClick={addDay}>Add</button>
            </div>
          </div>
        ) : (
          <button className="editor-add-day-btn" onClick={() => setAddingDay(true)}>
            <Plus size={18} /> Add Workout Day
          </button>
        )}

        <div className="editor-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Save Changes</button>
        </div>
      </div>

      <ExerciseLibraryDrawer
        open={libraryOpen}
        onClose={() => { setLibraryOpen(false); setAddExTarget(null); }}
        onSelect={addExerciseFromLibrary}
      />
    </div>
  );
}
