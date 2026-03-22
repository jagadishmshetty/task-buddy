import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend 
} from 'recharts';
import { Task } from '../types';
import { format, isAfter, addHours, isBefore } from 'date-fns';
import { PriorityBadge } from './PriorityBadge';
import { 
  Trophy, 
  Target, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  Layers,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { cn } from '../lib/utils';

interface DashboardOverviewProps {
  tasks: Task[];
}

export function DashboardOverview({ tasks }: DashboardOverviewProps) {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const highPriority = tasks.filter(t => t.priority === 'high' && !t.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Priority data for Pie Chart
    const priorityData = [
      { name: 'High', value: tasks.filter(t => t.priority === 'high').length, color: '#ef4444' },
      { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: '#f59e0b' },
      { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: '#10b981' },
    ].filter(d => d.value > 0);

    // Status data for Bar Chart
    const statusData = [
      { name: 'Active', value: active, fill: '#18181b' },
      { name: 'Completed', value: completed, fill: '#10b981' },
    ];

    // Upcoming tasks (next 48 hours)
    const now = new Date();
    const next48Hours = addHours(now, 48);
    const upcoming = tasks
      .filter(t => t.dueDate && typeof t.dueDate.toDate === 'function' && !t.completed && isAfter(t.dueDate.toDate(), now) && isBefore(t.dueDate.toDate(), next48Hours))
      .sort((a, b) => a.dueDate!.toMillis() - b.dueDate!.toMillis());

    return { 
      total, completed, active, highPriority, 
      completionRate, priorityData, statusData, upcoming 
    };
  }, [tasks]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Quick Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Tasks', value: stats.total, icon: Layers, color: 'text-zinc-900', bg: 'bg-zinc-100' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Active', value: stats.active, icon: Activity, color: 'text-amber-500', bg: 'bg-amber-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-5 rounded-[1.5rem] border border-zinc-100 shadow-sm flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", item.bg)}>
              <item.icon className={cn("w-6 h-6", item.color)} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">{item.label}</p>
              <p className="text-2xl font-bold tracking-tight text-zinc-900">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Top Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-zinc-900 text-white p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl shadow-zinc-900/20 relative overflow-hidden group min-h-[140px] sm:min-h-[160px] flex flex-col justify-center">
          <TrendingUp className="absolute -right-4 -bottom-4 w-24 h-24 sm:w-32 sm:h-32 text-white/5 group-hover:scale-110 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-zinc-400">Completion Rate</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-bold tracking-tighter">{stats.completionRate}%</span>
              <span className="text-zinc-400 text-xs sm:text-sm font-medium">Efficiency</span>
            </div>
            <div className="mt-4 w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-full transition-all duration-1000" 
                style={{ width: `${stats.completionRate}%` }} 
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-zinc-100 shadow-sm flex flex-col justify-between min-h-[140px] sm:min-h-[160px]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-900" />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-zinc-400">Active Focus</span>
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-zinc-900 bg-zinc-100 px-2 py-1 rounded-lg">{stats.active} Tasks</span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-zinc-500">High Priority</span>
              <span className="font-bold text-red-500">{stats.highPriority}</span>
            </div>
            <div className="h-1 w-full bg-zinc-50 rounded-full overflow-hidden">
              <div 
                className="bg-red-500 h-full" 
                style={{ width: `${(stats.highPriority / stats.active) * 100 || 0}%` }} 
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-zinc-100 shadow-sm flex flex-col justify-between min-h-[140px] sm:min-h-[160px]">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-900" />
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-zinc-400">Upcoming Deadlines</span>
          </div>
          {stats.upcoming.length > 0 ? (
            <div className="space-y-3">
              {stats.upcoming.slice(0, 2).map(task => (
                <div key={task.id} className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium text-zinc-900 truncate flex-1">{task.title}</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-zinc-400 whitespace-nowrap">
                    {task.dueDate && typeof task.dueDate.toDate === 'function' 
                      ? format(task.dueDate.toDate(), 'h:mm a')
                      : 'Soon'}
                  </span>
                </div>
              ))}
              {stats.upcoming.length > 2 && (
                <p className="text-[9px] sm:text-[10px] font-bold text-zinc-300 uppercase tracking-widest">
                  + {stats.upcoming.length - 2} more soon
                </p>
              )}
            </div>
          ) : (
            <p className="text-[11px] sm:text-xs text-zinc-400 italic">No urgent deadlines</p>
          )}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-zinc-100 shadow-sm min-w-0">
          <h3 className="text-[10px] sm:text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6 sm:mb-8 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-zinc-900 rounded-full" />
            Priority Distribution
          </h3>
          <div className="h-[200px] sm:h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {stats.priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => <span className="text-[9px] sm:text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-zinc-100 shadow-sm min-w-0">
          <h3 className="text-[10px] sm:text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6 sm:mb-8 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-emerald-500 rounded-full" />
            Task Status Overview
          </h3>
          <div className="h-[200px] sm:h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.statusData}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 'bold', fill: '#a1a1aa' }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f4f4f5' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                />
                <Bar 
                  dataKey="value" 
                  radius={[8, 8, 8, 8]} 
                  barSize={32}
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
