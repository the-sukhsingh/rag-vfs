import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  FileText,
  Upload,
  Layers,
  ArrowLeft,
  Loader2,
  FileCode2,
  Terminal,
  Trash2,
  Check,
  Eye,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export const Route = createFileRoute('/documents')({
  component: DocumentsPage,
});

interface DocFile {
  id?: string;
  name: string;
  content?: string;
  sizeBytes?: number;
  lineCount?: number;
}

function DocumentsPage() {
  const [documents, setDocuments] = useState<DocFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('pricing-plans.md');
  const [viewingContent, setViewingContent] = useState<string | null>(null);

  // Micro-terminal playground state
  const [activeTool, setActiveTool] = useState<'cat' | 'grep' | 'search' | 'ls'>('cat');
  const [startLine, setStartLine] = useState<number>(1);
  const [endLine, setEndLine] = useState<number>(15);
  const [searchQuery, setSearchQuery] = useState<string>('refund');
  const [toolResult, setToolResult] = useState<any>(null);
  const [isToolLoading, setIsToolLoading] = useState<boolean>(false);

  // Upload state
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const fetchDocuments = async () => {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success && data.documents) {
        setDocuments(data.documents);
        if (data.documents.length > 0 && !selectedFile) {
          setSelectedFile(data.documents[0].name);
        }
      }
    } catch {}
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const runVfsAction = async (action: 'ls' | 'cat' | 'grep' | 'search') => {
    setIsToolLoading(true);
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
        body: JSON.stringify({ workspaceId: 'acme-saas', action, params }),
      });
      const data = await res.json();
      setToolResult(data);
    } catch (err: any) {
      setToolResult({ success: false, error: err.message });
    } finally {
      setIsToolLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim() || !newFileContent.trim()) {
      toast.error('Please provide both file name and document content.');
      return;
    }

    setIsUploading(true);
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newFileName.endsWith('.md') ? newFileName : `${newFileName}.md`,
          content: newFileContent,
          fileType: 'text/markdown',
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(`Mounted "${newFileName}" into VFS knowledge store!`);
        setNewFileName('');
        setNewFileContent('');
        fetchDocuments();
      } else {
        toast.error(data.error || 'Failed to upload document');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (docId?: string, docName?: string) => {
    if (!docId) return;
    try {
      const res = await fetch(`/api/documents?id=${docId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success(`Removed "${docName}" from VFS.`);
        fetchDocuments();
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-500" />
            Knowledge Documents Repository
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Upload policies, FAQs, and API specs. Documents are dynamically mounted into isolated in-memory VFS sandboxes for zero-hallucination line verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs border-emerald-500/40 text-emerald-400">
            {documents.length} Mounted Files
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Mounted Files & Upload */}
        <div className="space-y-6">
          <Card className="border-border shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-emerald-500" />
                Mounted Files ({documents.length})
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => runVfsAction('ls')}
                className="h-6 px-2 text-[10px] font-mono"
              >
                run ls(/)
              </Button>
            </div>

            <div className="space-y-2">
              {documents.map((doc) => {
                const isSelected = selectedFile === doc.name;
                return (
                  <div
                    key={doc.name}
                    className={`p-3 rounded-lg border text-xs transition flex items-center justify-between ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-950/20 text-emerald-300'
                        : 'border-border bg-muted/40 text-muted-foreground hover:border-border/80 hover:text-foreground'
                    }`}
                  >
                    <div
                      className="cursor-pointer flex-1"
                      onClick={() => {
                        setSelectedFile(doc.name);
                        setViewingContent(doc.content || null);
                      }}
                    >
                      <div className="font-medium font-mono text-foreground flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                        {doc.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {doc.lineCount || 10} lines •{' '}
                        {doc.sizeBytes ? (doc.sizeBytes / 1024).toFixed(1) : '0.5'} KB
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {doc.content && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setViewingContent(doc.content || null)}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          title="View content"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      {doc.id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(doc.id, doc.name)}
                          className="h-7 w-7 text-muted-foreground hover:text-rose-400"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* New Document Uploader Form */}
          <Card className="border-border shadow-sm p-5 space-y-3">
            <div className="text-xs font-semibold text-foreground uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-indigo-400" />
              Mount New Document
            </div>

            <form onSubmit={handleUpload} className="space-y-3">
              <Input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="refund-policy.md"
                className="text-xs font-mono"
              />
              <Textarea
                value={newFileContent}
                onChange={(e) => setNewFileContent(e.target.value)}
                rows={5}
                placeholder="# Policy Name&#10;Write markdown terms and SLA clauses here..."
                className="text-xs font-mono"
              />
              <Button
                type="submit"
                disabled={isUploading || !newFileName || !newFileContent}
                className="w-full text-xs font-mono gap-1.5"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Mounting into VFS...
                  </>
                ) : (
                  <>Mount into VFS</>
                )}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Columns: Micro Terminal Inspector Playground */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-border shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono">
                  Micro-Terminal VFS Playground
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono">
                {(['cat', 'grep', 'search', 'ls'] as const).map((t) => (
                  <Button
                    key={t}
                    variant={activeTool === t ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setActiveTool(t);
                      runVfsAction(t);
                    }}
                    className="h-7 text-xs font-mono"
                  >
                    {t}()
                  </Button>
                ))}
              </div>
            </div>

            {/* Tool Controls */}
            {activeTool === 'cat' && (
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="text-muted-foreground">Target: /{selectedFile}</span>
                <span className="text-muted-foreground">Start:</span>
                <Input
                  type="number"
                  value={startLine}
                  onChange={(e) => setStartLine(parseInt(e.target.value) || 1)}
                  className="w-16 h-7 text-xs"
                />
                <span className="text-muted-foreground">End:</span>
                <Input
                  type="number"
                  value={endLine}
                  onChange={(e) => setEndLine(parseInt(e.target.value) || 15)}
                  className="w-16 h-7 text-xs"
                />
                <Button
                  size="sm"
                  onClick={() => runVfsAction('cat')}
                  disabled={isToolLoading}
                  className="h-7 text-xs font-mono"
                >
                  Execute cat()
                </Button>
              </div>
            )}

            {(activeTool === 'grep' || activeTool === 'search') && (
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-muted-foreground">
                  {activeTool === 'grep' ? 'Regex Pattern:' : 'Vector Query:'}
                </span>
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 h-7 text-xs"
                />
                <Button
                  size="sm"
                  onClick={() => runVfsAction(activeTool)}
                  disabled={isToolLoading}
                  className="h-7 text-xs font-mono"
                >
                  Run {activeTool}()
                </Button>
              </div>
            )}

            {/* Terminal Console Display */}
            <div className="border border-border rounded-lg overflow-hidden bg-zinc-950 text-zinc-100 dark:bg-black dark:text-zinc-200 font-mono text-xs min-h-[380px] flex flex-col">
              <div className="px-3 py-1.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
                <span>VFS Sandbox Console Output</span>
                {isToolLoading && (
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Executing against VFS...
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 overflow-x-auto text-[11px] leading-relaxed text-zinc-300">
                {toolResult ? (
                  activeTool === 'cat' && toolResult.lines ? (
                    <div className="space-y-0.5">
                      {toolResult.lines.map((l: any) => (
                        <div key={l.line} className="flex gap-3 hover:bg-zinc-900/60 py-0.5">
                          <span className="text-zinc-600 select-none w-8 text-right shrink-0">
                            {l.line}
                          </span>
                          <span className="text-zinc-200">{l.text}</span>
                        </div>
                      ))}
                    </div>
                  ) : activeTool === 'grep' && toolResult.matches ? (
                    <div className="space-y-1">
                      <div className="text-emerald-400 pb-1 border-b border-zinc-800">
                        Regex matched {toolResult.totalMatches} lines across{' '}
                        {toolResult.filesMatched} files:
                      </div>
                      {toolResult.matches.map((m: any, idx: number) => (
                        <div key={idx} className="flex gap-2 text-zinc-300">
                          <span className="text-indigo-400 shrink-0">
                            {m.file}#L{m.line}:
                          </span>
                          <span className="text-zinc-200">{m.content}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <pre className="text-zinc-300">{JSON.stringify(toolResult, null, 2)}</pre>
                  )
                ) : (
                  <div className="text-zinc-600 italic">
                    Click an action above to inspect live in-memory VFS files with micro-terminal tools.
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
