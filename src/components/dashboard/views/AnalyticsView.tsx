import React, { useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { Card } from '../../ui/Card';
import { MetricCard } from '../MetricCard';
import { BarChart3, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import { getWeeklyStudySessions } from '../../../services/studySessionService';
import { EmptyState } from '../../ui/EmptyState';

export const AnalyticsView: React.FC = () => {
  const { tasks, courses, calculatedGpa, user, setActiveNavTab } = useApp();
  const [weeklySessions, setWeeklySessions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getWeeklyStudySessions()
      .then((data) => {
        setWeeklySessions(data.filter((s) => s.mode === 'work'));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalWeeklyMinutes = useMemo(() => {
    return weeklySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [weeklySessions]);

  const weeklyHours = Math.floor(totalWeeklyMinutes / 60);
  const weeklyMins = totalWeeklyMinutes % 60;
  const timeLabel = weeklyHours > 0 ? `${weeklyHours}h ${weeklyMins}m` : `${weeklyMins}m`;

  const completedTasksCount = tasks.filter(t => t.status === 'completed' || t.status === 'Done').length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  // Chart data calculation
  const chartData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = Array(7).fill(0);
    const today = new Date();
    
    // Normalize to last 7 days including today
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() - i);
      const dayIndex = targetDate.getDay();
      
      const daySessions = weeklySessions.filter(s => {
        const d = new Date(s.startedAt);
        return d.getDate() === targetDate.getDate() && d.getMonth() === targetDate.getMonth();
      });
      
      data[6 - i] = {
        label: days[dayIndex],
        value: daySessions.reduce((acc, s) => acc + s.durationMinutes, 0)
      };
    }
    return data;
  }, [weeklySessions]);

  const maxChartValue = Math.max(...chartData.map(d => d.value), 60); // min 60 mins scale

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-charcoal-900 tracking-tight">Study Analytics</h2>
        <p className="text-sm text-gray-500 mt-1">Track your consistency and performance over time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Weekly Study Time"
          value={timeLabel}
          percentage={100}
          subtitle="Focused minutes this week"
          change={weeklySessions.length > 0 ? `${weeklySessions.length} sessions` : 'None yet'}
          isPositive={true}
          variant="pastel-pink"
          iconType="attendance"
          onDetailsClick={() => setActiveNavTab('timer')}
        />
        
        <MetricCard
          title="Task Completion"
          value={`${completionRate}%`}
          percentage={completionRate}
          subtitle={`${completedTasksCount} of ${tasks.length} tasks`}
          change={`${completedTasksCount} done`}
          isPositive={completionRate > 50 || tasks.length === 0}
          variant="pastel-yellow"
          iconType="progress"
          onDetailsClick={() => setActiveNavTab('calendar')}
        />

        <MetricCard
          title="Current GPA"
          value={calculatedGpa !== null ? calculatedGpa.toFixed(2) : '—'}
          percentage={calculatedGpa !== null ? Math.round((calculatedGpa / 4.0) * 100) : 0}
          subtitle={`Target: ${user.targetGpa?.toFixed(2) ?? '3.80'}`}
          change={calculatedGpa !== null ? `${calculatedGpa >= (user.targetGpa ?? 3.8) ? '+' : ''}${(calculatedGpa - (user.targetGpa ?? 3.8)).toFixed(2)}` : '—'}
          isPositive={calculatedGpa !== null && calculatedGpa >= (user.targetGpa ?? 3.8)}
          variant="pastel-lavender"
          iconType="assignment"
          onDetailsClick={() => setActiveNavTab('gradebook')}
        />

        <MetricCard
          title="Study Sessions"
          value={weeklySessions.length.toString()}
          percentage={100}
          subtitle="Completed this week"
          change={totalWeeklyMinutes > 0 ? `${weeklyHours}h ${weeklyMins}m` : 'None yet'}
          isPositive={weeklySessions.length > 0}
          variant="pastel-yellow"
          iconType="progress"
          onDetailsClick={() => setActiveNavTab('timer')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card variant="white" className="h-full">
            <h3 className="text-sm font-extrabold text-charcoal-900 mb-6 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              Focus Time (Last 7 Days)
            </h3>
            
            {loading ? (
              <div className="h-48 animate-pulse bg-gray-50 rounded-xl" />
            ) : totalWeeklyMinutes === 0 ? (
              <EmptyState 
                icon={Clock} 
                title="No focus time yet" 
                description="Start your first Pomodoro session to see your charts." 
              />
            ) : (
              <div className="flex items-end justify-between h-48 pt-4 pb-2 px-2 gap-2">
                {chartData.map((d, i) => (
                  <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
                    <div className="relative w-full h-full flex flex-col justify-end items-center bg-gray-50/50 rounded-t-lg">
                      <div 
                        className="w-full bg-pastel-pink rounded-t-lg transition-all duration-500 ease-out border border-pink-200/50 group-hover:bg-pink-300"
                        style={{ height: `${Math.max((d.value / maxChartValue) * 100, 2)}%` }}
                      />
                      {d.value > 0 && (
                        <div className="absolute -top-6 text-[10px] font-bold text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          {d.value}m
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-gray-400 group-hover:text-charcoal-900 transition-colors">
                      {d.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card variant="white" className="h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-extrabold text-charcoal-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Course Progress
              </h3>
              <button
                onClick={() => setActiveNavTab('courses')}
                className="text-[11px] font-bold text-amber-600 hover:text-amber-700 hover:underline"
              >
                View Courses →
              </button>
            </div>
            
            {courses.length === 0 ? (
              <EmptyState 
                icon={TrendingUp} 
                title="No courses tracked" 
                description="Add courses to track your progress." 
              />
            ) : (
              <div className="space-y-4">
                {courses.map(c => (
                  <div key={c.id}>
                    <div className="flex justify-between text-xs font-bold mb-1.5 text-charcoal-900">
                      <span>{c.code}</span>
                      <span>{c.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${c.progress}%`, backgroundColor: c.bgPastel || '#fbbf24' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
