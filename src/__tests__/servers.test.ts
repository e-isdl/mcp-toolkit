import { MCPServerRunner } from '../server';
import { createFilesystemServer } from '../servers/filesystem';
import { createJsonServer } from '../servers/json';
import { createHttpServer } from '../servers/http';
import * as fs from 'fs';
import * as path from 'path';

describe('MCPServers', () => {
  describe('filesystem', () => {
    const testDir = path.join(__dirname, '..', '..', '.test-fs');
    const server = createFilesystemServer(testDir);
    const runner = new MCPServerRunner(server);

    beforeAll(() => {
      if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });
      fs.writeFileSync(path.join(testDir, 'test.txt'), 'Hello World');
    });

    afterAll(() => {
      if (fs.existsSync(testDir)) fs.rmSync(testDir, { recursive: true });
    });

    it('should initialize', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 1, method: 'initialize',
      });
      const result = response.result as any;
      expect(result.serverInfo.name).toBe('filesystem');
    });

    it('should list tools', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 2, method: 'tools/list',
      });
      const result = response.result as any;
      expect(result.tools.length).toBeGreaterThan(0);
      expect(result.tools.map((t: any) => t.name)).toContain('read_file');
    });

    it('should read a file', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 3, method: 'tools/call',
        params: { name: 'read_file', arguments: { path: 'test.txt' } },
      });
      const result = response.result as any;
      expect(result.content[0].text).toBe('Hello World');
    });

    it('should write a file', async () => {
      await runner.handleRequest({
        jsonrpc: '2.0', id: 4, method: 'tools/call',
        params: { name: 'write_file', arguments: { path: 'written.txt', content: 'Test content' } },
      });
      expect(fs.readFileSync(path.join(testDir, 'written.txt'), 'utf-8')).toBe('Test content');
    });

    it('should return error for missing file', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 5, method: 'tools/call',
        params: { name: 'read_file', arguments: { path: 'nonexistent.txt' } },
      });
      const result = response.result as any;
      expect(result.isError).toBe(true);
    });
  });

  describe('json', () => {
    const testFile = path.join(__dirname, '..', '..', '.test-data.json');
    let server: ReturnType<typeof createJsonServer>;
    let runner: MCPServerRunner;

    beforeAll(() => {
      fs.writeFileSync(testFile, JSON.stringify({ users: [{ name: 'Alice' }, { name: 'Bob' }] }));
      server = createJsonServer(testFile);
      runner = new MCPServerRunner(server);
    });

    afterAll(() => {
      if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
    });

    it('should get a value', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 1, method: 'tools/call',
        params: { name: 'json_get', arguments: { path: 'users.0.name' } },
      });
      const result = response.result as any;
      expect(result.content[0].text).toBe('"Alice"');
    });

    it('should set a value', async () => {
      await runner.handleRequest({
        jsonrpc: '2.0', id: 2, method: 'tools/call',
        params: { name: 'json_set', arguments: { path: 'users.0.name', value: 'Charlie' } },
      });
      const data = JSON.parse(fs.readFileSync(testFile, 'utf-8'));
      expect(data.users[0].name).toBe('Charlie');
    });

    it('should list keys', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 3, method: 'tools/call',
        params: { name: 'json_list', arguments: {} },
      });
      const result = response.result as any;
      expect(result.content[0].text).toContain('users');
    });
  });

  describe('http', () => {
    const server = createHttpServer();
    const runner = new MCPServerRunner(server);

    it('should list tools', async () => {
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 1, method: 'tools/list',
      });
      const result = response.result as any;
      expect(result.tools.length).toBe(3);
      expect(result.tools.map((t: any) => t.name)).toContain('http_get');
    });
  });

  describe('MCPServerRunner', () => {
    it('should return error for unknown method', async () => {
      const server = createHttpServer();
      const runner = new MCPServerRunner(server);
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 1, method: 'unknown/method',
      });
      expect(response.error).toBeDefined();
      expect(response.error!.code).toBe(-32601);
    });

    it('should return error for unknown tool', async () => {
      const server = createHttpServer();
      const runner = new MCPServerRunner(server);
      const response = await runner.handleRequest({
        jsonrpc: '2.0', id: 1, method: 'tools/call',
        params: { name: 'nonexistent_tool', arguments: {} },
      });
      expect(response.error).toBeDefined();
    });
  });
});
