/**
 * Virtual File System (VFS)
 * In-Memory Isolated Filesystem for Micro-Terminal Execution (ls, cat, grep, stat)
 */

import type {
  VFSNode,
  VirtualFile,
  VirtualDirectory,
  LsResult,
  LsEntry,
  GrepResult,
  GrepMatch,
  CatResult,
  StatResult,
  FindOptions,
  FindResult,
  FindMatch,
  HeadResult,
  TailResult,
  WcResult,
  TreeOptions,
  TreeResult,
  FileInfoResult,
  DiffResult,
  DuResult,
  ExecCommandResult,
} from './types';

export class VirtualFileSystem {
  private root: VirtualDirectory;
  private cwd: string = '/';

  constructor() {
    this.root = this.createDirectoryNode('/', '');
  }

  /**
   * Returns current working directory
   */
  public pwd(): string {
    return this.cwd;
  }

  /**
   * Changes current working directory
   */
  public cd(targetPath: string): string {
    const resolved = this.resolvePath(targetPath);
    const node = this.getNode(resolved);
    if (!node) {
      throw new Error(`cd: ${targetPath}: No such file or directory`);
    }
    if (!node.isDir) {
      throw new Error(`cd: ${targetPath}: Not a directory`);
    }
    this.cwd = resolved;
    return this.cwd;
  }

  /**
   * Resolves relative path against current working directory
   */
  public resolvePath(rawPath: string): string {
    if (!rawPath || rawPath.trim() === '' || rawPath === '.') {
      return this.cwd;
    }
    let p = rawPath.replace(/\\/g, '/').trim();
    if (!p.startsWith('/')) {
      p = this.cwd === '/' ? `/${p}` : `${this.cwd}/${p}`;
    }

    const segments = p.split('/').filter(Boolean);
    const stack: string[] = [];
    for (const seg of segments) {
      if (seg === '.') continue;
      if (seg === '..') {
        stack.pop();
      } else {
        stack.push(seg);
      }
    }
    return '/' + stack.join('/');
  }

  /**
   * Normalizes a virtual path to standard POSIX style without trailing slashes
   */
  public normalizePath(rawPath: string): string {
    if (!rawPath || rawPath.trim() === '' || rawPath === '.') {
      return '/';
    }
    let p = rawPath.replace(/\\/g, '/').trim();
    if (!p.startsWith('/')) {
      p = '/' + p;
    }
    // Remove duplicate slashes
    p = p.replace(/\/+/g, '/');
    if (p.length > 1 && p.endsWith('/')) {
      p = p.slice(0, -1);
    }
    return p;
  }

  private createDirectoryNode(path: string, name: string): VirtualDirectory {
    return {
      path,
      name,
      isDir: true,
      size: 0,
      lineCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      children: new Map<string, VFSNode>(),
    };
  }

  private createFileNode(path: string, name: string, content: string): VirtualFile {
    const lines = content.split(/\r?\n/);
    return {
      path,
      name,
      isDir: false,
      content,
      lines,
      size: Buffer.byteLength(content, 'utf8'),
      lineCount: lines.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  }

  /**
   * Mount a set of files into the in-memory VFS
   */
  public mount(basePath: string, files: Record<string, string> | Map<string, string>): void {
    const entries = files instanceof Map ? files.entries() : Object.entries(files);
    for (const [relPath, content] of entries) {
      const fullPath = this.normalizePath(
        basePath === '/' ? `/${relPath}` : `${basePath}/${relPath}`
      );
      this.writeFile(fullPath, content);
    }
  }

  /**
   * Writes or updates a file in the VFS, automatically creating parent directories
   */
  public writeFile(filePath: string, content: string): VirtualFile {
    const normalized = this.normalizePath(filePath);
    const segments = normalized.split('/').filter(Boolean);
    const fileName = segments.pop();

    if (!fileName) {
      throw new Error(`Invalid file path: ${filePath}`);
    }

    let currentDir = this.root;
    let currentPath = '';

    for (const segment of segments) {
      currentPath += '/' + segment;
      let nextNode = currentDir.children.get(segment);
      if (!nextNode) {
        nextNode = this.createDirectoryNode(currentPath, segment);
        currentDir.children.set(segment, nextNode);
      } else if (!nextNode.isDir) {
        throw new Error(`Cannot create directory '${segment}' in '${currentPath}': file exists`);
      }
      currentDir = nextNode as VirtualDirectory;
    }

    const fileNode = this.createFileNode(normalized, fileName, content);
    currentDir.children.set(fileName, fileNode);
    return fileNode;
  }

  /**
   * Read raw string content of a file
   */
  public readFile(filePath: string): string {
    const node = this.getNode(filePath);
    if (!node) {
      throw new Error(`File not found: ${filePath}`);
    }
    if (node.isDir) {
      throw new Error(`Path is a directory: ${filePath}`);
    }
    return (node as VirtualFile).content;
  }

  /**
   * Checks if a file or directory exists
   */
  public exists(targetPath: string): boolean {
    return this.getNode(targetPath) !== null;
  }

  /**
   * Inspect file stats
   */
  public stat(targetPath: string): StatResult {
    const node = this.getNode(targetPath);
    if (!node) {
      return { exists: false, path: targetPath };
    }
    return {
      exists: true,
      path: node.path,
      isDir: node.isDir,
      size: node.size,
      lineCount: node.lineCount,
    };
  }

  /**
   * Terminal Primitive: ls(path)
   * Explores directory structure and returns filtered file maps
   */
  public ls(dirPath: string = '/', options: { recursive?: boolean; maxDepth?: number } = {}): LsResult {
    const normalized = this.normalizePath(dirPath);
    const node = this.getNode(normalized);

    if (!node) {
      throw new Error(`No such file or directory: ${dirPath}`);
    }

    if (!node.isDir) {
      const file = node as VirtualFile;
      return {
        currentPath: normalized,
        entries: [
          {
            path: file.path,
            name: file.name,
            isDir: false,
            size: file.size,
            lineCount: file.lineCount,
          },
        ],
        totalFiles: 1,
        totalDirectories: 0,
        totalSize: file.size,
      };
    }

    const entries: LsEntry[] = [];
    let totalFiles = 0;
    let totalDirectories = 0;
    let totalSize = 0;

    const traverse = (dir: VirtualDirectory, currentDepth: number) => {
      for (const child of dir.children.values()) {
        if (child.isDir) {
          totalDirectories++;
          entries.push({
            path: child.path,
            name: child.name,
            isDir: true,
            size: 0,
            lineCount: 0,
          });
          if (options.recursive && (!options.maxDepth || currentDepth < options.maxDepth)) {
            traverse(child as VirtualDirectory, currentDepth + 1);
          }
        } else {
          totalFiles++;
          totalSize += child.size;
          entries.push({
            path: child.path,
            name: child.name,
            isDir: false,
            size: child.size,
            lineCount: child.lineCount,
          });
        }
      }
    };

    traverse(node as VirtualDirectory, 1);

    entries.sort((a, b) => {
      if (a.isDir && !b.isDir) return -1;
      if (!a.isDir && b.isDir) return 1;
      return a.path.localeCompare(b.path);
    });

    return {
      currentPath: normalized,
      entries,
      totalFiles,
      totalDirectories,
      totalSize,
    };
  }

  /**
   * Terminal Primitive: cat(filepath, start_line, end_line)
   * Inspects exact line ranges without flooding context windows
   */
  public cat(filePath: string, startLine?: number, endLine?: number): CatResult {
    const normalized = this.normalizePath(filePath);
    const node = this.getNode(normalized);

    if (!node) {
      throw new Error(`File not found: ${filePath}`);
    }
    if (node.isDir) {
      throw new Error(`Cannot 'cat' directory: ${filePath}`);
    }

    const file = node as VirtualFile;
    const totalLines = file.lines.length;

    const start = Math.max(1, startLine ?? 1);
    const end = Math.min(totalLines, endLine ?? totalLines);

    if (start > totalLines) {
      return {
        file: normalized,
        totalLines,
        startLine: start,
        endLine: end,
        content: '',
        numberedLines: [],
      };
    }

    const selectedLines = file.lines.slice(start - 1, end);
    const numberedLines = selectedLines.map((text, idx) => ({
      line: start + idx,
      text,
    }));

    return {
      file: normalized,
      totalLines,
      startLine: start,
      endLine: Math.max(start, end),
      content: selectedLines.join('\n'),
      numberedLines,
    };
  }

  /**
   * Terminal Primitive: grep(pattern, directory)
   * Runs ultra-fast regex line matching across file trees
   */
  public grep(
    pattern: string | RegExp,
    options: { path?: string; ignoreCase?: boolean; maxResults?: number } = {}
  ): GrepResult {
    const targetPath = this.normalizePath(options.path || '/');
    const node = this.getNode(targetPath);

    if (!node) {
      throw new Error(`Search path not found: ${targetPath}`);
    }

    let regex: RegExp;
    if (pattern instanceof RegExp) {
      regex = pattern;
    } else {
      const flags = options.ignoreCase ? 'i' : '';
      regex = new RegExp(pattern, flags);
    }

    const matches: GrepMatch[] = [];
    const matchedFilesSet = new Set<string>();
    const max = options.maxResults || 500;

    const searchFile = (file: VirtualFile) => {
      for (let i = 0; i < file.lines.length; i++) {
        if (matches.length >= max) break;
        const lineText = file.lines[i];
        if (regex.test(lineText)) {
          matches.push({
            file: file.path,
            line: i + 1,
            content: lineText,
            matchSnippet: lineText.trim(),
          });
          matchedFilesSet.add(file.path);
        }
      }
    };

    const traverse = (n: VFSNode) => {
      if (matches.length >= max) return;
      if (!n.isDir) {
        searchFile(n as VirtualFile);
      } else {
        for (const child of (n as VirtualDirectory).children.values()) {
          traverse(child);
        }
      }
    };

    traverse(node);

    return {
      pattern: pattern.toString(),
      matches,
      totalMatches: matches.length,
      filesMatched: matchedFilesSet.size,
    };
  }

  /**
   * Returns a flat array of all virtual files
   */
  public getAllFiles(): VirtualFile[] {
    const files: VirtualFile[] = [];
    const traverse = (node: VFSNode) => {
      if (!node.isDir) {
        files.push(node as VirtualFile);
      } else {
        for (const child of (node as VirtualDirectory).children.values()) {
          traverse(child);
        }
      }
    };
    traverse(this.root);
    return files;
  }

  /**
   * Terminal Primitive: head(filepath, lineCount)
   * Reads first N lines of a file
   */
  public head(filePath: string, lineCount: number = 10): HeadResult {
    const normalized = this.resolvePath(filePath);
    const node = this.getNode(normalized);
    if (!node) throw new Error(`head: cannot open '${filePath}': No such file`);
    if (node.isDir) throw new Error(`head: error reading '${filePath}': Is a directory`);
    const file = node as VirtualFile;
    const lines = file.lines.slice(0, Math.max(0, lineCount));
    return {
      file: normalized,
      totalLines: file.lineCount,
      lineCount: lines.length,
      lines,
      content: lines.join('\n'),
    };
  }

  /**
   * Terminal Primitive: tail(filepath, lineCount)
   * Reads last N lines of a file
   */
  public tail(filePath: string, lineCount: number = 10): TailResult {
    const normalized = this.resolvePath(filePath);
    const node = this.getNode(normalized);
    if (!node) throw new Error(`tail: cannot open '${filePath}': No such file`);
    if (node.isDir) throw new Error(`tail: error reading '${filePath}': Is a directory`);
    const file = node as VirtualFile;
    const count = Math.max(0, lineCount);
    const startIdx = Math.max(0, file.lines.length - count);
    const lines = file.lines.slice(startIdx);
    return {
      file: normalized,
      totalLines: file.lineCount,
      lineCount: lines.length,
      lines,
      content: lines.join('\n'),
    };
  }

  /**
   * Terminal Primitive: wc(filepath)
   * Word, line, and byte count of file
   */
  public wc(filePath: string): WcResult {
    const normalized = this.resolvePath(filePath);
    const node = this.getNode(normalized);
    if (!node) throw new Error(`wc: '${filePath}': No such file or directory`);
    if (node.isDir) throw new Error(`wc: '${filePath}': Is a directory`);
    const file = node as VirtualFile;
    const words = file.content.trim() ? file.content.trim().split(/\s+/).length : 0;
    return {
      file: normalized,
      lines: file.lineCount,
      words,
      chars: file.content.length,
      bytes: file.size,
    };
  }

  /**
   * Terminal Primitive: find(options)
   * Searches files by wildcard/regex, extension, or depth
   */
  public find(options: FindOptions = {}): FindResult {
    const searchPath = this.resolvePath(options.path || '/');
    const startNode = this.getNode(searchPath);
    if (!startNode) throw new Error(`find: '${searchPath}': No such file or directory`);

    let nameMatcher: ((name: string) => boolean) | null = null;
    if (options.name) {
      if (options.name instanceof RegExp) {
        nameMatcher = (n) => (options.name as RegExp).test(n);
      } else {
        const pattern = (options.name as string)
          .replace(/[.+^${}()|[\]\\]/g, '\\$&')
          .replace(/\*/g, '.*')
          .replace(/\?/g, '.');
        const regex = new RegExp(`^${pattern}$`, 'i');
        nameMatcher = (n) => regex.test(n);
      }
    }

    const matches: FindMatch[] = [];

    const traverse = (node: VFSNode, depth: number) => {
      if (options.maxDepth !== undefined && depth > options.maxDepth) return;

      const ext = node.name.includes('.') ? node.name.split('.').pop()?.toLowerCase() : '';
      let match = true;

      if (options.type === 'file' && node.isDir) match = false;
      if (options.type === 'dir' && !node.isDir) match = false;
      if (nameMatcher && !nameMatcher(node.name)) match = false;
      if (options.extension && ext !== options.extension.replace(/^\./, '').toLowerCase()) match = false;

      if (match && node.path !== searchPath) {
        matches.push({
          path: node.path,
          name: node.name,
          isDir: node.isDir,
          size: node.size,
          lineCount: node.lineCount,
          depth,
        });
      }

      if (node.isDir) {
        for (const child of (node as VirtualDirectory).children.values()) {
          traverse(child, depth + 1);
        }
      }
    };

    traverse(startNode, 0);

    matches.sort((a, b) => a.path.localeCompare(b.path));
    return {
      matches,
      totalMatches: matches.length,
    };
  }

  /**
   * Terminal Primitive: tree(dirPath, options)
   * Formats directory hierarchy into standard ASCII tree representation
   */
  public tree(dirPath: string = '/', options: TreeOptions = {}): TreeResult {
    const normalized = this.resolvePath(dirPath);
    const startNode = this.getNode(normalized);
    if (!startNode) throw new Error(`tree: '${dirPath}': No such directory`);
    if (!startNode.isDir) throw new Error(`tree: '${dirPath}': Not a directory`);

    const maxDepth = options.maxDepth ?? 8;
    const showSize = options.showSize ?? true;
    let fileCount = 0;
    let dirCount = 0;
    const lines: string[] = [normalized];

    const render = (dir: VirtualDirectory, prefix: string, currentDepth: number) => {
      if (currentDepth > maxDepth) return;
      const children = Array.from(dir.children.values()).sort((a, b) => {
        if (a.isDir && !b.isDir) return -1;
        if (!a.isDir && b.isDir) return 1;
        return a.name.localeCompare(b.name);
      });

      children.forEach((child, index) => {
        const isLast = index === children.length - 1;
        const branch = isLast ? '└── ' : '├── ';
        const childPrefix = isLast ? '    ' : '│   ';

        if (child.isDir) {
          dirCount++;
          lines.push(`${prefix}${branch}${child.name}/`);
          render(child as VirtualDirectory, prefix + childPrefix, currentDepth + 1);
        } else {
          fileCount++;
          const meta = showSize ? ` (${child.lineCount}L, ${child.size}B)` : '';
          lines.push(`${prefix}${branch}${child.name}${meta}`);
        }
      });
    };

    render(startNode as VirtualDirectory, '', 1);

    lines.push(`\n${dirCount} directories, ${fileCount} files`);
    return {
      rootPath: normalized,
      treeString: lines.join('\n'),
      totalFiles: fileCount,
      totalDirectories: dirCount,
    };
  }

  /**
   * Terminal Primitive: file(filepath)
   * Detects file type, language, line count, and encoding
   */
  public file(filePath: string): FileInfoResult {
    const normalized = this.resolvePath(filePath);
    const node = this.getNode(normalized);
    if (!node) {
      return {
        path: normalized,
        exists: false,
        isDir: false,
        language: 'unknown',
        mimeType: 'application/octet-stream',
        size: 0,
        lineCount: 0,
        lineEnding: 'LF',
        isEmpty: true,
      };
    }

    if (node.isDir) {
      return {
        path: normalized,
        exists: true,
        isDir: true,
        language: 'directory',
        mimeType: 'inode/directory',
        size: 0,
        lineCount: 0,
        lineEnding: 'LF',
        isEmpty: (node as VirtualDirectory).children.size === 0,
      };
    }

    const f = node as VirtualFile;
    const ext = f.name.includes('.') ? f.name.split('.').pop()?.toLowerCase() || '' : '';
    const content = f.content;
    const hasCRLF = content.includes('\r\n');
    const hasLF = content.includes('\n');
    const lineEnding: 'LF' | 'CRLF' | 'mixed' =
      hasCRLF && !content.replace(/\r\n/g, '').includes('\n') ? 'CRLF' : hasCRLF && hasLF ? 'mixed' : 'LF';

    const langMap: Record<string, { lang: string; mime: string }> = {
      ts: { lang: 'TypeScript source', mime: 'application/typescript' },
      tsx: { lang: 'TypeScript React JSX', mime: 'application/typescript' },
      js: { lang: 'JavaScript source', mime: 'application/javascript' },
      jsx: { lang: 'JavaScript React JSX', mime: 'application/javascript' },
      json: { lang: 'JSON data', mime: 'application/json' },
      py: { lang: 'Python source', mime: 'text/x-python' },
      rs: { lang: 'Rust source', mime: 'text/x-rust' },
      go: { lang: 'Go source', mime: 'text/x-go' },
      html: { lang: 'HTML document', mime: 'text/html' },
      css: { lang: 'CSS style sheet', mime: 'text/css' },
      md: { lang: 'Markdown document', mime: 'text/markdown' },
      yml: { lang: 'YAML configuration', mime: 'text/yaml' },
      yaml: { lang: 'YAML configuration', mime: 'text/yaml' },
      toml: { lang: 'TOML configuration', mime: 'text/x-toml' },
      sql: { lang: 'SQL script', mime: 'application/sql' },
      sh: { lang: 'POSIX shell script', mime: 'application/x-sh' },
      env: { lang: 'Environment variables', mime: 'text/plain' },
    };

    const detected = langMap[ext] || { lang: 'ASCII text', mime: 'text/plain' };

    return {
      path: normalized,
      exists: true,
      isDir: false,
      language: detected.lang,
      mimeType: detected.mime,
      size: f.size,
      lineCount: f.lineCount,
      lineEnding,
      isEmpty: f.content.trim().length === 0,
    };
  }

  /**
   * Terminal Primitive: diff(fileA, fileB)
   * Line-by-line comparison between two files in the VFS
   */
  public diff(fileA: string, fileB: string): DiffResult {
    const pathA = this.resolvePath(fileA);
    const pathB = this.resolvePath(fileB);
    const nodeA = this.getNode(pathA);
    const nodeB = this.getNode(pathB);

    if (!nodeA || nodeA.isDir) throw new Error(`diff: cannot read '${fileA}': not a file`);
    if (!nodeB || nodeB.isDir) throw new Error(`diff: cannot read '${fileB}': not a file`);

    const linesA = (nodeA as VirtualFile).lines;
    const linesB = (nodeB as VirtualFile).lines;
    const diffLines: DiffResult['diffLines'] = [];

    const maxLines = Math.max(linesA.length, linesB.length);
    let adds = 0;
    let dels = 0;

    for (let i = 0; i < maxLines; i++) {
      const lineA = linesA[i];
      const lineB = linesB[i];

      if (lineA === lineB) {
        diffLines.push({ type: 'same', lineA: i + 1, lineB: i + 1, content: lineA });
      } else {
        if (lineA !== undefined) {
          dels++;
          diffLines.push({ type: 'del', lineA: i + 1, content: `- ${lineA}` });
        }
        if (lineB !== undefined) {
          adds++;
          diffLines.push({ type: 'add', lineB: i + 1, content: `+ ${lineB}` });
        }
      }
    }

    const identical = adds === 0 && dels === 0;
    return {
      fileA: pathA,
      fileB: pathB,
      identical,
      diffLines,
      summary: identical ? 'Files are identical' : `+${adds} additions, -${dels} deletions`,
    };
  }

  /**
   * Terminal Primitive: du(dirPath)
   * Calculates recursive disk usage
   */
  public du(dirPath: string = '/'): DuResult {
    const normalized = this.resolvePath(dirPath);
    const node = this.getNode(normalized);
    if (!node) throw new Error(`du: cannot access '${dirPath}': No such file or directory`);

    const breakdown: DuResult['breakdown'] = [];

    const calculate = (curr: VFSNode): number => {
      if (!curr.isDir) {
        breakdown.push({ path: curr.path, bytes: curr.size, isDir: false });
        return curr.size;
      }
      let dirBytes = 0;
      for (const child of (curr as VirtualDirectory).children.values()) {
        dirBytes += calculate(child);
      }
      breakdown.push({ path: curr.path, bytes: dirBytes, isDir: true });
      return dirBytes;
    };

    const totalBytes = calculate(node);
    breakdown.sort((a, b) => b.bytes - a.bytes);

    return {
      path: normalized,
      totalBytes,
      breakdown,
    };
  }

  /**
   * Terminal Shell Execution Engine
   * Executes safe read-only POSIX-style command lines with strict security boundaries
   */
  public exec(commandLine: string): ExecCommandResult {
    const start = performance.now();
    const raw = commandLine.trim();

    if (!raw) {
      return { command: '', stdout: '', stderr: '', exitCode: 0, executionTimeMs: 0 };
    }

    // Security Guard: Forbid destructive / mutating commands
    const mutatingKeywords = [
      'rm', 'rmdir', 'unlink', 'touch', 'mkdir', 'mv', 'cp', 'truncate',
      'chmod', 'chown', 'chgrp', 'write', 'sed -i', 'dd', 'mkfs', 'fdisk'
    ];

    const tokens = raw.split(/\s+/);
    const cmd = tokens[0].toLowerCase();

    if (mutatingKeywords.includes(cmd) || raw.includes('>') || raw.includes('>>')) {
      return {
        command: raw,
        stdout: '',
        stderr: `PermissionDenied: VFS is strictly isolated in read-only audit mode. File modification command '${cmd}' is forbidden.`,
        exitCode: 1,
        executionTimeMs: performance.now() - start,
      };
    }

    try {
      if (cmd === 'pwd') {
        return {
          command: raw,
          stdout: this.pwd(),
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'cd') {
        const dest = tokens[1] || '/';
        const newCwd = this.cd(dest);
        return {
          command: raw,
          stdout: newCwd,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'ls') {
        let isRecursive = false;
        let target = '.';
        for (let i = 1; i < tokens.length; i++) {
          if (tokens[i] === '-R' || tokens[i] === '-r' || tokens[i] === '--recursive') isRecursive = true;
          else if (!tokens[i].startsWith('-')) target = tokens[i];
        }
        const res = this.ls(this.resolvePath(target), { recursive: isRecursive });
        const stdout = res.entries
          .map((e) => `${e.isDir ? 'd' : '-'} ${String(e.size).padStart(8, ' ')}B ${String(e.lineCount).padStart(5, ' ')}L ${e.path}`)
          .join('\n');
        return {
          command: raw,
          stdout: stdout || '(empty directory)',
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'cat') {
        const file = tokens[1];
        if (!file) throw new Error('cat: missing file operand');
        const startLine = tokens[2] ? parseInt(tokens[2], 10) : undefined;
        const endLine = tokens[3] ? parseInt(tokens[3], 10) : undefined;
        const res = this.cat(file, startLine, endLine);
        return {
          command: raw,
          stdout: res.numberedLines.map((l) => `${String(l.line).padStart(4, ' ')} | ${l.text}`).join('\n'),
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'head') {
        let lines = 10;
        let file = '';
        for (let i = 1; i < tokens.length; i++) {
          if (tokens[i] === '-n' && tokens[i + 1]) {
            lines = parseInt(tokens[i + 1], 10) || 10;
            i++;
          } else if (tokens[i].startsWith('-') && !isNaN(parseInt(tokens[i].slice(1), 10))) {
            lines = parseInt(tokens[i].slice(1), 10);
          } else {
            file = tokens[i];
          }
        }
        if (!file) throw new Error('head: missing file operand');
        const res = this.head(file, lines);
        return {
          command: raw,
          stdout: res.content,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'tail') {
        let lines = 10;
        let file = '';
        for (let i = 1; i < tokens.length; i++) {
          if (tokens[i] === '-n' && tokens[i + 1]) {
            lines = parseInt(tokens[i + 1], 10) || 10;
            i++;
          } else if (tokens[i].startsWith('-') && !isNaN(parseInt(tokens[i].slice(1), 10))) {
            lines = parseInt(tokens[i].slice(1), 10);
          } else {
            file = tokens[i];
          }
        }
        if (!file) throw new Error('tail: missing file operand');
        const res = this.tail(file, lines);
        return {
          command: raw,
          stdout: res.content,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'wc') {
        const file = tokens.filter((t) => !t.startsWith('-') && t !== 'wc')[0];
        if (!file) throw new Error('wc: missing file operand');
        const res = this.wc(file);
        return {
          command: raw,
          stdout: `${String(res.lines).padStart(6, ' ')} lines ${String(res.words).padStart(6, ' ')} words ${String(res.bytes).padStart(8, ' ')} bytes  ${res.file}`,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'grep') {
        let ignoreCase = true;
        let pattern = '';
        let pathArg = '.';
        const nonFlags = [];
        for (let i = 1; i < tokens.length; i++) {
          if (tokens[i] === '-i') ignoreCase = true;
          else if (tokens[i] === '-s') { /* silent */ }
          else nonFlags.push(tokens[i]);
        }
        pattern = nonFlags[0] || '';
        pathArg = nonFlags[1] || '.';
        if (!pattern) throw new Error('grep: missing pattern');
        const res = this.grep(pattern, { path: pathArg, ignoreCase });
        const stdout = res.matches
          .slice(0, 50)
          .map((m) => `${m.file}:${m.line}: ${m.content.trim()}`)
          .join('\n');
        return {
          command: raw,
          stdout: stdout || '(no matches found)',
          stderr: '',
          exitCode: res.totalMatches > 0 ? 0 : 1,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'find') {
        let namePattern: string | undefined;
        let typeArg: 'file' | 'dir' | 'all' = 'all';
        let pathArg = '.';
        for (let i = 1; i < tokens.length; i++) {
          if (tokens[i] === '-name' && tokens[i + 1]) {
            namePattern = tokens[i + 1].replace(/['"]/g, '');
            i++;
          } else if (tokens[i] === '-type' && tokens[i + 1]) {
            typeArg = tokens[i + 1] === 'f' ? 'file' : tokens[i + 1] === 'd' ? 'dir' : 'all';
            i++;
          } else if (!tokens[i].startsWith('-')) {
            pathArg = tokens[i];
          }
        }
        const res = this.find({ path: pathArg, name: namePattern, type: typeArg });
        const stdout = res.matches.map((m) => m.path).join('\n');
        return {
          command: raw,
          stdout: stdout || '(no matches)',
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'tree') {
        let maxDepth: number | undefined;
        let target = '.';
        for (let i = 1; i < tokens.length; i++) {
          if ((tokens[i] === '-L' || tokens[i] === '-d' || tokens[i] === '--level') && tokens[i + 1]) {
            maxDepth = parseInt(tokens[i + 1], 10);
            i++;
          } else if (!tokens[i].startsWith('-')) {
            target = tokens[i];
          }
        }
        const res = this.tree(target, { maxDepth });
        return {
          command: raw,
          stdout: res.treeString,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'stat') {
        const target = tokens[1];
        if (!target) throw new Error('stat: missing operand');
        const res = this.stat(target);
        if (!res.exists) throw new Error(`stat: cannot stat '${target}': No such file or directory`);
        return {
          command: raw,
          stdout: `  File: ${res.path}\n  Type: ${res.isDir ? 'directory' : 'regular file'}\n  Size: ${res.size ?? 0} bytes\n Lines: ${res.lineCount ?? 0}`,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'file') {
        const target = tokens[1];
        if (!target) throw new Error('file: missing operand');
        const res = this.file(target);
        return {
          command: raw,
          stdout: `${res.path}: ${res.language} (${res.mimeType}, ${res.lineCount} lines, ${res.lineEnding})`,
          stderr: '',
          exitCode: res.exists ? 0 : 1,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'diff') {
        const fileA = tokens[1];
        const fileB = tokens[2];
        if (!fileA || !fileB) throw new Error('diff: missing file operand(s)');
        const res = this.diff(fileA, fileB);
        return {
          command: raw,
          stdout: res.identical ? 'Files are identical' : res.diffLines.map((d) => d.content).join('\n'),
          stderr: '',
          exitCode: res.identical ? 0 : 1,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'du') {
        const target = tokens.find((t) => !t.startsWith('-') && t !== 'du') || '.';
        const res = this.du(target);
        const stdout = res.breakdown
          .slice(0, 30)
          .map((b) => `${String(b.bytes).padStart(10, ' ')} B  ${b.path}`)
          .join('\n');
        return {
          command: raw,
          stdout: `${stdout}\n\nTotal: ${res.totalBytes} bytes`,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'echo') {
        return {
          command: raw,
          stdout: tokens.slice(1).join(' ').replace(/^["']|["']$/g, ''),
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      if (cmd === 'help') {
        const helpText = `Virtual File System (VFS) Read-Only Micro-Terminal Commands:
  ls [-R] [path]        List directory contents (with file sizes and lines)
  cat <file> [s] [e]    Print file content or line range
  head [-n N] <file>    Print first N lines of file (default 10)
  tail [-n N] <file>    Print last N lines of file (default 10)
  grep [-i] <pat> [dir] Search files for regex pattern
  find [dir] [-name P]  Find files by name/extension pattern
  tree [dir]            Display ASCII visual directory tree
  stat <path>           Display detailed file/directory metadata
  file <path>           Detect programming language, MIME type, and line endings
  diff <file1> <file2>  Compare two files line by line
  du [path]             Show disk usage breakdown
  wc <file>             Print line, word, and byte counts
  pwd                   Print current working directory
  cd <dir>              Change working directory
  help                  Display this command reference`;
        return {
          command: raw,
          stdout: helpText,
          stderr: '',
          exitCode: 0,
          executionTimeMs: performance.now() - start,
        };
      }

      throw new Error(`Command not found: '${cmd}'. Type 'help' for available read-only VFS commands.`);
    } catch (err: any) {
      return {
        command: raw,
        stdout: '',
        stderr: err.message || 'Execution error',
        exitCode: 1,
        executionTimeMs: performance.now() - start,
      };
    }
  }

  /**
   * Internal helper to lookup node by POSIX path
   */
  private getNode(targetPath: string): VFSNode | null {
    const normalized = this.normalizePath(targetPath);
    if (normalized === '/') {
      return this.root;
    }

    const segments = normalized.split('/').filter(Boolean);
    let current: VFSNode = this.root;

    for (const segment of segments) {
      if (!current.isDir) {
        return null;
      }
      const next = (current as VirtualDirectory).children.get(segment);
      if (!next) {
        return null;
      }
      current = next;
    }

    return current;
  }
}

