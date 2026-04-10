import { ArrowRightLeft } from 'lucide-react';

export default function SwapConfirmModal({ oldName, newName, onConfirm, onCancel }) {
  return (
    <div className="resume-overlay" onClick={onCancel}>
      <div className="resume-card swap-modal" onClick={(e) => e.stopPropagation()}>
        <ArrowRightLeft size={28} />
        <h3>Swap Exercise</h3>
        <p className="swap-detail">
          <span className="swap-old">{oldName}</span>
          <span className="swap-arrow">→</span>
          <span className="swap-new">{newName}</span>
        </p>
        <div className="swap-actions">
          <button className="btn-secondary" onClick={() => onConfirm(false)}>
            This Session Only
          </button>
          <button className="btn-primary" onClick={() => onConfirm(true)}>
            Save Permanently
          </button>
        </div>
      </div>
    </div>
  );
}
