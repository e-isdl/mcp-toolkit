import { MCPTool, MCPServer } from '../types';
import * as fs from 'fs';

export function createJsonServer(filePath: string): MCPServer {
  let data: any = {};

  const loadData = () => {
    if (fs.existsSync(filePath)) {
      data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
  };

  const saveData = () => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  };

  loadData();

  const tools: MCPTool[] = [
    {
      name: 'json_get',
      description: 'Get a value from JSON using a dot-notation path',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Dot-notation path (e.g., "users.0.name")' },
        },
        required: ['path'],
      },
      handler: async (input) => {
        const parts = (input.path as string).split('.');
        let value = data;
        for (const part of parts) {
          value = value?.[part];
        }
        return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
      },
    },
    {
      name: 'json_set',
      description: 'Set a value in JSON using a dot-notation path',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Dot-notation path' },
          value: { description: 'Value to set' },
        },
        required: ['path', 'value'],
      },
      handler: async (input) => {
        const parts = (input.path as string).split('.');
        let obj = data;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!obj[parts[i]]) obj[parts[i]] = {};
          obj = obj[parts[i]];
        }
        obj[parts[parts.length - 1]] = input.value;
        saveData();
        return { content: [{ type: 'text', text: `Set ${input.path} successfully` }] };
      },
    },
    {
      name: 'json_delete',
      description: 'Delete a key from JSON using a dot-notation path',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Dot-notation path' },
        },
        required: ['path'],
      },
      handler: async (input) => {
        const parts = (input.path as string).split('.');
        let obj = data;
        for (let i = 0; i < parts.length - 1; i++) {
          obj = obj?.[parts[i]];
        }
        if (obj) {
          delete obj[parts[parts.length - 1]];
          saveData();
          return { content: [{ type: 'text', text: `Deleted ${input.path} successfully` }] };
        }
        return { content: [{ type: 'text', text: `Path ${input.path} not found` }], isError: true };
      },
    },
    {
      name: 'json_list',
      description: 'List keys at a path in JSON',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Dot-notation path (empty for root)' },
        },
      },
      handler: async (input) => {
        let value = data;
        if (input.path) {
          const parts = (input.path as string).split('.');
          for (const part of parts) {
            value = value?.[part];
          }
        }
        const keys = typeof value === 'object' && value !== null ? Object.keys(value) : [];
        return { content: [{ type: 'text', text: JSON.stringify(keys, null, 2) }] };
      },
    },
    {
      name: 'json_search',
      description: 'Search for values in JSON by key or value',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
        },
        required: ['query'],
      },
      handler: async (input) => {
        const query = (input.query as string).toLowerCase();
        const results: { path: string; value: unknown }[] = [];

        function search(obj: any, currentPath: string) {
          if (obj === null || obj === undefined) return;
          if (typeof obj === 'object') {
            for (const key of Object.keys(obj)) {
              const newPath = currentPath ? `${currentPath}.${key}` : key;
              if (key.toLowerCase().includes(query)) {
                results.push({ path: newPath, value: obj[key] });
              }
              search(obj[key], newPath);
            }
          } else if (String(obj).toLowerCase().includes(query)) {
            results.push({ path: currentPath, value: obj });
          }
        }

        search(data, '');
        return { content: [{ type: 'text', text: JSON.stringify(results, null, 2) }] };
      },
    },
  ];

  return {
    name: 'json',
    version: '1.0.0',
    description: `JSON file operations for ${filePath}`,
    tools,
  };
}
