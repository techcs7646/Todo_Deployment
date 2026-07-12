'use client';

import { useState } from 'react';
import { Task } from '@/types/task';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (id: string, title: string, description: string) => Promise<void>;
}

export default function TaskList({ tasks, onToggle, onDelete, onEdit }: TaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');

  function startEdit(task: Task) {
    setEditingId(task.id);
    setDraftTitle(task.title);
    setDraftDescription(task.description || '');
  }

  async function saveEdit(id: string) {
    await onEdit(id, draftTitle.trim(), draftDescription.trim());
    setEditingId(null);
  }

  if (tasks.length === 0) {
    return (
      <div className="border border-dashed border-ink/20 rounded-sm p-8 text-center text-slate text-sm">
        No entries yet. Add your first one above.
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-ink/10 border border-ink/10 bg-white rounded-sm">
      {tasks.map((task) => (
        <li key={task.id} className="p-4">
          {editingId === task.id ? (
            <div className="flex flex-col gap-2">
              <input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="border border-ink/15 rounded-sm px-3 py-1.5 text-sm focus:border-accent"
              />
              <textarea
                value={draftDescription}
                onChange={(e) => setDraftDescription(e.target.value)}
                rows={2}
                className="border border-ink/15 rounded-sm px-3 py-1.5 text-sm resize-none focus:border-accent"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => saveEdit(task.id)}
                  className="text-xs bg-accent text-white px-3 py-1.5 rounded-sm hover:opacity-90"
                >
                  Save changes
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="text-xs text-slate px-3 py-1.5 rounded-sm hover:bg-ink/5"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={(e) => onToggle(task.id, e.target.checked)}
                className="mt-1 accent-accent"
                aria-label={`Mark "${task.title}" as ${task.completed ? 'not done' : 'done'}`}
              />
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium ${
                    task.completed ? 'line-through text-slate' : 'text-ink'
                  }`}
                >
                  {task.title}
                </p>
                {task.description && (
                  <p className="text-xs text-slate mt-1 whitespace-pre-wrap">{task.description}</p>
                )}
                <p className="text-[11px] text-slate/70 mt-1.5">
                  {new Date(task.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => startEdit(task)}
                  className="text-xs text-slate px-2 py-1 rounded-sm hover:bg-ink/5"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(task.id)}
                  className="text-xs text-danger px-2 py-1 rounded-sm hover:bg-danger/10"
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
