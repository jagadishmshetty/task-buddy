import { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { 
  onSnapshot, 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocFromServer, 
  doc 
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { db, auth } from './firebase';
import { Task, OperationType } from './types';
import { handleFirestoreError } from './utils';
import { TaskItem } from './components/TaskItem';
import { TaskForm } from './components/TaskForm';
import { DashboardOverview } from './components/DashboardOverview';
import { ProfileView } from './components/ProfileView';
import { 
  LayoutDashboard, 
  LogOut, 
  LogIn, 
  CheckCircle2, 
  Circle, 
  Filter,
  ArrowUpDown,
  Search,
  CheckSquare,
  AlertCircle,
  ListTodo,
  PieChart as PieChartIcon,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { cn } from './lib/utils';

const provider = new GoogleAuthProvider();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'profile'>('overview');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'dueDate' | 'createdAt'>('priority');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Test connection to Firestore
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const q = query(
      collection(db, 'tasks'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
      setTasks(tasksData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tasks');
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const filteredAndSortedTasks = useMemo(() => {
    let result = tasks.filter(task => {
      const matchesFilter = 
        filter === 'all' ? true :
        filter === 'active' ? !task.completed :
        task.completed;
      
      const matchesSearch = 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesFilter && matchesSearch;
    });

    const priorityMap = { high: 0, medium: 1, low: 2 };

    result.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityDiff = priorityMap[a.priority] - priorityMap[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        // Fallback to createdAt if priority is the same
        return (b.createdAt?.toMillis?.() || Date.now()) - (a.createdAt?.toMillis?.() || Date.now());
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate || typeof a.dueDate.toMillis !== 'function') return 1;
        if (!b.dueDate || typeof b.dueDate.toMillis !== 'function') return -1;
        return a.dueDate.toMillis() - b.dueDate.toMillis();
      }
      const aTime = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : Date.now();
      const bTime = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : Date.now();
      return bTime - aTime;
    });

    return result;
  }, [tasks, filter, sortBy, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-zinc-200 rounded-2xl" />
          <div className="h-4 w-32 bg-zinc-200 rounded-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-xl shadow-zinc-200/50 border border-zinc-100 text-center"
        >
          <div className="flex bg-zinc-100 p-1 rounded-2xl mb-8">
            <button 
              onClick={() => setAuthMode('signin')}
              className={cn(
                "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                authMode === 'signin' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400"
              )}
            >
              Sign In
            </button>
            <button 
              onClick={() => setAuthMode('signup')}
              className={cn(
                "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                authMode === 'signup' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400"
              )}
            >
              Sign Up
            </button>
          </div>

          <div className="w-20 h-20 bg-zinc-900 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-zinc-900/20">
            <CheckSquare className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 mb-3 tracking-tight">
            {authMode === 'signin' ? 'Welcome Back' : 'Get Started'}
          </h1>
          <p className="text-zinc-500 mb-10 leading-relaxed font-medium">
            {authMode === 'signin' 
              ? 'Sign in to access your tasks and stay productive.' 
              : 'Create an account to start organizing your daily workflow.'}
          </p>
          <button
            onClick={handleLogin}
            className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 shadow-lg shadow-zinc-900/10 active:scale-[0.98]"
          >
            <LogIn className="w-5 h-5" />
            {authMode === 'signin' ? 'Sign in with Google' : 'Sign up with Google'}
          </button>
          
          <p className="mt-8 text-xs text-zinc-400 font-medium">
            {authMode === 'signin' 
              ? "Don't have an account? " 
              : "Already have an account? "}
            <button 
              onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
              className="text-zinc-900 font-bold hover:underline"
            >
              {authMode === 'signin' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white pb-20 overflow-x-hidden">
      <Toaster position="top-right" richColors />
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-zinc-100 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-3 items-center gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-lg shadow-zinc-900/10 flex-shrink-0">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block truncate">
              <h1 className="text-lg font-bold tracking-tight truncate">Priority Tasks</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 truncate">
                {format(new Date(), 'EEEE, MMMM do')}
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Centered on Desktop, Full width on mobile */}
          <nav className="flex bg-zinc-100 p-1 rounded-2xl justify-self-center md:justify-self-center order-last md:order-none col-span-2 md:col-span-1 w-full md:w-auto overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('overview')}
              className={cn(
                "flex-1 md:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-[10px] sm:text-[11px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === 'overview' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              <PieChartIcon className="w-3.5 h-3.5" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={cn(
                "flex-1 md:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-[10px] sm:text-[11px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === 'tasks' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              <ListTodo className="w-3.5 h-3.5" />
              Tasks
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={cn(
                "flex-1 md:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-[10px] sm:text-[11px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === 'profile' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              <UserIcon className="w-3.5 h-3.5" />
              Profile
            </button>
          </nav>

          <div className="flex items-center justify-end gap-2 sm:gap-4">
            <div className="hidden lg:block text-right truncate">
              <p className="text-xs font-bold text-zinc-900 truncate">{user.displayName}</p>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest truncate">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl border border-zinc-200 text-zinc-500 hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition-all flex-shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <DashboardOverview tasks={tasks} />
            </motion.div>
          ) : activeTab === 'tasks' ? (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Search & Filters */}
              <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all shadow-sm"
                  />
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <div className="flex flex-1 sm:flex-none bg-white p-1 rounded-2xl border border-zinc-100 shadow-sm">
                    {(['all', 'active', 'completed'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={cn(
                          "flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[10px] sm:text-[11px] font-bold uppercase tracking-widest transition-all",
                          filter === f ? "bg-zinc-900 text-white shadow-md" : "text-zinc-400 hover:text-zinc-600"
                        )}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-2xl bg-white border border-zinc-100 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-900/5 shadow-sm cursor-pointer"
                  >
                    <option value="priority">By Priority</option>
                    <option value="dueDate">By Due Date</option>
                    <option value="createdAt">By Newest</option>
                  </select>
                </div>
              </div>

              {/* Task Form */}
              <TaskForm 
                editingTask={editingTask} 
                onCancelEdit={() => setEditingTask(null)} 
              />

              {/* Task List */}
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {filteredAndSortedTasks.length > 0 ? (
                    filteredAndSortedTasks.map((task) => (
                      <TaskItem 
                        key={task.id} 
                        task={task} 
                        onEdit={() => {
                          setEditingTask(task);
                          // Scroll to form
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-20 text-center"
                    >
                      <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Filter className="w-8 h-8 text-zinc-300" />
                      </div>
                      <h3 className="text-lg font-bold text-zinc-900 mb-1">No tasks found</h3>
                      <p className="text-zinc-400 text-sm">Try adjusting your filters or search query.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <ProfileView user={user} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
