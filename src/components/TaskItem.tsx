import { useState } from 'react';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Task, OperationType } from '../types';
import { handleFirestoreError } from '../utils';
import { PriorityBadge } from './PriorityBadge';
import { ConfirmationModal } from './ConfirmationModal';
import { format, isPast } from 'date-fns';
import { Trash2, CheckCircle2, Circle, Clock, AlertCircle, Pencil } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface TaskItemProps {
  task: Task;
  onEdit: () => void;
  key?: string;
}

export function TaskItem({ task, onEdit }: TaskItemProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const toggleComplete = async () => {
    try {
      const newStatus = !task.completed;
      await updateDoc(doc(db, 'tasks', task.id), {
        completed: newStatus,
      });
      toast.success(newStatus ? 'Task completed!' : 'Task reactivated');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${task.id}`);
    }
  };

  const deleteTask = async () => {
    try {
      await deleteDoc(doc(db, 'tasks', task.id));
      toast.success('Task deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tasks/${task.id}`);
    }
  };

  const isOverdue = task.dueDate && typeof task.dueDate.toDate === 'function' && isPast(task.dueDate.toDate()) && !task.completed;

  const priorityStyles = {
    low: "border-l-emerald-500/50",
    medium: "border-l-amber-500/50",
    high: "border-l-red-500/50",
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={cn(
          "group bg-white p-4 sm:p-5 rounded-2xl border border-zinc-100 border-l-4 shadow-sm hover:shadow-md transition-all flex items-start gap-3 sm:gap-4",
          priorityStyles[task.priority],
          isOverdue && "border-l-red-500 border-red-200 bg-red-50/30 ring-1 ring-red-500/10",
          task.completed && "opacity-60 grayscale-[0.5] border-l-zinc-300 border-zinc-100 bg-white ring-0"
        )}
      >
        <button
          onClick={toggleComplete}
          className={cn(
            "mt-1 transition-colors flex-shrink-0",
            task.completed ? "text-emerald-500" : "text-zinc-300 hover:text-zinc-400"
          )}
        >
          {task.completed ? (
            <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <Circle className="w-5 h-5 sm:w-6 sm:h-6" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isOverdue && (
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
            )}
            <h3 className={cn(
              "text-sm sm:text-base font-semibold text-zinc-900 truncate flex-1",
              task.completed && "line-through text-zinc-400"
            )}>
              {task.title}
            </h3>
            <PriorityBadge priority={task.priority} className="flex-shrink-0" />
          </div>

          {task.description && (
            <p className={cn(
              "text-xs sm:text-sm text-zinc-500 mb-3 line-clamp-2",
              task.completed && "line-through opacity-50"
            )}>
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest">
            {task.dueDate && typeof task.dueDate.toDate === 'function' && (
              <div className={cn(
                "flex items-center gap-1.5",
                isOverdue ? "text-red-500" : "text-zinc-400"
              )}>
                {isOverdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                {format(task.dueDate.toDate(), 'MMM d, h:mm a')}
                {isOverdue && <span className="ml-1">Overdue</span>}
              </div>
            )}
            <div className="text-zinc-300">
              Created {task.createdAt && typeof task.createdAt.toDate === 'function' 
                ? format(task.createdAt.toDate(), 'MMM d') 
                : 'Just now'}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <button
            onClick={onEdit}
            className="opacity-100 sm:opacity-0 group-hover:opacity-100 p-2 text-zinc-300 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-all flex-shrink-0"
            title="Edit Task"
          >
            <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="opacity-100 sm:opacity-0 group-hover:opacity-100 p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all flex-shrink-0"
            title="Delete Task"
          >
            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </motion.div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={deleteTask}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete Task"
        variant="danger"
      />
    </>
  );
}
