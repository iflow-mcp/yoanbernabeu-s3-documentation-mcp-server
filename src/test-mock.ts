#!/usr/bin/env node

/**
 * Mock MCP server for testing purposes
 * Simulates the S3 Documentation MCP Server without external dependencies
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

async function main() {
  // Redirect logs to stderr for stdio mode
  const originalLog = console.log;
  console.log = (...args) => console.error(...args);

  console.error('══════════════════════════════════════════════════');
  console.error('   S3 Documentation MCP Server (Mock Test Mode)');
  console.error('══════════════════════════════════════════════════\n');

  // Create MCP server
  const server = new McpServer(
    {
      name: 's3-doc-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        resources: {
          listChanged: true,
        },
      },
    }
  );

  // Register search_documentation tool
  server.registerTool(
    'search_documentation',
    {
      title: 'Search Documentation',
      description: 'Semantic search in documentation stored on S3. Uses local embeddings and a vector store to find the most relevant passages.',
      inputSchema: {
        query: z.string().describe('Question or search query to perform in the documentation'),
        max_results: z.number().optional().describe('Maximum number of results (default: 4)'),
      },
    },
    async ({ query, max_results = 4 }) => {
      const result = {
        results: [
          {
            content: `Mock result for query: "${query}"`,
            source: 'mock://docs/example.md',
            score: 0.95,
            chunk_info: 'chunk 1 of 5',
          },
        ],
        context: `This is a mock response for the search query: "${query}"`,
        total_results: 1,
      };

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
        structuredContent: result,
      };
    }
  );

  // Register refresh_index tool
  server.registerTool(
    'refresh_index',
    {
      title: 'Refresh Index',
      description: 'Refreshes the documentation index by synchronizing with S3.',
      inputSchema: {
        force: z.boolean().optional().describe('Force complete reindexing'),
      },
    },
    async ({ force = false }) => {
      const result = {
        success: true,
        message: force ? 'Full reindex completed (mock)' : 'Incremental sync completed (mock)',
        metrics: {
          duration_seconds: 0.5,
          documents_scanned: 0,
          documents_added: 0,
          documents_modified: 0,
          documents_deleted: 0,
          documents_unchanged: 0,
          errors_count: 0,
        },
      };

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
        structuredContent: result,
        isError: !result.success,
      };
    }
  );

  // Register get_full_document tool
  server.registerTool(
    'get_full_document',
    {
      title: 'Get Full Document',
      description: 'Retrieves the complete content of a Markdown file from S3.',
      inputSchema: {
        s3_key: z.string().describe('S3 document key'),
      },
    },
    async ({ s3_key }) => {
      const result = {
        s3_key,
        content: `# Mock Document\n\nThis is a mock document for ${s3_key}.\n\nIn a real implementation, this would contain the actual content from S3.`,
        metadata: {
          size_bytes: 150,
          last_modified: new Date().toISOString(),
          etag: 'mock-etag-123',
          chunk_count: 1,
        },
      };

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
        structuredContent: result,
      };
    }
  );

  console.error('✅ MCP tools registered');

  // Create stdio transport
  const transport = new StdioServerTransport();

  // Connect server to transport
  await server.connect(transport);

  console.error('🎧 MCP server connected via stdio transport');
  console.error('✅ Mock server ready for testing');

  // Handle signals for graceful shutdown
  process.on('SIGINT', () => {
    console.error('\n🛑 Stopping server...');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.error('\n🛑 Stopping server...');
    process.exit(0);
  });
}

main().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});