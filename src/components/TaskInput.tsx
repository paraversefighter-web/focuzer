import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  X,
  Target,
  CheckCircle2,
  ListChecks,
  Plus,
  Sparkles,
  Clock,
  Lock,
  History,
  FileText,
} from 'lucide-react';
import { ThemeConfig } from '../utils/theme';

interface TaskInputProps {
  task: string;
  onUpdateTask: (task: string) => void;
  theme: ThemeConfig;
  isCompleted?: boolean;
  onToggleComplete?: (completed: boolean) => void;
  completedTasksCount?: number;
  onOpenTaskLog?: () => void;
  sessionDurationMinutes?: number;
  onOpenTimeCapsule?: () => void;
  sealedCapsulesCount?: number;
  onOpenPastHistory?: () => void;
  historyCount?: number;
  activeNotes?: string;
  onUpdateActiveNotes?: (notes: string) => void;
}

export const TaskInput: React.FC<TaskInputProps> = ({
  task,
  onUpdateTask,
  theme,
  isCompleted = false,
  onToggleComplete = (_completed: boolean) => {},
  completedTasksCount = 0,
  onOpenTaskLog,
  sessionDurationMinutes = 25,
  onOpenTimeCapsule,
  sealedCapsulesCount = 0,
  onOpenPastHistory,
  historyCount = 0,
  activeNotes = '',
  onUpdateActiveNotes,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(task);
  const [showNotesDrawer, setShowNotesDrawer] = useState(false);
  const [notesText, setNotesText] = useState(activeNotes);

  useEffect(() => {
    setInputValue(task);
  }, [task]);

  useEffect(() => {
    setNotesText(activeNotes);
  }, [activeNotes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTask(inputValue.trim());
    setIsEditing(false);
  };

  const handleClear = () => {
    setInputValue('');
    onUpdateTask('');
    setIsEditing(false);
    onToggleComplete(false);
    setShowNotesDrawer(false);
    if (onUpdateActiveNotes) onUpdateActiveNotes('');
  };

  const handleStartNextIntention = () => {
    setInputValue('');
    onUpdateTask('');
    onToggleComplete(false);
    setShowNotesDrawer(false);
    if (onUpdateActiveNotes) onUpdateActiveNotes('');
    setIsEditing(true);
  };

  const handleSaveNotes = () => {
    if (onUpdateActiveNotes) {
      onUpdateActiveNotes(notesText);
    }
    setShowNotesDrawer(false);
  };

  return (
    <div id="study-focus-task-container" className="w-full max-w-lg mx-auto px-4 mt-6">
      {isEditing ? (
        <form onSubmit={handleSubmit} className="flex items-center gap-2 animate-in fade-in duration-150">
          <div className="relative flex-1">
            <input
              id="study-task-input-field"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="What is your focus intention? (e.g., Read Ch 4)"
              autoFocus
              maxLength={90}
              className={`w-full px-4 py-2 text-sm rounded-full border outline-none transition-all ${theme.surface} ${theme.border} ${theme.text} focus:ring-2 focus:ring-current placeholder:${theme.subtle}`}
            />
          </div>
          <button
            type="submit"
            id="study-task-save-btn"
            className={`p-2 rounded-full border transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} ${theme.text}`}
            title="Save intention"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setInputValue(task);
              setIsEditing(false);
            }}
            id="study-task-cancel-btn"
            className={`p-2 rounded-full border transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} ${theme.muted}`}
            title="Cancel"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-1.5">
          <div
            id="study-task-display-card"
            className={`group flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border transition-all duration-200 ${
              theme.surface
            } ${theme.border} ${
              isCompleted
                ? 'ring-1 ring-emerald-500/40 bg-emerald-500/5'
                : task
                ? 'opacity-100'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            {task ? (
              <div className="flex items-center gap-3 flex-1 min-w-0 mr-2">
                {/* Completion Checkmark button */}
                <button
                  type="button"
                  id="study-task-toggle-complete-btn"
                  onClick={() => onToggleComplete(!isCompleted)}
                  title={isCompleted ? 'Mark uncompleted' : 'Mark intention complete & log'}
                  className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                      : `border-neutral-400/50 ${theme.surfaceHover} ${theme.muted} hover:border-emerald-500 hover:text-emerald-500`
                  }`}
                >
                  <Check className={`w-3.5 h-3.5 ${isCompleted ? 'stroke-[3]' : 'stroke-[2] opacity-40'}`} />
                </button>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] uppercase tracking-widest opacity-40 leading-tight">
                      Focus Intention
                    </span>
                    {isCompleted && (
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Completed & Logged!</span>
                      </span>
                    )}
                  </div>
                  <span
                    onClick={() => {
                      setInputValue(task);
                      setIsEditing(true);
                    }}
                    title="Click to edit intention"
                    className={`text-sm sm:text-base font-serif italic truncate cursor-pointer transition-all ${
                      isCompleted
                        ? `line-through opacity-50 ${theme.muted}`
                        : `${theme.text} opacity-90`
                    }`}
                  >
                    {task}
                  </span>
                </div>
              </div>
            ) : (
              <button
                id="study-task-add-placeholder-btn"
                onClick={() => setIsEditing(true)}
                className={`flex items-center gap-2.5 text-xs sm:text-sm font-medium w-full cursor-pointer py-0.5 ${theme.muted} hover:${theme.text}`}
              >
                <Target className="w-4 h-4 text-[#7D8471] opacity-70" />
                <span className="font-serif italic text-sm opacity-70">
                  Set study intention (gets checked off on session completion)
                </span>
              </button>
            )}

            {/* Right side controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {task && isCompleted && (
                <button
                  onClick={handleStartNextIntention}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all cursor-pointer"
                  title="Clear and write a new study intention"
                >
                  <Plus className="w-3 h-3" />
                  <span className="hidden sm:inline">Next</span>
                </button>
              )}

              {task && (
                <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button
                    id="study-task-edit-btn"
                    onClick={() => {
                      setInputValue(task);
                      setIsEditing(true);
                    }}
                    className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.muted} hover:${theme.text} cursor-pointer`}
                    title="Edit intention"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id="study-task-clear-btn"
                    onClick={handleClear}
                    className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.muted} hover:text-red-500 cursor-pointer`}
                    title="Clear intention"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Running Task Log Quick Toggle */}
              {onOpenTaskLog && completedTasksCount > 0 && (
                <button
                  id="study-task-running-log-btn"
                  onClick={onOpenTaskLog}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} text-emerald-600 dark:text-emerald-400 hover:scale-105`}
                  title="View running log of completed tasks"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>{completedTasksCount}</span>
                </button>
              )}
            </div>
          </div>

          {/* Time Capsule to Future Self link and Past History & Notes link */}
          <div className="flex items-center justify-between px-2 pt-1 flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              {onOpenTimeCapsule && (
                <button
                  type="button"
                  id="task-time-capsule-trigger-btn"
                  onClick={onOpenTimeCapsule}
                  className={`group flex items-center gap-1.5 text-[11px] font-medium py-0.5 px-3 rounded-full border transition-all cursor-pointer ${theme.surface} ${theme.border} text-amber-600 dark:text-amber-400 hover:border-amber-500/50 hover:bg-amber-500/10`}
                  title="Before this session, write a note to your future self — app reveals it after 7 days"
                >
                  <span className="text-xs">⏳</span>
                  <span>Note to Future Self</span>
                  <span className="text-[10px] opacity-75 group-hover:opacity-100 hidden sm:inline">(7-day Capsule)</span>
                  {sealedCapsulesCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-300">
                      {sealedCapsulesCount} sealed
                    </span>
                  )}
                </button>
              )}

              {onOpenPastHistory && (
                <button
                  type="button"
                  id="task-past-history-trigger-btn"
                  onClick={onOpenPastHistory}
                  className={`group flex items-center gap-1.5 text-[11px] font-medium py-0.5 px-3 rounded-full border transition-all cursor-pointer ${theme.surface} ${theme.border} text-indigo-600 dark:text-indigo-400 hover:border-indigo-500/50 hover:bg-indigo-500/10`}
                  title="View past study tasks, session notes, and reflections with exact time and date"
                >
                  <History className="w-3 h-3 text-indigo-500" />
                  <span>Past Tasks & Notes</span>
                  {historyCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                      {historyCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {task && !isCompleted && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="task-attach-note-btn"
                  onClick={() => setShowNotesDrawer(!showNotesDrawer)}
                  className={`text-[10px] font-medium flex items-center gap-1 px-2.5 py-0.5 rounded-full border cursor-pointer transition-all ${
                    notesText
                      ? 'border-indigo-500/40 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10'
                      : `${theme.border} ${theme.muted} hover:${theme.text}`
                  }`}
                  title="Attach study notes to this task (saved to history with exact date & time)"
                >
                  <FileText className="w-2.5 h-2.5" />
                  <span>{notesText ? 'Notes Attached' : '+ Note'}</span>
                </button>

                <span className={`text-[10px] font-mono opacity-50 ${theme.muted} hidden sm:inline`}>
                  Auto-logged on complete
                </span>
              </div>
            )}
          </div>

          {/* Quick Notes Drawer for Active Task */}
          {showNotesDrawer && task && (
            <div className={`mt-2 p-3 rounded-2xl border ${theme.surface} ${theme.border} animate-in fade-in`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${theme.muted} flex items-center gap-1`}>
                  <FileText className="w-3 h-3 text-indigo-500" />
                  <span>Study Notes for &ldquo;{task}&rdquo;</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotesDrawer(false)}
                  className={`p-1 rounded-full ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Write notes, formulas, key questions, or takeaways during this study sprint..."
                rows={2}
                className={`w-full p-2 text-xs rounded-xl border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
              />
              <div className="flex justify-end gap-1.5 mt-1.5">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="px-3 py-1 text-[11px] font-bold rounded-lg bg-indigo-600 text-white cursor-pointer hover:bg-indigo-500"
                >
                  Save Notes
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
