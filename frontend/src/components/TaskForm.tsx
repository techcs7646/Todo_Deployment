'use client';

import { useState, FormEvent } from 'react';

interface TaskFormProps {
  onCreate: (title: string, description: string) => Promise<void>;
}

export default function TaskForm({ onCreate }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give the entry a title.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onCreate(title.trim(), description.trim());
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the entry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border border-ink/10 bg-white p-5 rounded-sm">
      <p className="font-display text-sm tracking-wide text-slate mb-3">New entry</p>
      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          className="border border-ink/15 rounded-sm px-3 py-2 text-sm focus:border-accent transition-colors"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes (optional)"
          rows={2}
          className="border border-ink/15 rounded-sm px-3 py-2 text-sm resize-none focus:border-accent transition-colors"
        />
        {error && <p className="text-danger text-xs">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="self-start bg-accent text-white text-sm px-4 py-2 rounded-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {submitting ? 'Adding…' : 'Add entry'}
        </button>
      </div>
    </form>
  );
}
