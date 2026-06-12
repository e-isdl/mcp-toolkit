import { MCPTool, MCPServer } from '../types';
import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

export function createFilesystemServer(rootDir: string): MCPServer {
  const tools: MCPTool[] = [
    {
      name: 'read_file',
      description: 'Read the contents of a file',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File path relative to root' },
        },
        required: ['path'],
      },
      handler: async (input) => {
        const filePath = path.join(rootDir, input.path as string);
        if (!fs.existsSync(filePath)) {
          return { content: [{ type: 'text', text: `File not found: ${input.path}` }], isError: true };
        }
        const content = fs.readFileSync(filePath, 'utf-8');
        return { content: [{ type: 'text', text: content }] };
      },
    },
    {
      name: 'write_file',
      description: 'Write content to a file',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File path relative to root' },
          content: { type: 'string', description: 'Content to write' },
        },
        required: ['path', 'content'],
      },
      handler: async (input) => {
        const filePath = path.join(rootDir, input.path as string);
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, input.content as string);
        return { content: [{ type: 'text', text: `Written to ${input.path}` }] };
      },
    },
    {
      name: 'list_files',
      description: 'List files in a directory',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Directory path relative to root', default: '.' },
          pattern: { type: 'string', description: 'Glob pattern to match files' },
        },
      },
      handler: async (input) => {
        const dirPath = path.join(rootDir, (input.path as string) || '.');
        const pattern = (input.pattern as string) || '**/*';
        const files = await glob(pattern, { cwd: dirPath, absolute: false });
        return { content: [{ type: 'text', text: files.join('\n') }] };
      },
    },
    {
      name: 'search_files',
      description: 'Search for text in files',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Text to search for' },
          pattern: { type: 'string', description: 'File pattern to search in' },
        },
        required: ['query'],
      },
      handler: async (input) => {
        const pattern = (input.pattern as string) || '**/*.{ts,js,json,md}';
        const files = await glob(pattern, { cwd: rootDir });
        const results: string[] = [];

        for (const file of files) {
          const filePath = path.join(rootDir, file);
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const lines = content.split('\n');
            for (let i = 0; i < lines.length; i++) {
              if (lines[i].includes(input.query as string)) {
                results.push(`${file}:${i + 1}: ${lines[i].trim()}`);
              }
            }
          } catch {
            // Skip binary files
          }
        }

        return { content: [{ type: 'text', text: results.length > 0 ? results.join('\n') : 'No matches found' }] };
      },
    },
    {
      name: 'file_info',
      description: 'Get information about a file or directory',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File or directory path relative to root' },
        },
        required: ['path'],
      },
      handler: async (input) => {
        const targetPath = path.join(rootDir, input.path as string);
        if (!fs.existsSync(targetPath)) {
          return { content: [{ type: 'text', text: `Path not found: ${input.path}` }], isError: true };
        }
        const stats = fs.statSync(targetPath);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              path: input.path,
              isFile: stats.isFile(),
              isDirectory: stats.isDirectory(),
              size: stats.size,
              created: stats.birthtime.toISOString(),
              modified: stats.mtime.toISOString(),
            }, null, 2),
          }],
        };
      },
    },
  ];

  return {
    name: 'filesystem',
    version: '1.0.0',
    description: `File system operations for ${rootDir}`,
    tools,
  };
}
