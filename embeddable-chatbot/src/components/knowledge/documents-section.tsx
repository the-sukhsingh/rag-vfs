import { authFetch } from '@/lib/auth/auth-fetch';
import { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  Eye,
  Terminal,
  Loader2,
  Plus,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface DocFile {
  id?: string;
  name: string;
  content?: string;
  sizeBytes?: number;
  lineCount?: number;
}

export function DocumentsSection() {
  const [documents, setDocuments] = useState<DocFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('pricing-plans.md');
  const [viewingDoc, setViewingDoc] = useState<DocFile | null>(null);

  // Micro-terminal playground state
  const [activeTool, setActiveTool] = useState<'cat' | 'grep' | 'search' | 'ls'>('cat');
  const [startLine, setStartLine] = useState<number>(1);
  const [endLine, setEndLine] = useState<number>(15);
  const [searchQuery, setSearchQuery] = useState<string>('refund');
  const [toolResult, setToolResult] = useState<any>(null);
  const [isToolLoading, setIsToolLoading] = useState<boolean>(false);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const fetchDocuments = async () => {
    try {
      const res = await authFetch('/api/documents');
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
    if (!newFileName.trim() || (!pdfFile && !newFileContent.trim())) {
      return;
    }

    setIsUploading(true);
    try {
      let res: Response;
      if (pdfFile) {
        // Server extracts the PDF text and indexes it.
        const form = new FormData();
        form.append('file', pdfFile);
        form.append('name', newFileName);
        res = await authFetch('/api/documents', { method: 'POST', body: form });
      } else {
        res = await authFetch('/api/documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newFileName.endsWith('.md') ? newFileName : `${newFileName}.md`,
            content: newFileContent,
            fileType: 'text/markdown',
          }),
        });
      }

      const data = await res.json();
      if (data.success) {
        setNewFileName('');
        setNewFileContent('');
        setPdfFile(null);
        setIsUploadOpen(false);
        fetchDocuments();
      } else {
      }
    } catch (err: any) {
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (docId?: string, docName?: string) => {
    if (!docId) return;
    try {
      const res = await authFetch(`/api/documents?id=${docId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      }
    } catch (err: any) {
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Documents Repository
          </h2>
          <p className="text-xs text-muted-foreground">
            {documents.length} markdown documents mounted into in-memory VFS sandboxes.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setIsUploadOpen(true)}
          className="h-8 text-xs font-medium gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Mount Document
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Document List */}
        <div className="space-y-2 md:col-span-1">
          <div className="text-xs font-medium text-foreground mb-1">Mounted Files</div>
          <ScrollArea className="h-[420px] rounded-lg bg-muted/20 p-2">
            <div className="space-y-1.5">
              {documents.map((doc) => {
                const isSelected = selectedFile === doc.name;
                return (
                  <div
                    key={doc.name}
                    className={`p-2.5 rounded-md text-xs transition flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-muted text-foreground font-medium'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    }`}
                    onClick={() => setSelectedFile(doc.name)}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate font-mono">{doc.name}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setViewingDoc(doc)}
                        className="h-6 w-6 text-muted-foreground hover:text-foreground"
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                      {doc.id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(doc.id, doc.name)}
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Micro-terminal inspector */}
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium text-foreground flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              <span>Sandbox Inspector ({selectedFile})</span>
            </div>

            <Tabs
              value={activeTool}
              onValueChange={(val) => {
                const t = val as 'cat' | 'grep' | 'search' | 'ls';
                setActiveTool(t);
                runVfsAction(t);
              }}
            >
              <TabsList className="bg-transparent p-0 gap-1 h-7">
                {(['cat', 'grep', 'search', 'ls'] as const).map((t) => (
                  <TabsTrigger
                    key={t}
                    value={t}
                    className="text-xs font-mono h-6 px-2.5 data-[state=active]:bg-muted data-[state=active]:shadow-none"
                  >
                    {t}()
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Action inputs */}
          {activeTool === 'cat' && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-muted-foreground">Lines:</span>
              <Input
                type="number"
                value={startLine}
                onChange={(e) => setStartLine(parseInt(e.target.value) || 1)}
                className="w-16 h-7 text-xs"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="number"
                value={endLine}
                onChange={(e) => setEndLine(parseInt(e.target.value) || 15)}
                className="w-16 h-7 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => runVfsAction('cat')}
                disabled={isToolLoading}
                className="h-7 text-xs"
              >
                Inspect
              </Button>
            </div>
          )}

          {(activeTool === 'grep' || activeTool === 'search') && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTool === 'grep' ? 'Regex pattern...' : 'Vector search query...'}
                className="flex-1 h-7 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => runVfsAction(activeTool)}
                disabled={isToolLoading}
                className="h-7 text-xs"
              >
                Execute
              </Button>
            </div>
          )}

          {/* Console output */}
          <div className="rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black font-mono text-xs overflow-hidden h-[340px] flex flex-col">
            <div className="px-3 py-1.5 border-b border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
              <span>VFS Console Output</span>
              {isToolLoading && (
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Running against sandbox...
                </span>
              )}
            </div>

            <ScrollArea className="flex-1 p-3 text-[11px] leading-relaxed">
              {toolResult ? (
                activeTool === 'cat' && toolResult.lines ? (
                  <div className="space-y-0.5">
                    {toolResult.lines.map((l: any) => (
                      <div key={l.line} className="flex gap-3 py-0.5">
                        <span className="text-zinc-600 select-none w-8 text-right shrink-0">
                          {l.line}
                        </span>
                        <span className="text-zinc-200">{l.text}</span>
                      </div>
                    ))}
                  </div>
                ) : activeTool === 'grep' && toolResult.matches ? (
                  <div className="space-y-1">
                    <div className="text-zinc-400 pb-1 border-b border-zinc-800">
                      Matches ({toolResult.totalMatches} lines):
                    </div>
                    {toolResult.matches.map((m: any, idx: number) => (
                      <div key={idx} className="flex gap-2">
                        <span className="text-zinc-500 shrink-0">
                          {m.file}#L{m.line}:
                        </span>
                        <span>{m.content}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre>{JSON.stringify(toolResult, null, 2)}</pre>
                )
              ) : (
                <div className="text-zinc-600 italic">
                  Select a tool above to inspect live document lines.
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">Mount Document</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-3 pt-2">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">File Name</label>
              <Input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="refund-policy.md"
                className="text-xs font-mono h-8"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">
                Upload file (PDF or text)
              </label>
              <Input
                type="file"
                accept=".pdf,application/pdf,.md,.txt,.json,.csv"
                className="text-xs h-8"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setNewFileName(file.name);
                  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
                    setPdfFile(file);
                    setNewFileContent('');
                  } else {
                    setPdfFile(null);
                    setNewFileContent(await file.text());
                  }
                }}
              />
            </div>
            {pdfFile ? (
              <p className="text-xs text-muted-foreground">
                Text will be extracted from <span className="font-mono">{pdfFile.name}</span> and indexed on upload.
              </p>
            ) : (
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Markdown Content</label>
                <Textarea
                  value={newFileContent}
                  onChange={(e) => setNewFileContent(e.target.value)}
                  rows={8}
                  placeholder="# Policy Clauses&#10;Write terms here..."
                  className="text-xs font-mono"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsUploadOpen(false)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isUploading || !newFileName || (!pdfFile && !newFileContent)}
                className="text-xs h-8"
              >
                {isUploading ? 'Mounting...' : 'Mount into VFS'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Inspect Document Dialog */}
      <Dialog open={!!viewingDoc} onOpenChange={(open) => !open && setViewingDoc(null)}>
        <DialogContent className="max-w-xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-xs font-mono">{viewingDoc?.name}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 max-h-[60vh] p-3 rounded-md bg-zinc-950 text-zinc-200 dark:bg-black font-mono text-xs">
            <pre className="whitespace-pre-wrap">{viewingDoc?.content || 'No content.'}</pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

