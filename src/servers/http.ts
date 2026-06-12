import { MCPTool, MCPServer } from '../types';

export function createHttpServer(): MCPServer {
  const tools: MCPTool[] = [
    {
      name: 'http_get',
      description: 'Make an HTTP GET request',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'URL to fetch' },
          headers: { type: 'object', description: 'Request headers' },
        },
        required: ['url'],
      },
      handler: async (input) => {
        try {
          const response = await fetch(input.url as string, {
            headers: (input.headers as Record<string, string>) || {},
          });
          const text = await response.text();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                status: response.status,
                headers: Object.fromEntries(response.headers.entries()),
                body: text.slice(0, 10000),
              }, null, 2),
            }],
          };
        } catch (err: any) {
          return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
      },
    },
    {
      name: 'http_post',
      description: 'Make an HTTP POST request',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'URL to post to' },
          body: { type: 'object', description: 'Request body' },
          headers: { type: 'object', description: 'Request headers' },
        },
        required: ['url'],
      },
      handler: async (input) => {
        try {
          const response = await fetch(input.url as string, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...((input.headers as Record<string, string>) || {}),
            },
            body: input.body ? JSON.stringify(input.body) : undefined,
          });
          const text = await response.text();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({ status: response.status, body: text.slice(0, 10000) }, null, 2),
            }],
          };
        } catch (err: any) {
          return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
      },
    },
    {
      name: 'http_request',
      description: 'Make an HTTP request with custom method',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'URL' },
          method: { type: 'string', description: 'HTTP method (GET, POST, PUT, DELETE, PATCH)' },
          headers: { type: 'object', description: 'Request headers' },
          body: { description: 'Request body (for POST/PUT/PATCH)' },
        },
        required: ['url', 'method'],
      },
      handler: async (input) => {
        try {
          const method = (input.method as string).toUpperCase();
          const init: RequestInit = {
            method,
            headers: (input.headers as Record<string, string>) || {},
          };
          if (['POST', 'PUT', 'PATCH'].includes(method) && input.body) {
            init.headers = { 'Content-Type': 'application/json', ...init.headers };
            init.body = typeof input.body === 'string' ? input.body : JSON.stringify(input.body);
          }
          const response = await fetch(input.url as string, init);
          const text = await response.text();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({ status: response.status, body: text.slice(0, 10000) }, null, 2),
            }],
          };
        } catch (err: any) {
          return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
      },
    },
  ];

  return {
    name: 'http',
    version: '1.0.0',
    description: 'HTTP client for making API requests',
    tools,
  };
}
