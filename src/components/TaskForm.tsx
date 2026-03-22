import React, { useState, useEffect } from 'react';
import { addDoc, collection, serverTimestamp, Timestamp, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Priority, OperationType, Task } from '../types';
import { handleFirestoreError } from '../utils';
import { Plus, Calendar, AlertCircle, ArrowDown, ArrowUp, Minus, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface TaskFormProps {
  editingTask: Task | null;
  onCancelEdit: () => void;
}

export function TaskForm({ editingTask, onCancelEdit }: TaskFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setPriority(editingTask.priority);
      if (editingTask.dueDate && typeof editingTask.dueDate.toDate === 'function') {
        const date = editingTask.dueDate.toDate();
        // Format to YYYY-MM-DDTHH:mm
        const formattedDate = date.toISOString().slice(0, 16);
        setDueDate(formattedDate);
      } else {
        setDueDate('');
      }
      setIsOpen(true);
    }
  }, [editingTask]);

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setIsOpen(false);
    if (editingTask) {
      onCancelEdit();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !title.trim()) return;

    setLoading(true);
    try {
      const taskData = {
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate ? Timestamp.fromDate(new Date(dueDate)) : null,
      };

      if (editingTask) {
        await updateDoc(doc(db, 'tasks', editingTask.id), taskData);
        toast.success('Task updated successfully');
      } else {
        await addDoc(collection(db, 'tasks'), {
          ...taskData,
          completed: false,
          userId: auth.currentUser.uid,
          createdAt: serverTimestamp(),
        });
        toast.success('Task created successfully');
      }
      
      handleClose();
    } catch (error) {
      handleFirestoreError(error, editingTask ? OperationType.UPDATE : OperationType.CREATE, editingTask ? `tasks/${editingTask.id}` : 'tasks');
    } finally {
      setLoading(false);
    }
  };

  const priorityConfigs = {
    low: { icon: ArrowDown, color: 'text-emerald-500', bg: 'bg-emerald-50', activeBg: 'bg-emerald-500' },
    medium: { icon: Minus, color: 'text-amber-500', bg: 'bg-amber-50', activeBg: 'bg-amber-500' },
    high: { icon: ArrowUp, color: 'text-red-500', bg: 'bg-red-50', activeBg: 'bg-red-500' },
  };

  return (
    <div className="mb-8">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-full py-4 px-6 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 transition-all flex items-center justify-center gap-2 text-zinc-500 font-medium group"
        >
          <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
          Add New Task
        </button>
      ) : (
        <motion.form
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-[2rem] shadow-xl shadow-zinc-200/50 border border-zinc-100 space-y-6"
        >
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Task Title</label>
            <input
              autoFocus
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-5 py-3 rounded-2xl border border-zinc-100 bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all placeholder:text-zinc-300"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add some details..."
              className="w-full px-5 py-3 rounded-2xl border border-zinc-100 bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all min-h-[100px] placeholder:text-zinc-300"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Priority Level</label>
              <div className="flex bg-zinc-100 p-1 rounded-2xl relative">
                {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                  const Icon = priorityConfigs[p].icon;
                  const isActive = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={cn(
                        "flex-1 relative z-10 py-2.5 rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all duration-300",
                        isActive ? "text-white" : "text-zinc-400 hover:text-zinc-600"
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="priority-bg"
                          className={cn("absolute inset-0 rounded-xl shadow-lg", priorityConfigs[p].activeBg)}
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <Icon className={cn("w-3.5 h-3.5 relative z-10", isActive ? "text-white" : priorityConfigs[p].color)} />
                      <span className="relative z-10">{p}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Due Date & Time</label>
              <div className="relative group">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                <input
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full pl-11 pr-5 py-3 rounded-2xl border border-zinc-100 bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] bg-zinc-900 text-white py-4 rounded-2xl font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all disabled:opacity-50 shadow-lg shadow-zinc-900/20 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {loading ? (
                editingTask ? 'Saving...' : 'Creating...'
              ) : (
                <>
                  {editingTask ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-4 rounded-2xl border border-zinc-200 font-bold uppercase tracking-widest text-zinc-500 hover:bg-zinc-50 transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      )}
    </div>
  );
}
