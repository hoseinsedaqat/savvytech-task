import React, { useEffect, useState } from "react";

type Item = {
  id: string;
  title: string;
  subtitle?: string;
  createdAt: string;
};

const LOCAL_KEY = "savvytech_items_v1";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
  }, [items]);

  function openCreate() {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setError(null);
    setIsModalOpen(true);
  }

  function openEdit(item: Item) {
    setEditingId(item.id);
    setTitle(item.title);
    setSubtitle(item.subtitle ?? "");
    setError(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === editingId
            ? { ...it, title: title.trim(), subtitle: subtitle.trim() }
            : it
        )
      );
    } else {
      const newItem: Item = {
        id: crypto.randomUUID(),
        title: title.trim(),
        subtitle: subtitle.trim(),
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
    }

    closeModal();
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this item?")) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">SavvyTech — List Management</h1>
          <button
            onClick={openCreate}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Create
          </button>
        </header>

        {/* List */}
        <div className="bg-white shadow-sm rounded-lg divide-y">
          {items.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No items yet — create your first item.
            </div>
          ) : (
            items.map((it) => (
              <div
                key={it.id}
                className="p-4 sm:p-6 flex items-start justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="text-sm text-gray-400">{formatDate(it.createdAt)}</div>
                  <div className="mt-1 text-lg font-medium">{it.title}</div>
                  <div className="mt-1 text-sm text-gray-600">{it.subtitle}</div>
                </div>

                <div className="flex flex-col gap-2 items-end">
                  <button
                    onClick={() => openEdit(it)}
                    className="text-sm px-3 py-1 rounded border border-gray-200 hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(it.id)}
                    className="text-sm px-3 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <footer className="mt-6 text-sm text-gray-500">Total items: {items.length}</footer>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/40" onClick={closeModal} />

          <form
            onSubmit={handleSubmit}
            className="relative z-50 w-full max-w-lg bg-white rounded-lg shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? "Edit Item" : "Create Item"}
            </h2>

            <label className="block mb-3">
              <div className="text-sm font-medium mb-1">Title *</div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Item title"
                autoFocus
              />
            </label>

            <label className="block mb-3">
              <div className="text-sm font-medium mb-1">Subtitle</div>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Short subtitle"
              />
            </label>

            {error && <div className="text-red-600 text-sm mb-3">{error}</div>}

            <div className="flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={closeModal}
                className="px-3 py-1 rounded border"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-indigo-600 text-white"
              >
                {editingId ? "Save" : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
