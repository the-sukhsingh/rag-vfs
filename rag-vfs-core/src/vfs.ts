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
  KeywordSearchOptions,
  KeywordHit,
} from './types.js';
import { searchKeywords } from './keyword-search.js';

const encoder = new TextEncoder();

/** Lowercase name with everything but letters and digits removed: "Refund Policy (2024).pdf" ~ "refund-policy-2024.pdf". */
const looseName = (name: string) =>
  name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export class VirtualFileSystem {
  private root: VirtualDirectory;
  /** Lookup tables for resolvePath; rebuilt lazily after writes. */
  private pathIndex: {
    byLowerPath: Map<string, string>;
    byLowerName: Map<string, string[]>;
    byLooseName: Map<string, string[]>;
  } | null = null;

  constructor() {
    this.root = this.createDirectoryNode('/', '');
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
      // TextEncoder works in Node, browsers, edge and serverless runtimes (Buffer is Node-only).
      size: encoder.encode(content).length,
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
    this.pathIndex = null;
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
    options: { path?: string; ignoreCase?: boolean; maxResults?: number; fixedString?: boolean } = {}
  ): GrepResult {
    const targetPath = this.normalizePath(options.path || '/');
    const node = this.getNode(targetPath);

    if (!node) {
      throw new Error(`Search path not found: ${targetPath}`);
    }

    const regex = VirtualFileSystem.toLineRegex(pattern, options);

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
   * A regex safe to run line by line. Global/sticky flags are dropped (they make .test()
   * stateful and skip matches); `fixedString` or an invalid pattern string matches literally.
   */
  private static toLineRegex(
    pattern: string | RegExp,
    options: { ignoreCase?: boolean; fixedString?: boolean }
  ): RegExp {
    if (pattern instanceof RegExp) {
      let flags = pattern.flags.replace(/[gy]/g, '');
      if (options.ignoreCase && !flags.includes('i')) flags += 'i';
      return new RegExp(pattern.source, flags);
    }
    const flags = options.ignoreCase ? 'i' : '';
    const literal = () => new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
    if (options.fixedString) return literal();
    try {
      return new RegExp(pattern, flags);
    } catch {
      return literal();
    }
  }

  /**
   * Finds a mounted file for a path as an LLM might write it: exact path, then
   * case-insensitive path, then a unique file with the same name, then a unique file whose
   * name matches ignoring case, spaces and punctuation ("Refund Policy (2024).pdf" vs
   * "refund-policy-2024.pdf"). Returns the mounted path, or null.
   */
  public resolvePath(rawPath: string): string | null {
    const normalized = this.normalizePath(rawPath);
    const node = this.getNode(normalized);
    if (node && !node.isDir) return normalized;

    if (!this.pathIndex) {
      const byLowerPath = new Map<string, string>();
      const byLowerName = new Map<string, string[]>();
      const byLooseName = new Map<string, string[]>();
      const push = (m: Map<string, string[]>, k: string, v: string) => {
        const list = m.get(k);
        if (list) list.push(v);
        else m.set(k, [v]);
      };
      for (const f of this.getAllFiles()) {
        byLowerPath.set(f.path.toLowerCase(), f.path);
        push(byLowerName, f.name.toLowerCase(), f.path);
        push(byLooseName, looseName(f.name), f.path);
      }
      this.pathIndex = { byLowerPath, byLowerName, byLooseName };
    }

    const { byLowerPath, byLowerName, byLooseName } = this.pathIndex;
    const exact = byLowerPath.get(normalized.toLowerCase());
    if (exact) return exact;
    const name = normalized.split('/').pop() ?? '';
    const sameName = byLowerName.get(name.toLowerCase());
    if (sameName?.length === 1) return sameName[0];
    const loose = looseName(name);
    const similar = loose ? byLooseName.get(loose) : undefined;
    if (similar?.length === 1) return similar[0];
    return null;
  }

  /** The mounted file at a path (resolved like resolvePath), or null. */
  public getFile(rawPath: string): VirtualFile | null {
    const resolved = this.resolvePath(rawPath);
    const node = resolved ? this.getNode(resolved) : null;
    return node && !node.isDir ? (node as VirtualFile) : null;
  }

  /**
   * Keyword retrieval: lines containing the query's distinctive terms (rare terms and
   * numbers weigh more), with surrounding context. Uses a cached per-file token index, so
   * repeated searches over the same files are fast.
   */
  public searchKeywords(query: string, options: KeywordSearchOptions = {}): KeywordHit[] {
    return searchKeywords(this, query, options);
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

