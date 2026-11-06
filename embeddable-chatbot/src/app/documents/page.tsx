'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Terminal,
  Search,
  Upload,
  Layers,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Loader2,
  FileCode2,
} from 'lucide-react';

export default function DocumentsPage() {
  const [workspaceId, setWorkspaceId] = useState<string>('acme-saas');
  const [files, setFiles] = useState<Array<{ path: string; name: string; size: number; lines: number }>>([]);
  const [selectedFile, setSelectedFile] = useState<string>('pricing-plans.md');

  // Terminal tool runner state
  const [activeTool, setActiveTool] = useState<'ls' | 'cat' | 'grep' | 'search'>('cat');
  const [startLine, setStartLine] = useState<number>(1);
  const [endLine, setEndLine] = useState<number>(15);
  const [searchQuery, setSearchQuery] = useState<string>('refund');
  const [toolResult, setToolResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // New doc upload state
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const fetchFiles = async () => {
    try {
      const res = await fetch(`/api/documents?workspaceId=${workspaceId}`);
      const data = await res.json();
      if (data.success && data.files) {
        setFiles(data.files);
        if (data.files.length > 0 && !selectedFile) {
          setSelectedFile(data.files[0].name);
        }
      }
    } catch {}
  };

  useEffect(() => {
    fetchFiles();
  }, [workspaceId]);

  const runVfsAction = async (action: 'ls' | 'cat' | 'grep' | 'search') => {
    setIsLoading(true);
    setToolResult(null);

    let params: any = {};
    if (action === 'ls') {
      params = { path: '/' };
    } else if (action === 'cat') {
      params = { path: `/${selectedFile}`, startLine, endLine };
    } else if (action === 'grep') {
      params = { pattern: searchQuery };
    } else if (action === 'search') {
      params = { query: searchQuery, topK: 3 };
    }

    try {
      const res = await fetch('/api/vfs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceId, action, params }),
      });
      const data = await res.json();
      setToolResult(data);
    } catch (err: any) {
      setToolResult({ success: false, error: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName || !newFileContent) return;
    setIsLoading(true);
    setUploadStatus(null);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          fileName: newFileName,
          content: newFileContent,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUploadStatus(`Mounted ${newFileName} into VFS. Indexed ${data.chunkCount} vector chunks.`);
        setNewFileName('');
        setNewFileContent('');
        fetchFiles();
      }
    } catch (err: any) {
      setUploadStatus(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/"
              className="text-xs font-mono text-zinc-400 hover:text-zinc-200 transition inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Dashboard
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-400" />
            Admin Live VFS Inspector
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Live in-memory file system explorer and micro-terminal execution playground (<code className="text-zinc-300 font-mono">cat</code>, <code className="text-zinc-300 font-mono">grep</code>, <code className="text-zinc-300 font-mono">ls</code>).
          </p>
        </div>

        {/* Workspace Switcher */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-zinc-500 uppercase">Tenant:</span>
          <select
            value={workspaceId}
            onChange={(e) => setWorkspaceId(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="acme-saas">Acme Cloud SaaS</option>
            <option value="cryptodex">CryptoDex Exchange</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: VFS Mounted File List */}
        <div className="border border-zinc-800/80 rounded-xl p-5 bg-zinc-950/60 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-xs uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-emerald-400" />
              Mounted Files ({files.length})
            </span>
            <button
              onClick={() => runVfsAction('ls')}
              className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-mono transition"
            >
              run ls(/)
            </button>
          </div>

          <div className="space-y-1.5">
            {files.map((file) => {
              const isSelected = selectedFile === file.name;
              return (
                <div
                  key={file.name}
                  onClick={() => {
                    setSelectedFile(file.name);
                    setActiveTool('cat');
                  }}
                  className={`p-3 rounded-lg border text-xs cursor-pointer transition ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-950/20 text-emerald-300'
                      : 'border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="font-medium font-mono text-zinc-200">{file.name}</div>
                  <div className="text-[10px] text-zinc-500 font-mono mt-1 flex items-center justify-between">
                    <span>{file.lines} lines</span>
                    <span>{(file.size / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* New Document Uploader Form */}
          <div className="pt-4 border-t border-zinc-800/60 space-y-3">
            <div className="text-xs font-semibold text-zinc-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-indigo-400" />
              Mount New Document
            </div>

            <form onSubmit={handleUploadDoc} className="space-y-2">
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="filename.md"
                className="w-full bg-zinc-900 border border-zinc-700/80 rounded px-2.5 py-1.5 text-xs text-zinc-200 font-mono placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <textarea
                value={newFileContent}
                onChange={(e) => setNewFileContent(e.target.value)}
                rows={3}
                placeholder="# Policy Title&#10;Write markdown terms here..."
                className="w-full bg-zinc-900 border border-zinc-700/80 rounded px-2.5 py-1.5 text-xs text-zinc-200 font-mono placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={isLoading || !newFileName || !newFileContent}
                className="w-full py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs transition"
              >
                Mount into VFS
              </button>
              {uploadStatus && (
                <div className="text-[11px] font-mono text-emerald-400 pt-1">{uploadStatus}</div>
              )}
            </form>
          </div>
        </div>

        {/* Right Columns: Micro Terminal Inspector Playground */}
        <div className="lg:col-span-2 space-y-4">
          <div className="border border-zinc-800/80 rounded-xl p-5 bg-zinc-950/60 shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/60 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-xs uppercase tracking-wider text-zinc-200 font-mono">
                  Micro-Terminal Tool Playground
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono">
                {(['cat', 'grep', 'search', 'ls'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setActiveTool(t);
                      runVfsAction(t);
                    }}
                    className={`px-2.5 py-1 rounded text-xs transition ${
                      activeTool === t
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold'
                        : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                    }`}
                  >
                    {t}()
                  </button>
                ))}
              </div>
            </div>

            {/* Tool Controls */}
            {activeTool === 'cat' && (
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-zinc-500">File: /{selectedFile}</span>
                <span className="text-zinc-500">Start Line:</span>
                <input
                  type="number"
                  value={startLine}
                  onChange={(e) => setStartLine(parseInt(e.target.value) || 1)}
                  className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-zinc-200"
                />
                <span className="text-zinc-500">End Line:</span>
                <input
                  type="number"
                  value={endLine}
                  onChange={(e) => setEndLine(parseInt(e.target.value) || 15)}
                  className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-zinc-200"
                />
                <button
                  onClick={() => runVfsAction('cat')}
                  disabled={isLoading}
                  className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
                >
                  Execute cat()
                </button>
              </div>
            )}

            {(activeTool === 'grep' || activeTool === 'search') && (
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-zinc-500">{activeTool === 'grep' ? 'Regex Pattern:' : 'Vector Query:'}</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-1 text-zinc-200"
                />
                <button
                  onClick={() => runVfsAction(activeTool)}
                  disabled={isLoading}
                  className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
                >
                  Run {activeTool}()
                </button>
              </div>
            )}

            {/* Results Terminal Display */}
            <div className="border border-zinc-800 rounded-lg overflow-hidden bg-[#06070a] font-mono text-xs min-h-[320px] flex flex-col">
              <div className="px-3 py-1.5 bg-zinc-900/60 border-b border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
                <span>Output Console</span>
                {isLoading && (
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Executing...
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 overflow-x-auto text-[11px] leading-relaxed text-zinc-300">
                {toolResult ? (
                  activeTool === 'cat' && toolResult.lines ? (
                    <div className="space-y-0.5">
                      {toolResult.lines.map((l: any) => (
                        <div key={l.line} className="flex gap-3 hover:bg-zinc-900/50">
                          <span className="text-zinc-600 select-none w-8 text-right shrink-0">{l.line}</span>
                          <span className="text-zinc-200">{l.text}</span>
                        </div>
                      ))}
                    </div>
                  ) : activeTool === 'grep' && toolResult.matches ? (
                    <div className="space-y-1">
                      <div className="text-emerald-400 pb-1 border-b border-zinc-800">
                        Pattern matched {toolResult.totalMatches} lines in {toolResult.filesMatched} files.
                      </div>
                      {toolResult.matches.map((m: any, idx: number) => (
                        <div key={idx} className="flex gap-2 text-zinc-300">
                          <span className="text-indigo-400 shrink-0">{m.file}#L{m.line}:</span>
                          <span className="text-zinc-200">{m.content}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <pre className="text-zinc-300">{JSON.stringify(toolResult, null, 2)}</pre>
                  )
                ) : (
                  <div className="text-zinc-600 italic">Click an action above to execute in-memory VFS tools.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

