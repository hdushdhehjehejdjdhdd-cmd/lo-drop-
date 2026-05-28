'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export default function Home() {
  const [files, setFiles] = useState<any[]>([]);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState<{ name: string; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    const res = await fetch('/api/list');
    const data = await res.json();
    setFiles(data.blobs || []);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (e.dataTransfer.files?.[0]) upload(e.dataTransfer.files[0]);
  }, []);

  const upload = async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    await fetch('/api/upload', { method: 'POST', body: form });
    fetchFiles();
  };

  const readFile = async (url: string, name: string) => {
    const ext = name.split('.').pop()?.toLowerCase() || '';
    const readable = ['txt', 'md', 'json', 'lua', 'py', 'js', 'html', 'css', 'log'];
    if (!readable.includes(ext)) {
      alert('Preview not available for this file type. Try downloading it.');
      return;
    }
    const res = await fetch(url);
    const text = await res.text();
    setPreview({ name, text });
  };

  return (
    <main className="min-h-screen p-4 sm:p-6 max-w-xl mx-auto">
      <h1 className="text-xl sm:text-2xl font-light mb-6 tracking-wide text-stone-100">
        Drop something here
      </h1>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-6 sm:p-8 text-center transition-colors cursor-pointer select-none ${
          drag ? 'border-amber-400 bg-stone-800 text-stone-200' : 'border-stone-600 text-stone-400'
        }`}
      >
        <p className="text-sm sm:text-base">Drag & drop, or tap to browse</p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </div>

      <div className="mt-6 sm:mt-8 space-y-3">
        {files.length === 0 && (
          <p className="text-stone-500 italic text-center text-sm">No files yet. The room is quiet.</p>
        )}
        {files.map((f) => (
          <div
            key={f.pathname}
            className="flex justify-between items-center bg-stone-800 p-3 rounded border-l-4 border-amber-700"
          >
            <span className="text-sm truncate max-w-[50%] text-stone-200">{f.pathname}</span>
            <div className="space-x-3 text-sm flex-shrink-0">
              <button
                onClick={() => readFile(f.url, f.pathname)}
                className="text-amber-400 hover:underline"
              >
                Read
              </button>
              <a
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="text-amber-400 hover:underline"
              >
                Download
              </a>
            </div>
          </div>
        ))}
      </div>

      {preview && (
        <div
          className="fixed inset-0 bg-black/80 p-4 flex items-center justify-center z-50"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-stone-900 w-full max-w-lg max-h-[80vh] overflow-auto p-4 rounded border border-stone-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg text-stone-100 font-light">{preview.name}</h2>
              <button
                onClick={() => setPreview(null)}
                className="text-stone-400 hover:text-stone-200 text-sm"
              >
                Close
              </button>
            </div>
            <pre className="text-xs text-stone-300 whitespace-pre-wrap break-words font-mono leading-relaxed">
              {preview.text}
            </pre>
          </div>
        </div>
      )}
    </main>
  );
}