import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  Plus,
  RotateCcw,
  Trash2,
  Edit3,
  Copy,
  Check,
  Download,
  Filter,
  Sparkles,
  BookOpen,
  Tag,
  Share2,
} from 'lucide-react';
import { CompletedTask, StudyHistoryNote } from '../types';
import { ThemeConfig } from '../utils/theme';

interface PastHistoryNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedTasks: CompletedTask[];
  studyNotes: StudyHistoryNote[];
  theme: ThemeConfig;
  onSelectTaskToReuse: (title: string) => void;
  onUpdateTask: (id: string, updates: Partial<CompletedTask>) => void;
  onDeleteTask: (id: string) => void;
  onAddNote: (note: Omit<StudyHistoryNote, 'id' | 'createdAt'> & { createdAt?: string }) => void;
  onUpdateNote: (id: string, updates: Partial<StudyHistoryNote>) => void;
  onDeleteNote: (id: string) => void;
  onClearAll: () => void;
}

type TabType = 'all' | 'tasks' | 'notes';
type DateFilterType = 'all' | 'today' | 'yesterday' | 'week' | 'month' | 'custom';

interface TimelineItem {
  id: string;
  type: 'task' | 'note';
  title: string;
  content?: string;
  notes?: string;
  timestamp: string; // ISO
  durationMinutes?: number;
  tags?: string[];
  originalTask?: CompletedTask;
  originalNote?: StudyHistoryNote;
}

export const PastHistoryNotesModal: React.FC<PastHistoryNotesModalProps> = ({
  isOpen,
  onClose,
  completedTasks,
  studyNotes,
  theme,
  onSelectTaskToReuse,
  onUpdateTask,
  onDeleteTask,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onClearAll,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilterType>('all');
  const [customDate, setCustomDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Quick Inline Note Editor
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState<string>('');

  // Add New Note / Past Task Form Drawer
  const [isAddingNew, setIsAddingNew] = useState<boolean>(false);
  const [newType, setNewType] = useState<'note' | 'task'>('note');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newDuration, setNewDuration] = useState<number>(25);
  const [newDate, setNewDate] = useState<string>(() => new Date().toISOString().slice(0, 16));
  const [newTagInput, setNewTagInput] = useState('');

  // Copy Feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAllFeedback, setCopiedAllFeedback] = useState(false);

  // Format Helpers
  const formatExactDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return isoStr;
    }
  };

  const formatExactTime = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    } catch {
      return '';
    }
  };

  const getRelativeTime = (isoStr: string) => {
    try {
      const diffMs = Date.now() - new Date(isoStr).getTime();
      const diffSecs = Math.floor(diffMs / 1000);
      if (diffSecs < 60) return 'Just now';
      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;
      return `${Math.floor(diffDays / 7)}w ago`;
    } catch {
      return '';
    }
  };

  // Build unified chronological timeline (newest first)
  const allTimelineItems: TimelineItem[] = useMemo(() => {
    const taskItems: TimelineItem[] = completedTasks.map((t) => ({
      id: t.id,
      type: 'task',
      title: t.title,
      notes: t.notes,
      timestamp: t.completedAt,
      durationMinutes: t.durationMinutes,
      tags: t.tags || [],
      originalTask: t,
    }));

    const noteItems: TimelineItem[] = studyNotes.map((n) => ({
      id: n.id,
      type: 'note',
      title: n.title,
      content: n.content,
      timestamp: n.createdAt,
      durationMinutes: n.durationMinutes,
      tags: n.tags || [],
      originalNote: n,
    }));

    return [...taskItems, ...noteItems].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [completedTasks, studyNotes]);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    allTimelineItems.forEach((item) => {
      item.tags?.forEach((t) => tagSet.add(t));
    });
    return Array.from(tagSet);
  }, [allTimelineItems]);

  // Filtered timeline
  const filteredItems = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
    const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

    return allTimelineItems.filter((item) => {
      // Tab filter
      if (activeTab === 'tasks' && item.type !== 'task') return false;
      if (activeTab === 'notes' && item.type !== 'note') return false;

      // Tag filter
      if (selectedTag && !item.tags?.includes(selectedTag)) return false;

      // Date filter
      const itemDateStr = item.timestamp.split('T')[0];
      if (dateFilter === 'today' && itemDateStr !== todayStr) return false;
      if (dateFilter === 'yesterday' && itemDateStr !== yesterday) return false;
      if (dateFilter === 'week' && itemDateStr < weekAgo) return false;
      if (dateFilter === 'month' && itemDateStr < monthAgo) return false;
      if (dateFilter === 'custom' && itemDateStr !== customDate) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchContent = item.content?.toLowerCase().includes(q) || false;
        const matchNotes = item.notes?.toLowerCase().includes(q) || false;
        const matchTags = item.tags?.some((t) => t.toLowerCase().includes(q)) || false;
        const matchDate = item.timestamp.toLowerCase().includes(q);
        if (!matchTitle && !matchContent && !matchNotes && !matchTags && !matchDate) {
          return false;
        }
      }

      return true;
    });
  }, [allTimelineItems, activeTab, selectedTag, dateFilter, customDate, searchQuery]);

  // Total summary stats
  const totalTasksCount = completedTasks.length;
  const totalNotesCount = studyNotes.length;
  const totalStudyMinutes = completedTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);
  const totalHours = Math.floor(totalStudyMinutes / 60);
  const remainingMins = totalStudyMinutes % 60;

  // Group items by exact date
  const groupedByDate: Record<string, TimelineItem[]> = useMemo(() => {
    const groups: Record<string, TimelineItem[]> = {};
    filteredItems.forEach((item) => {
      const dateKey = item.timestamp.split('T')[0];
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(item);
    });
    return groups;
  }, [filteredItems]);

  // Handlers
  const handleStartEdit = (item: TimelineItem) => {
    setEditingItemId(item.id);
    setEditingContent(item.type === 'note' ? item.content || '' : item.notes || '');
  };

  const handleSaveEdit = (item: TimelineItem) => {
    if (item.type === 'note') {
      onUpdateNote(item.id, { content: editingContent.trim() });
    } else {
      onUpdateTask(item.id, { notes: editingContent.trim() });
    }
    setEditingItemId(null);
  };

  const handleCopyItem = (item: TimelineItem) => {
    const text = `[${formatExactDate(item.timestamp)} at ${formatExactTime(item.timestamp)}] ${item.title}\n${
      item.content || item.notes || ''
    }`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportMarkdown = () => {
    const mdLines = [
      '# Study History & Notes Log',
      `*Generated on ${new Date().toLocaleString()}*`,
      '',
      `**Summary:** ${totalTasksCount} tasks completed • ${totalNotesCount} notes recorded • ${totalHours}h ${remainingMins}m total focus time`,
      '',
      '---',
      '',
    ];

    Object.entries(groupedByDate).forEach(([dateStr, items]) => {
      const formattedDate = formatExactDate(dateStr + 'T00:00:00');
      mdLines.push(`## 📅 ${formattedDate}`);
      mdLines.push('');
      items.forEach((item) => {
        const time = formatExactTime(item.timestamp);
        const icon = item.type === 'task' ? '✅ [Task]' : '📝 [Note]';
        const dur = item.durationMinutes ? ` (${item.durationMinutes}m)` : '';
        mdLines.push(`### ${icon} ${item.title}${dur}`);
        mdLines.push(`*Exact Time:* **${time}** (${item.timestamp})`);
        if (item.tags && item.tags.length > 0) {
          mdLines.push(`*Tags:* \`${item.tags.join('`, `')}\``);
        }
        if (item.content) {
          mdLines.push(`> ${item.content.replace(/\n/g, '\n> ')}`);
        }
        if (item.notes) {
          mdLines.push(`> *Attached Notes:* ${item.notes.replace(/\n/g, '\n> ')}`);
        }
        mdLines.push('');
      });
      mdLines.push('---');
      mdLines.push('');
    });

    const fullMd = mdLines.join('\n');
    navigator.clipboard.writeText(fullMd);
    setCopiedAllFeedback(true);
    setTimeout(() => setCopiedAllFeedback(false), 2500);
  };

  const handleDownloadJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      completedTasks,
      studyNotes,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-history-notes-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const tags = newTagInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const timestamp = newDate ? new Date(newDate).toISOString() : new Date().toISOString();

    if (newType === 'note') {
      onAddNote({
        title: newTitle.trim(),
        content: newContent.trim(),
        durationMinutes: newDuration,
        createdAt: timestamp,
        tags,
      });
    } else {
      // Completed task
      onUpdateTask('new_task_' + Date.now(), {
        title: newTitle.trim(),
        notes: newContent.trim(),
        durationMinutes: newDuration,
        completedAt: timestamp,
        mode: 'focus',
        tags,
      });
    }

    setNewTitle('');
    setNewContent('');
    setNewTagInput('');
    setIsAddingNew(false);
  };

  if (!isOpen) return null;

  return (
    <div
      id="past-history-notes-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="past-history-notes-modal-panel"
        className={`w-full max-w-3xl rounded-3xl p-4 sm:p-6 shadow-2xl border transition-all ${theme.bg} ${theme.text} ${theme.border} max-h-[90vh] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-inherit mb-3 gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  Past Tasks & Study Notes History
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-semibold hidden sm:inline">
                  Exact Date & Time Log
                </span>
              </div>
              <p className={`text-xs ${theme.muted}`}>
                Browse past study tasks, reflections, and session notes with exact timestamps
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsAddingNew(!isAddingNew)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isAddingNew
                  ? `${theme.buttonPrimary} ${theme.buttonPrimaryText}`
                  : `${theme.surface} ${theme.border} ${theme.text} ${theme.surfaceHover}`
              }`}
              title="Add a new note or record past study session"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Entry</span>
            </button>

            <button
              id="history-notes-close-btn"
              onClick={onClose}
              className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${theme.surfaceHover}`}
              title="Close history"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats Overview Pill Bar */}
        <div
          className={`grid grid-cols-3 gap-2 p-2.5 rounded-2xl mb-3 border text-center ${theme.surface} ${theme.border}`}
        >
          <div>
            <span className={`text-[9px] uppercase tracking-wider font-semibold block ${theme.muted}`}>
              Tasks Done
            </span>
            <div className="text-sm sm:text-base font-mono-numbers font-bold text-emerald-600 dark:text-emerald-400">
              {totalTasksCount}
            </div>
          </div>
          <div>
            <span className={`text-[9px] uppercase tracking-wider font-semibold block ${theme.muted}`}>
              Study Notes
            </span>
            <div className="text-sm sm:text-base font-mono-numbers font-bold text-indigo-600 dark:text-indigo-400">
              {totalNotesCount}
            </div>
          </div>
          <div>
            <span className={`text-[9px] uppercase tracking-wider font-semibold block ${theme.muted}`}>
              Focus Time
            </span>
            <div className="text-sm sm:text-base font-mono-numbers font-bold">
              {totalHours > 0 ? `${totalHours}h ${remainingMins}m` : `${remainingMins}m`}
            </div>
          </div>
        </div>

        {/* New Item Form Drawer */}
        {isAddingNew && (
          <form
            onSubmit={handleCreateNewItem}
            className={`p-4 rounded-2xl mb-3 border animate-in slide-in-from-top duration-200 ${theme.surface} ${theme.border}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create New Record</span>
              </span>
              <div className="inline-flex p-0.5 rounded-lg border text-xs">
                <button
                  type="button"
                  onClick={() => setNewType('note')}
                  className={`px-2.5 py-0.5 rounded-md font-semibold cursor-pointer ${
                    newType === 'note'
                      ? 'bg-indigo-600 text-white'
                      : `${theme.muted} hover:${theme.text}`
                  }`}
                >
                  Study Note
                </button>
                <button
                  type="button"
                  onClick={() => setNewType('task')}
                  className={`px-2.5 py-0.5 rounded-md font-semibold cursor-pointer ${
                    newType === 'task'
                      ? 'bg-emerald-600 text-white'
                      : `${theme.muted} hover:${theme.text}`
                  }`}
                >
                  Completed Task
                </button>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={
                  newType === 'note'
                    ? 'Note Title / Topic (e.g. Physics Formula Cheat Sheet)'
                    : 'Task Name (e.g. Completed Chapter 5 Exercises)'
                }
                autoFocus
                className={`w-full px-3 py-1.5 rounded-xl border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
              />
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Write detailed notes, formulas, reflections, or key takeaways..."
                rows={3}
                className={`w-full px-3 py-2 rounded-xl border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className={`block text-[10px] mb-0.5 ${theme.muted}`}>
                    Exact Date & Time:
                  </label>
                  <input
                    type="datetime-local"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className={`w-full px-2 py-1 rounded-lg border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
                  />
                </div>
                <div>
                  <label className={`block text-[10px] mb-0.5 ${theme.muted}`}>
                    Duration (Minutes):
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={240}
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className={`w-full px-2 py-1 rounded-lg border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
                  />
                </div>
                <div>
                  <label className={`block text-[10px] mb-0.5 ${theme.muted}`}>
                    Tags (comma separated):
                  </label>
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    placeholder="Math, Exam, Formulas"
                    className={`w-full px-2 py-1 rounded-lg border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-inherit">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${theme.muted} hover:${theme.text}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer ${
                  newType === 'note' ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-emerald-600 hover:bg-emerald-500'
                } disabled:opacity-40`}
              >
                Save {newType === 'note' ? 'Study Note' : 'Task Record'}
              </button>
            </div>
          </form>
        )}

        {/* Toolbar: Tabs, Search, Date Quick Filters */}
        <div className="space-y-2 mb-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            {/* View Mode Tabs */}
            <div className="inline-flex p-1 rounded-full border self-start sm:self-auto text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                  activeTab === 'all'
                    ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                    : `${theme.muted} hover:${theme.text}`
                }`}
              >
                All Records ({allTimelineItems.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'tasks'
                    ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                    : `${theme.muted} hover:${theme.text}`
                }`}
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                <span>Tasks ({totalTasksCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'notes'
                    ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                    : `${theme.muted} hover:${theme.text}`
                }`}
              >
                <FileText className="w-3 h-3 text-indigo-500" />
                <span>Notes ({totalNotesCount})</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-xs">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${theme.muted}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks, notes, tags, dates..."
                className={`w-full pl-8 pr-7 py-1.5 text-xs rounded-full border outline-none ${theme.surface} ${theme.border} ${theme.text}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full ${theme.muted} hover:${theme.text}`}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Date Filter Pills & Custom Date Picker */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className={`text-[10px] uppercase font-semibold flex items-center gap-1 mr-1 ${theme.muted}`}>
              <Filter className="w-3 h-3" />
              <span>Date:</span>
            </span>
            {(['all', 'today', 'yesterday', 'week', 'month'] as DateFilterType[]).map((df) => (
              <button
                key={df}
                type="button"
                onClick={() => setDateFilter(df)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                  dateFilter === df
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
                }`}
              >
                {df === 'all'
                  ? 'All Time'
                  : df === 'today'
                  ? 'Today'
                  : df === 'yesterday'
                  ? 'Yesterday'
                  : df === 'week'
                  ? 'Past 7 Days'
                  : 'This Month'}
              </button>
            ))}

            <div className="flex items-center gap-1 ml-auto">
              <Calendar className={`w-3 h-3 ${theme.muted}`} />
              <input
                type="date"
                value={customDate}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  setDateFilter('custom');
                }}
                className={`px-2 py-0.5 text-[11px] rounded-lg border outline-none ${theme.surface} ${theme.border} ${theme.text}`}
                title="Filter by exact date"
              />
            </div>
          </div>

          {/* Tag Filter Chips if present */}
          {allTags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[11px]">
              <span className={`text-[10px] flex items-center gap-0.5 ${theme.muted}`}>
                <Tag className="w-2.5 h-2.5" />
                <span>Tags:</span>
              </span>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="px-2 py-0.2 rounded-md bg-neutral-500/20 text-[10px] font-medium flex items-center gap-1 cursor-pointer"
                >
                  <span>Clear tag ({selectedTag})</span>
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
              {allTags.slice(0, 6).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTag(selectedTag === t ? null : t)}
                  className={`px-2 py-0.2 rounded-md border text-[10px] transition-all cursor-pointer ${
                    selectedTag === t
                      ? 'bg-indigo-500 text-white border-indigo-500'
                      : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
                  }`}
                >
                  #{t}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Chronological Timeline */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-3 scrollbar-thin">
          {filteredItems.length === 0 ? (
            <div className={`py-16 text-center text-xs ${theme.muted}`}>
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-30 text-indigo-500" />
              <p className="font-semibold text-sm mb-1">No past entries found</p>
              <p className="text-[11px] opacity-70 max-w-sm mx-auto">
                {searchQuery || dateFilter !== 'all' || selectedTag
                  ? 'No records match your active search or date filter. Try clearing filters.'
                  : 'Start a focus session, check off an intention, or tap "Add Entry" to log study notes with exact timestamps.'}
              </p>
            </div>
          ) : (
            Object.entries(groupedByDate).map(([dateKey, items]) => {
              const formattedHeaderDate = formatExactDate(dateKey + 'T12:00:00');
              const isToday = dateKey === new Date().toISOString().split('T')[0];
              const isYesterday =
                dateKey === new Date(Date.now() - 86400000).toISOString().split('T')[0];

              return (
                <div key={dateKey} className="space-y-2">
                  {/* Date Group Header Banner */}
                  <div className="sticky top-0 z-10 flex items-center justify-between py-1 px-3 rounded-xl bg-black/5 dark:bg-white/5 backdrop-blur-md border border-inherit">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      <span className="text-xs font-bold tracking-tight">
                        {formattedHeaderDate}
                      </span>
                      {isToday && (
                        <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                          Today
                        </span>
                      )}
                      {isYesterday && (
                        <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-300">
                          Yesterday
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-mono-numbers ${theme.muted}`}>
                      {items.length} {items.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>

                  {/* List of items on this date */}
                  <div className="space-y-2 pl-2">
                    {items.map((item) => {
                      const exactTimeStr = formatExactTime(item.timestamp);
                      const relativeTimeStr = getRelativeTime(item.timestamp);
                      const isTask = item.type === 'task';
                      const isEditing = editingItemId === item.id;

                      return (
                        <div
                          key={item.id}
                          id={`history-item-${item.id}`}
                          className={`p-3.5 rounded-2xl border transition-all duration-200 group ${
                            theme.surface
                          } ${theme.border} hover:border-indigo-500/40 hover:shadow-xs`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            {/* Left: Icon & Title & Exact Timestamp */}
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <div
                                className={`mt-0.5 p-1.5 rounded-xl shrink-0 ${
                                  isTask
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                                }`}
                              >
                                {isTask ? (
                                  <CheckCircle2 className="w-4 h-4" />
                                ) : (
                                  <FileText className="w-4 h-4" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={`text-xs sm:text-sm font-semibold tracking-tight ${theme.text}`}
                                  >
                                    {item.title}
                                  </span>

                                  <span
                                    className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-md ${
                                      isTask
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                        : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                                    }`}
                                  >
                                    {isTask ? 'Task' : 'Study Note'}
                                  </span>

                                  {item.durationMinutes && (
                                    <span className="text-[10px] font-mono-numbers px-2 py-0.2 rounded-full font-medium bg-black/5 dark:bg-white/5">
                                      +{item.durationMinutes}m focus
                                    </span>
                                  )}
                                </div>

                                {/* Exact Time & Date Stamp Display */}
                                <div className={`flex items-center gap-2 text-[10px] mt-1 ${theme.muted} flex-wrap`}>
                                  <span className="flex items-center gap-1 font-mono-numbers font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
                                    <Clock className="w-3 h-3" />
                                    <span>Exact Time: {exactTimeStr}</span>
                                  </span>

                                  <span className="opacity-60">•</span>
                                  <span className="opacity-75">{relativeTimeStr}</span>

                                  <span className="opacity-60">•</span>
                                  <span className="font-mono text-[9px] opacity-60" title={item.timestamp}>
                                    {item.timestamp.split('.')[0].replace('T', ' ')}
                                  </span>
                                </div>

                                {/* Tags */}
                                {item.tags && item.tags.length > 0 && (
                                  <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                                    {item.tags.map((t) => (
                                      <span
                                        key={t}
                                        className="text-[9px] px-1.5 py-0.2 rounded bg-neutral-500/10 opacity-70"
                                      >
                                        #{t}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {/* Note Body / Attached Notes Content */}
                                {isEditing ? (
                                  <div className="mt-2 space-y-2">
                                    <textarea
                                      value={editingContent}
                                      onChange={(e) => setEditingContent(e.target.value)}
                                      placeholder="Write notes for this session..."
                                      rows={2}
                                      className={`w-full p-2 text-xs rounded-xl border outline-none ${theme.bg} ${theme.border} ${theme.text}`}
                                    />
                                    <div className="flex gap-2 justify-end">
                                      <button
                                        type="button"
                                        onClick={() => setEditingItemId(null)}
                                        className={`px-2.5 py-1 text-[11px] rounded-lg ${theme.muted}`}
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSaveEdit(item)}
                                        className="px-3 py-1 text-[11px] font-bold rounded-lg bg-indigo-600 text-white"
                                      >
                                        Save Note
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  (item.content || item.notes) && (
                                    <div
                                      onClick={() => handleStartEdit(item)}
                                      title="Click to edit notes"
                                      className={`mt-2 p-2.5 rounded-xl border text-xs whitespace-pre-wrap font-sans transition-all cursor-pointer hover:border-indigo-500/40 ${theme.bg} ${theme.border} opacity-90`}
                                    >
                                      {item.content || item.notes}
                                    </div>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Right Action Buttons */}
                            <div className="flex items-center gap-1 shrink-0">
                              {/* Add / Edit Note Button */}
                              {!isEditing && (
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(item)}
                                  className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 ${theme.surfaceHover} transition-all cursor-pointer`}
                                  title={item.content || item.notes ? 'Edit notes' : 'Attach note'}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Copy Button */}
                              <button
                                type="button"
                                onClick={() => handleCopyItem(item)}
                                className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 ${theme.surfaceHover} transition-all cursor-pointer`}
                                title="Copy note and exact time to clipboard"
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {/* Focus Again on this task */}
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectTaskToReuse(item.title);
                                  onClose();
                                }}
                                className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:text-emerald-500 ${theme.surfaceHover} transition-all cursor-pointer`}
                                title="Make this today's active focus intention"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.type === 'task') {
                                    onDeleteTask(item.id);
                                  } else {
                                    onDeleteNote(item.id);
                                  }
                                }}
                                className="p-1.5 rounded-lg opacity-40 hover:opacity-100 hover:text-red-500 transition-all cursor-pointer"
                                title="Delete entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer: Export, Clear, Done */}
        <div className="pt-3 border-t border-inherit flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${theme.surface} ${theme.border} ${theme.surfaceHover}`}
              title="Copy entire history & notes log formatted as Markdown"
            >
              {copiedAllFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 font-semibold">Copied Markdown!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadJSON}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${theme.surface} ${theme.border} ${theme.surfaceHover}`}
              title="Download raw JSON backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">JSON</span>
            </button>

            {allTimelineItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Clear all past tasks and study notes history?')) {
                    onClearAll();
                  }
                }}
                className="text-[11px] text-red-500/70 hover:text-red-500 cursor-pointer ml-1"
              >
                Clear All
              </button>
            )}
          </div>

          <button
            type="button"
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
