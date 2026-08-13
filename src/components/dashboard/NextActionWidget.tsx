import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ArrowRight, CheckCircle2, Play, AlertCircle } from 'lucide-react';
import { getNextBestAction } from '../../utils/taskPriority';
import { EmptyState } from '../ui/EmptyState';

export const NextActionWidget: React.FC = () => {
  const { tasks, setActiveNavTab, setTimerMode, startTimer } = useApp();

  const nextAction = getNextBestAction(tasks);

  if (!nextAction) {
    return (
      <Card variant="white" className="h-full flex flex-col justify-center">
        <EmptyState
          icon={CheckCircle2}
          iconColor="text-emerald-500"
          title="You're all caught up!"
          description="There are no pending tasks or assignments on your plate right now."
          actionLabel="View Calendar"
          onAction={() => setActiveNavTab('calendar')}
        />
      </Card>
    );
  }

  const isOverdue = nextAction.priorityScore >= 100;

  return (
    <Card variant={isOverdue ? 'white' : 'pastel-yellow'} className={`h-full flex flex-col justify-between ${isOverdue ? 'border-rose-100 bg-rose-50/30' : ''}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-extrabold text-charcoal-900 tracking-tight flex items-center gap-2">
            Next Best Action
          </h3>
          <Badge variant={isOverdue ? 'error' : 'warning'}>
            {nextAction.priorityReason}
          </Badge>
        </div>

        <div className="mb-6">
          <h4 className="text-xl font-extrabold text-charcoal-900 leading-tight mb-2">
            {nextAction.title}
          </h4>
          <div className="flex items-center gap-3 text-xs font-semibold text-gray-600">
            {isOverdue && <AlertCircle className="w-4 h-4 text-rose-500" />}
            <span style={{ color: nextAction.color }}>
              {nextAction.subjectCategory}
            </span>
            <span>•</span>
            <span>Due {nextAction.dueDate}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="primary"
          className="flex-1"
          onClick={() => {
            setActiveNavTab('timer');
            setTimerMode('work');
            // startTimer(); // Auto start might be too aggressive, let user click start on timer page
          }}
        >
          <Play className="w-4 h-4 mr-1.5" />
          Focus Session
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => setActiveNavTab('calendar')}
        >
          View Details
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </Card>
  );
};
