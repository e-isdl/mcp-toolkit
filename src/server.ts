import { MCPServer } from './types';

export interface MCPRequest {
  jsonrpc: '2.0';
  id: number | string;
  method: string;
  params?: Record<string, unknown>;
}

export interface MCPResponse {
  jsonrpc: '2.0';
  id: number | string;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export class MCPServerRunner {
  private server: MCPServer;

  constructor(server: MCPServer) {
    this.server = server;
  }

  async handleRequest(request: MCPRequest): Promise<MCPResponse> {
    try {
      switch (request.method) {
        case 'initialize':
          return {
            jsonrpc: '2.0',
            id: request.id,
            result: {
              protocolVersion: '2024-11-05',
              capabilities: { tools: {} },
              serverInfo: {
                name: this.server.name,
                version: this.server.version,
              },
            },
          };

        case 'tools/list':
          return {
            jsonrpc: '2.0',
            id: request.id,
            result: {
              tools: this.server.tools.map(t => ({
                name: t.name,
                description: t.description,
                inputSchema: t.inputSchema,
              })),
            },
          };

        case 'tools/call': {
          const { name, arguments: args } = request.params as any;
          const tool = this.server.tools.find(t => t.name === name);
          if (!tool) {
            return {
              jsonrpc: '2.0',
              id: request.id,
              error: { code: -32601, message: `Tool not found: ${name}` },
            };
          }

          const result = await tool.handler(args || {});
          return {
            jsonrpc: '2.0',
            id: request.id,
            result: {
              content: result.content,
              isError: result.isError || false,
            },
          };
        }

        default:
          return {
            jsonrpc: '2.0',
            id: request.id,
            error: { code: -32601, message: `Method not found: ${request.method}` },
          };
      }
    } catch (err: any) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: { code: -32000, message: err.message },
      };
    }
  }

  startStdio(): void {
    process.stdin.setEncoding('utf-8');
    let buffer = '';

    process.stdin.on('data', async (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          try {
            const request: MCPRequest = JSON.parse(line);
            const response = await this.handleRequest(request);
            process.stdout.write(JSON.stringify(response) + '\n');
          } catch {
            // Ignore malformed messages
          }
        }
      }
    });

    process.stdin.on('end', () => {
      process.exit(0);
    });
  }
}
