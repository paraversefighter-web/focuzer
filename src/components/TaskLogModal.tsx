import React from 'react';
import { CheckCircle2, Trash2, RotateCcw, X, Clock, Calendar, CheckSquare } from 'lucide-react';
import { CompletedTask } from '../types';
import { ThemeConfig } from '../utils/theme';

interface TaskLogModalProps {
  completedTasks: CompletedTask[];
  onSelectTaskToReuse: (title: string) => void;
  onDeleteTask: (id: string) => void;
  onClearAllTasks: () => void;
  onClose: () => void;
  theme: ThemeConfig;
}

export const TaskLogModal: React.FC<TaskLogModalProps> = ({
  completedTasks,
  onSelectTaskToReuse,
  onDeleteTask,
  onClearAllTasks,
  onClose,
  theme,
}) => {
  const totalTasks = completedTasks.length;
  const totalMinutes = completedTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMins = totalMinutes % 60;

  return (
    <div
      id="task-log-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="task-log-modal-panel"
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border transition-all ${theme.bg} ${theme.text} ${theme.border} max-h-[85vh] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-inherit mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Completed Intentions Log</h2>
              <p className={`text-xs ${theme.muted}`}>
                Running log of study tasks checked off upon session completion
              </p>
            </div>
          </div>
          <button
            id="task-log-close-btn"
            onClick={onClose}
            className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${theme.surfaceHover}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Running Summary */}
        <div className={`p-3.5 rounded-2xl mb-4 border flex items-center justify-around text-center ${theme.surface} ${theme.border}`}>
          <div>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
              Accomplished
            </span>
            <div className="text-lg font-mono-numbers font-bold text-emerald-600 dark:text-emerald-400">
              {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'}
            </div>
          </div>
          <div className="w-px h-8 bg-inherit opacity-40" />
          <div>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
              Focused Duration
            </span>
            <div className="text-lg font-mono-numbers font-bold">
              {totalHours > 0 ? `${totalHours}h ${remainingMins}m` : `${remainingMins}m`}
            </div>
          </div>
        </div>

        {/* Task List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-4 scrollbar-thin">
          {completedTasks.length === 0 ? (
            <div className={`py-12 text-center text-xs ${theme.muted}`}>
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-30 text-emerald-500" />
              <p className="font-medium mb-1">No completed intentions yet</p>
              <p className="text-[11px] opacity-70 max-w-xs mx-auto">
                Type an intention like "Calculus problem set" and finish a focus session to automatically check it off into this running log!
              </p>
            </div>
          ) : (
            completedTasks.map((t) => {
              const date = new Date(t.completedAt);
              const dateStr = date.toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });
              const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div
                  key={t.id}
                  id={`completed-task-item-${t.id}`}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${theme.surface} ${theme.border} group`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1 mr-2">
                    <div className="mt-0.5 w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={`text-xs sm:text-sm font-medium ${theme.text} truncate`}>
                        {t.title}
                      </div>
                      <div className={`text-[10px] ${theme.muted} flex items-center gap-2 mt-0.5`}>
                        <span className="flex items-center gap-0.5 font-medium">
                          <Calendar className="w-2.5 h-2.5 opacity-60" />
                          <span>{dateStr}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5 font-medium">
                          <Clock className="w-2.5 h-2.5 opacity-60" />
                          <span>{timeStr}</span>
                        </span>
                      </div>
                      {t.notes && (
                        <div className={`mt-1.5 p-2 rounded-xl text-[11px] font-sans border ${theme.bg} ${theme.border} opacity-85`}>
                          {t.notes}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono-numbers px-2 py-0.5 rounded-full font-medium bg-black/5 dark:bg-white/5">
                      +{t.durationMinutes}m
                    </span>

                    {/* Reuse task as current intention */}
                    <button
                      onClick={() => onSelectTaskToReuse(t.title)}
                      className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 ${theme.surfaceHover} transition-all cursor-pointer`}
                      title="Focus again on this task"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>

                    {/* Delete single task */}
                    <button
                      onClick={() => onDeleteTask(t.id)}
                      className="p-1.5 rounded-lg opacity-40 hover:opacity-100 hover:text-red-500 transition-all cursor-pointer"
                      title="Delete task from log"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-inherit flex items-center justify-between">
          {completedTasks.length > 0 ? (
            <button
              onClick={() => {
                if (confirm('Clear all completed tasks from the running log?')) {
                  onClearAllTasks();
                }
              }}
              className="text-[11px] text-red-500/80 hover:text-red-500 hover:underline cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear Log</span>
            </button>
          ) : (
            <span />
          )}

          <button
            onClick={onClose}
            className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${theme.buttonPrimary} ${theme.buttonPrimaryText}`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
