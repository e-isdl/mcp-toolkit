<p align="center">
  <img src="https://img.shields.io/badge/MCP-Toolkit-8B5CF6?style=for-the-badge&logo=plug&logoColor=white" alt="mcp-toolkit" />
</p>

<h1 align="center">mcp-toolkit</h1>

<p align="center">
  Ready-to-use MCP servers for connecting AI agents<br/>
  to developer tools and services.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/mcp-toolkit"><img src="https://img.shields.io/npm/v/mcp-toolkit.svg?style=flat-square&label=npm" alt="npm" /></a>
  <a href="https://github.com/e-isdl/mcp-toolkit/blob/main/LICENSE"><img src="https://img.shields.io/github/license/e-isdl/mcp-toolkit?style=flat-square" alt="license" /></a>
  <a href="https://github.com/e-isdl/mcp-toolkit/stargazers"><img src="https://img.shields.io/github/stars/e-isdl/mcp-toolkit?style=flat-square" alt="stars" /></a>
  <a href="https://github.com/e-isdl/mcp-toolkit/issues"><img src="https://img.shields.io/github/issues/e-isdl/mcp-toolkit?style=flat-square" alt="issues" /></a>
</p>

---

## The Problem

The **Model Context Protocol (MCP)** is becoming the standard for connecting AI agents to external tools. But:

- **Building MCP servers from scratch** is tedious and repetitive
- **Common operations** (file I/O, HTTP, JSON) need standard implementations
- **No off-the-shelf servers** exist for basic developer workflows
- **Each AI coding assistant** needs its own tool integrations

**mcp-toolkit** provides production-ready MCP servers for the most common developer operations.

## Features

- **Filesystem Server** -- Read, write, search, and list files with glob support
- **HTTP Server** -- Make GET, POST, and custom HTTP requests
- **JSON Server** -- Read/write/search JSON files with dot-notation paths
- **Stdio Transport** -- Works with Claude Desktop, Cursor, and any MCP client
- **Programmatic API** -- Embed servers in your own applications
- **Zero Config** -- Start using immediately with sensible defaults

## Installation

```bash
npm install -g mcp-toolkit
```

## Quick Start

```bash
# List available servers
mcp-toolkit list

# Start a filesystem server for your project
mcp-toolkit filesystem /path/to/your/project

# Start a JSON config server
mcp-toolkit json config.json

# Start an HTTP client server
mcp-toolkit http
```

## MCP Client Configuration

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "mcp-toolkit",
      "args": ["filesystem", "/path/to/project"]
    },
    "http": {
      "command": "mcp-toolkit",
      "args": ["http"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "mcp-toolkit",
      "args": ["filesystem", "."]
    }
  }
}
```

### Claude Code

Add to `.claude/settings.json`:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "mcp-toolkit",
      "args": ["filesystem", "."]
    }
  }
}
```

## Available Servers

### Filesystem

| Tool | Description |
|------|-------------|
| `read_file` | Read file contents |
| `write_file` | Write content to files |
| `list_files` | List directory with glob patterns |
| `search_files` | Grep-like text search across files |
| `file_info` | Get file metadata (size, dates, type) |

```bash
mcp-toolkit filesystem /my/project
```

### HTTP

| Tool | Description |
|------|-------------|
| `http_get` | GET requests with custom headers |
| `http_post` | POST requests with JSON body |
| `http_request` | Any HTTP method with full control |

```bash
mcp-toolkit http
```

### JSON

| Tool | Description |
|------|-------------|
| `json_get` | Get values with dot-notation (`users.0.name`) |
| `json_set` | Set values at any depth |
| `json_delete` | Remove keys |
| `json_list` | List keys at a path |
| `json_search` | Search by key or value |

```bash
mcp-toolkit json data.json
```

## Programmatic Usage

```typescript
import { createFilesystemServer, createJsonServer, MCPServerRunner } from 'mcp-toolkit';

// Create a server
const server = createFilesystemServer('/my/project');
const runner = new MCPServerRunner(server);

// Handle MCP requests
const response = await runner.handleRequest({
  jsonrpc: '2.0',
  id: 1,
  method: 'tools/call',
  params: {
    name: 'read_file',
    arguments: { path: 'package.json' },
  },
});

console.log(response.result);
// { content: [{ type: 'text', text: '{...}' }] }
```

## How MCP Works

```
+--------------+     JSON-RPC      +--------------+
|  AI Agent    |<----------------->|  MCP Server  |
|  (Claude,    |    over stdio     |  (mcp-       |
|   Cursor)    |                   |   toolkit)   |
+--------------+                   +------+-------+
                                        |
                                  +-----v-----+
                                  |  Tool     |
                                  |  Handlers |
                                  +-----+-----+
                                        |
                              +---------+---------+
                              v         v         v
                         Filesystem    HTTP API    JSON File
```

## Real-World Motivation

MCP is rapidly becoming the standard for AI agent tool integration:
- **Claude Desktop** supports MCP natively
- **Claude Code** uses MCP for tool extensions
- **Cursor** and **Windsurf** are adopting MCP

Yet most developers still build custom integrations from scratch. mcp-toolkit provides the standard servers that every AI-powered development workflow needs.

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE)
