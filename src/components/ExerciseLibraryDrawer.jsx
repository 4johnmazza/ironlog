import { useState, useEffect } from 'react';
import { X, Search, Loader, WifiOff } from 'lucide-react';
import { MUSCLE_GROUPS, fetchExercisesByMuscle } from '../services/exerciseDB';

export default function ExerciseLibraryDrawer({ open, onClose, onSelect, filterMuscle }) {
  const [muscle, setMuscle] = useState(filterMuscle || MUSCLE_GROUPS[0]);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    fetchExercisesByMuscle(muscle).then((result) => {
      setExercises(result.exercises);
      if (result.error) setError(result.message);
      setLoading(false);
    });
  }, [muscle, open]);

  useEffect(() => {
    if (filterMuscle) setMuscle(filterMuscle);
  }, [filterMuscle]);

  if (!open) return null;

  const filtered = search
    ? exercises.filter((ex) => ex.name.toLowerCase().includes(search.toLowerCase()))
    : exercises;

  const handleSelect = (ex) => {
    onSelect({
      name: ex.name,
      gifUrl: ex.gifUrl,
      equipment: ex.equipment,
      target: ex.target,
    });
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="library-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>Exercise Library</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="muscle-chips">
          {MUSCLE_GROUPS.map((mg) => (
            <button
              key={mg}
              className={`day-chip ${mg === muscle ? 'active' : ''}`}
              onClick={() => { setMuscle(mg); setSearch(''); }}
            >
              {mg}
            </button>
          ))}
        </div>

        <div className="drawer-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="exercise-list">
          {loading && (
            <div className="drawer-status">
              <Loader size={24} className="spin" />
              <p>Loading exercises...</p>
            </div>
          )}

          {!loading && error && (
            <div className="drawer-status">
              <WifiOff size={24} />
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="drawer-status">
              <p>No exercises found</p>
            </div>
          )}

          {!loading && filtered.map((ex) => (
            <button
              key={ex.id}
              className="exercise-card"
              onClick={() => handleSelect(ex)}
            >
              {ex.gifUrl && (
                <img src={ex.gifUrl} alt={ex.name} className="exercise-gif" loading="lazy" />
              )}
              <div className="exercise-card-info">
                <span className="exercise-card-name">{ex.name}</span>
                <span className="exercise-card-meta">{ex.equipment}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
