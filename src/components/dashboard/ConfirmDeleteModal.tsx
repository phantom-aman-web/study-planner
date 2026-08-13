import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ConfirmDeleteModal: React.FC = () => {
  const { deletingTaskTarget, setDeletingTaskTarget, deleteTask } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  if (!deletingTaskTarget) return null;

  const handleDeleteConfirm = async () => {
    setSubmitting(true);
    try {
      await deleteTask(deletingTaskTarget.id);
      setDeletingTaskTarget(null);
    } catch (err: any) {
      showToast('Failed to delete task', err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-extrabold text-charcoal-900">
          Delete "{deletingTaskTarget.title}"?
        </h3>
        
        <p className="text-xs text-gray-600 mt-2">
          Are you sure you want to permanently delete this task? It will be removed from your timeline.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={submitting}
            onClick={() => setDeletingTaskTarget(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={submitting}
            onClick={handleDeleteConfirm}
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                Deleting...
              </>
            ) : (
              'Delete Task'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

