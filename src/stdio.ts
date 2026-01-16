#!/usr/bin/env node

/**
 * Entry point for S3 Documentation MCP Server - stdio transport
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { S3DocMCPServer } from './server.js';
import { logger } from './config/index.js';

async function main() {
  try {
    // Redirect logs to stderr for stdio mode
    // (stdout is used for MCP protocol messages)
    const originalLog = console.log;
    console.log = (...args) => console.error(...args);

    logger.info('══════════════════════════════════════════════════');
    logger.info('   S3 Documentation MCP Server (stdio mode)');
    logger.info('══════════════════════════════════════════════════\n');

    // Create and initialize server
    const server = new S3DocMCPServer();
    await server.initialize();

    // Create stdio transport
    const transport = new StdioServerTransport();

    // Connect server to transport
    await server.connect(transport);

    logger.info('🎧 MCP server connected via stdio transport');

    // Handle signals for graceful shutdown
    process.on('SIGINT', () => {
      logger.info('\n🛑 Stopping server...');
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      logger.info('\n🛑 Stopping server...');
      process.exit(0);
    });
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

main();