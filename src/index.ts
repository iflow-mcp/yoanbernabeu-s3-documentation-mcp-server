#!/usr/bin/env node

/**
 * Entry point for S3 Documentation MCP Server
 * Supports both HTTP and stdio transports based on MCP_TRANSPORT env var
 */

import { S3DocMCPServer } from './server.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { logger } from './config/index.js';

async function main() {
  try {
    logger.info('══════════════════════════════════════════════════');
    logger.info('   S3 Documentation MCP Server');
    logger.info('══════════════════════════════════════════════════\n');

    // Create and initialize server
    const server = new S3DocMCPServer();
    await server.initialize();

    // Check transport mode
    const transportMode = process.env.MCP_TRANSPORT || 'http';

    if (transportMode === 'stdio') {
      // Redirect logs to stderr for stdio mode
      // (stdout is used for MCP protocol messages)
      const originalLog = console.log;
      console.log = (...args) => console.error(...args);

      logger.info('🎧 Using stdio transport');

      // Create stdio transport
      const transport = new StdioServerTransport();

      // Connect server to transport
      await server.connect(transport);

      logger.info('✅ MCP server connected via stdio transport');
    } else {
      // Default: HTTP mode
      logger.info('🌐 Using HTTP transport');
      await server.start();
    }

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