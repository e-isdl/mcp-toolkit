#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { createFilesystemServer } from './servers/filesystem';
import { createHttpServer } from './servers/http';
import { createJsonServer } from './servers/json';
import { MCPServerRunner } from './server';

const program = new Command();

program
  .name('mcp-toolkit')
  .description('Ready-to-use MCP servers for AI agents')
  .version('1.0.0');

program
  .command('filesystem')
  .description('Start a filesystem MCP server')
  .argument('[root]', 'Root directory', '.')
  .action((root) => {
    const server = createFilesystemServer(root);
    console.log(chalk.green(`Starting filesystem server for ${root}`));
    const runner = new MCPServerRunner(server);
    runner.startStdio();
  });

program
  .command('http')
  .description('Start an HTTP client MCP server')
  .action(() => {
    const server = createHttpServer();
    console.log(chalk.green('Starting HTTP server'));
    const runner = new MCPServerRunner(server);
    runner.startStdio();
  });

program
  .command('json')
  .description('Start a JSON file MCP server')
  .argument('<filepath>', 'Path to JSON file')
  .action((filepath) => {
    const server = createJsonServer(filepath);
    console.log(chalk.green(`Starting JSON server for ${filepath}`));
    const runner = new MCPServerRunner(server);
    runner.startStdio();
  });

program
  .command('list')
  .description('List all available MCP servers')
  .action(() => {
    const servers = [
      { name: 'filesystem', description: 'Read, write, search files', usage: 'mcp-toolkit filesystem [root]' },
      { name: 'http', description: 'Make HTTP requests', usage: 'mcp-toolkit http' },
      { name: 'json', description: 'Read/write JSON files', usage: 'mcp-toolkit json <filepath>' },
    ];

    const table = new Table({
      head: ['Server', 'Description', 'Usage'],
      colWidths: [15, 35, 40],
    });

    for (const s of servers) {
      table.push([s.name, s.description, s.usage]);
    }

    console.log(chalk.bold('\nAvailable MCP Servers\n'));
    console.log(table.toString());
  });

program.parse();
