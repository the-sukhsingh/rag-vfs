/**
 * Agent Tools for Vercel AI SDK & LLM Tool Calling
 * Binds VFS and VectorStore primitives into executable agent tools
 */

import { VirtualFileSystem } from './vfs';
import { VectorStore } from './vector-store';
import { VerificationHarness } from './verification';

export interface VFSToolContext {
  vfs: VirtualFileSystem;
  vectorStore?: VectorStore;
}

/**
 * Creates tool execution handlers for any agent orchestrator
 */
export function createAgentToolHandlers(ctx: VFSToolContext) {
  return {
    async vfs_ls(params: { path?: string; recursive?: boolean }) {
      try {
        const result = ctx.vfs.ls(params.path || '/', { recursive: params.recursive });
        return {
          success: true,
          currentPath: result.currentPath,
          totalFiles: result.totalFiles,
          totalDirectories: result.totalDirectories,
          entries: result.entries.map((e) => ({
            path: e.path,
            name: e.name,
            isDir: e.isDir,
            size: e.size,
            lines: e.lineCount,
          })),
        };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_cat(params: { path: string; startLine?: number; endLine?: number }) {
      try {
        const result = ctx.vfs.cat(params.path, params.startLine, params.endLine);
        return {
          success: true,
          file: result.file,
          totalLines: result.totalLines,
          startLine: result.startLine,
          endLine: result.endLine,
          content: result.content,
          lines: result.numberedLines,
        };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_grep(params: { pattern: string; path?: string; ignoreCase?: boolean; maxResults?: number }) {
      try {
        const result = ctx.vfs.grep(params.pattern, {
          path: params.path,
          ignoreCase: params.ignoreCase ?? true,
          maxResults: params.maxResults || 50,
        });
        return {
          success: true,
          pattern: result.pattern,
          totalMatches: result.totalMatches,
          filesMatched: result.filesMatched,
          matches: result.matches.slice(0, 30),
        };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_stat(params: { path: string }) {
      try {
        const result = ctx.vfs.stat(params.path);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_head(params: { path: string; lines?: number }) {
      try {
        const result = ctx.vfs.head(params.path, params.lines || 10);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_tail(params: { path: string; lines?: number }) {
      try {
        const result = ctx.vfs.tail(params.path, params.lines || 10);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_wc(params: { path: string }) {
      try {
        const result = ctx.vfs.wc(params.path);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_find(params: { path?: string; name?: string; extension?: string; maxDepth?: number; type?: 'file' | 'dir' | 'all' }) {
      try {
        const result = ctx.vfs.find(params);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_tree(params: { path?: string; maxDepth?: number; showSize?: boolean }) {
      try {
        const result = ctx.vfs.tree(params.path || '/', params);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_file(params: { path: string }) {
      try {
        const result = ctx.vfs.file(params.path);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_diff(params: { fileA: string; fileB: string }) {
      try {
        const result = ctx.vfs.diff(params.fileA, params.fileB);
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_du(params: { path?: string }) {
      try {
        const result = ctx.vfs.du(params.path || '/');
        return { success: true, ...result };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async vfs_exec(params: { command: string }) {
      try {
        const result = ctx.vfs.exec(params.command);
        return { success: result.exitCode === 0, ...result };
      } catch (err: any) {
        return { success: false, error: err.message, exitCode: 1 };
      }
    },

    async rag_search(params: { query: string; topK?: number; pathPrefix?: string }) {
      if (!ctx.vectorStore) {
        return { success: false, error: 'VectorStore not initialized in this workspace' };
      }
      try {
        const results = await ctx.vectorStore.search(params.query, {
          topK: params.topK || 5,
          pathPrefix: params.pathPrefix,
        });
        return {
          success: true,
          query: params.query,
          resultsCount: results.length,
          results: results.map((r) => ({
            filePath: r.chunk.filePath,
            startLine: r.chunk.startLine,
            endLine: r.chunk.endLine,
            heading: r.chunk.heading,
            score: Number(r.score.toFixed(3)),
            contentSnippet: r.chunk.content.slice(0, 300),
          })),
        };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },

    async verify_report(params: { text: string }) {
      try {
        const report = VerificationHarness.verifyAndBadgeOutput(params.text, ctx.vfs);
        return {
          success: true,
          score: report.score,
          allVerified: report.allVerified,
          totalCitations: report.totalCitations,
          verifiedCount: report.verifiedCount,
          autoCorrectedCount: report.autoCorrectedCount,
          hallucinatedCount: report.hallucinatedCount,
          badgedText: report.badgedText,
          citations: report.citations,
        };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },
  };
}

