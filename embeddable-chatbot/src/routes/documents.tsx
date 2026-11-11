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
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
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
  const [viewingDoc, setViewingDoc] = useState<DocFile | null>(null);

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
    <TooltipProvider>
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
            <Card className="border-border shadow-sm">
              <CardHeader className="p-5 pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-emerald-500" />
                    <CardTitle className="text-xs font-semibold uppercase tracking-wider font-mono">
                      Mounted Files ({documents.length})
                    </CardTitle>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveTool('ls');
                      runVfsAction('ls');
                    }}
                    className="h-6 px-2 text-[10px] font-mono"
                  >
                    run ls(/)
                  </Button>
                </div>
                <CardDescription className="text-[11px] text-muted-foreground">
                  Click a file to target it in the micro-terminal.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 pt-0">
                <ScrollArea className="max-h-64 pr-2">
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
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setViewingDoc(doc)}
                                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top">
                                <span className="text-xs">Inspect Document</span>
                              </TooltipContent>
                            </Tooltip>

                            {doc.id && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(doc.id, doc.name)}
                                    className="h-7 w-7 text-muted-foreground hover:text-rose-400"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <span className="text-xs">Delete Document</span>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* New Document Uploader Form */}
            <Card className="border-border shadow-sm">
              <CardHeader className="p-5 pb-3">
                <div className="flex items-center gap-2">
                  <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider font-mono">
                    Mount New Document
                  </CardTitle>
                </div>
                <CardDescription className="text-[11px] text-muted-foreground">
                  Mount custom markdown files into VFS knowledge memory.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 pt-0">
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
              </CardContent>
            </Card>
          </div>

          {/* Right Columns: Micro Terminal Inspector Playground */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="border-border shadow-sm">
              <CardHeader className="p-5 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-500" />
                    <CardTitle className="text-xs font-semibold uppercase tracking-wider font-mono">
                      Micro-Terminal VFS Playground
                    </CardTitle>
                  </div>

                  <Tabs
                    value={activeTool}
                    onValueChange={(val) => {
                      const t = val as 'cat' | 'grep' | 'search' | 'ls';
                      setActiveTool(t);
                      runVfsAction(t);
                    }}
                  >
                    <TabsList className="h-8">
                      <TabsTrigger value="cat" className="text-xs font-mono h-6 px-2.5">
                        cat()
                      </TabsTrigger>
                      <TabsTrigger value="grep" className="text-xs font-mono h-6 px-2.5">
                        grep()
                      </TabsTrigger>
                      <TabsTrigger value="search" className="text-xs font-mono h-6 px-2.5">
                        search()
                      </TabsTrigger>
                      <TabsTrigger value="ls" className="text-xs font-mono h-6 px-2.5">
                        ls()
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <CardDescription className="text-[11px] text-muted-foreground pt-1">
                  Inspect simulated VFS commands executed during agent reasoning.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 pt-0 space-y-4">
                {/* Tool Controls */}
                {activeTool === 'cat' && (
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs p-3 rounded-lg bg-muted/30 border border-border">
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
                  <div className="flex items-center gap-3 font-mono text-xs p-3 rounded-lg bg-muted/30 border border-border">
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
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      VFS Sandbox Console Output
                    </span>
                    {isToolLoading && (
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Executing against VFS...
                      </span>
                    )}
                  </div>

                  <ScrollArea className="flex-1 max-h-[360px] p-4 text-[11px] leading-relaxed text-zinc-300">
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
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Document Inspection Dialog */}
        <Dialog open={!!viewingDoc} onOpenChange={(open) => !open && setViewingDoc(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
            <DialogHeader>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-500" />
                <DialogTitle className="font-mono text-sm">{viewingDoc?.name}</DialogTitle>
              </div>
              <DialogDescription className="text-xs font-mono">
                {viewingDoc?.lineCount || 10} lines • {viewingDoc?.sizeBytes ? (viewingDoc.sizeBytes / 1024).toFixed(1) : '0.5'} KB • text/markdown
              </DialogDescription>
            </DialogHeader>
            <Separator />
            <ScrollArea className="flex-1 max-h-[60vh] p-4 rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black font-mono text-xs">
              <pre className="whitespace-pre-wrap">{viewingDoc?.content || 'No content available.'}</pre>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
