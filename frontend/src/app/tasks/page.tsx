'use client';

import { useEffect, useState, useCallback } from 'react';
import { Task } from '@/types/task';
import { tasksApi } from '@/lib/api';
import TaskForm from '@/components/TaskForm';
import TaskList from '@/components/TaskList';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      setError(null);
      const data = await tasksApi.list();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load entries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreate(title: string, description: string) {
    const created = await tasksApi.create({ title, description: description || undefined });
    setTasks((prev) => [created, ...prev]);
  }

  async function handleToggle(id: string, completed: boolean) {
    const updated = await tasksApi.update(id, { completed });
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleEdit(id: string, title: string, description: string) {
    const updated = await tasksApi.update(id, { title, description });
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDelete(id: string) {
    await tasksApi.remove(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <main className="min-h-screen px-4 py-12 sm:py-16">
      <div className="max-w-xl mx-auto">
        <header className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink">Ledger</h1>
          <p className="text-slate text-sm mt-1">
            {loading ? 'Loading…' : `${remaining} of ${tasks.length} open`}
          </p>
        </header>

        <div className="flex flex-col gap-6">
          <TaskForm onCreate={handleCreate} />

          {error && (
            <div className="border border-danger/30 bg-danger/5 text-danger text-sm px-4 py-3 rounded-sm">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-slate text-sm">Loading entries…</p>
          ) : (
            <TaskList tasks={tasks} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} />
          )}
        </div>
      </div>
    </main>
  );
}
