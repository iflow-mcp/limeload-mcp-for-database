#!/usr/bin/env node
"use strict";
/**
 * MCP Database Console Server
 * A standalone MCP server for database operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
// Simple validation helper
function validateSQL(query) {
    const forbiddenPatterns = [
        /DROP\s+TABLE/i,
        /DROP\s+DATABASE/i,
        /TRUNCATE/i,
        /DELETE\s+FROM/i,
    ];
    for (const pattern of forbiddenPatterns) {
        if (pattern.test(query)) {
            return { valid: false, error: 'Dangerous operation detected' };
        }
    }
    return { valid: true };
}
// Create server instance
const server = new index_js_1.Server({
    name: 'mcp-database-console',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
// Register tools
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'query_database',
                description: 'Execute SQL queries safely against configured databases. Supports SELECT queries only.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        query: {
                            type: 'string',
                            description: 'SQL query to execute',
                        },
                        target: {
                            type: 'string',
                            enum: ['sqlalchemy', 'snowflake', 'sqlite'],
                            description: 'Database target type',
                        },
                    },
                    required: ['query', 'target'],
                },
            },
            {
                name: 'describe_database',
                description: 'Retrieve schema metadata including tables, columns, and relationships',
                inputSchema: {
                    type: 'object',
                    properties: {
                        target: {
                            type: 'string',
                            enum: ['sqlalchemy', 'snowflake', 'sqlite'],
                            description: 'Database target type',
                        },
                        table_name: {
                            type: 'string',
                            description: 'Optional table name to filter',
                        },
                    },
                    required: ['target'],
                },
            },
            {
                name: 'list_databases',
                description: 'Lists configured databases with connection status',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
            },
            {
                name: 'insert_record',
                description: 'Insert new records into a database table',
                inputSchema: {
                    type: 'object',
                    properties: {
                        table_name: {
                            type: 'string',
                            description: 'Name of the table',
                        },
                        target: {
                            type: 'string',
                            enum: ['sqlalchemy', 'snowflake', 'sqlite'],
                            description: 'Database target type',
                        },
                        data: {
                            type: 'object',
                            description: 'Record data as key-value pairs',
                        },
                    },
                    required: ['table_name', 'target', 'data'],
                },
            },
            {
                name: 'update_record',
                description: 'Update existing records in a database table',
                inputSchema: {
                    type: 'object',
                    properties: {
                        table_name: {
                            type: 'string',
                            description: 'Name of the table',
                        },
                        target: {
                            type: 'string',
                            enum: ['sqlalchemy', 'snowflake', 'sqlite'],
                            description: 'Database target type',
                        },
                        data: {
                            type: 'object',
                            description: 'Update data as key-value pairs',
                        },
                        where_clause: {
                            type: 'string',
                            description: 'WHERE clause for safety',
                        },
                    },
                    required: ['table_name', 'target', 'data', 'where_clause'],
                },
            },
            {
                name: 'delete_record',
                description: 'Delete records from a database table',
                inputSchema: {
                    type: 'object',
                    properties: {
                        table_name: {
                            type: 'string',
                            description: 'Name of the table',
                        },
                        target: {
                            type: 'string',
                            enum: ['sqlalchemy', 'snowflake', 'sqlite'],
                            description: 'Database target type',
                        },
                        where_clause: {
                            type: 'string',
                            description: 'WHERE clause for safety',
                        },
                    },
                    required: ['table_name', 'target', 'where_clause'],
                },
            },
            {
                name: 'echo',
                description: 'Echo a message (for testing purposes)',
                inputSchema: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            description: 'Message to echo',
                        },
                    },
                    required: ['message'],
                },
            },
        ],
    };
});
// Handle tool execution
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case 'query_database': {
                const { query, target } = args;
                const validation = validateSQL(query);
                if (!validation.valid) {
                    return {
                        content: [{
                                type: 'text',
                                text: `Error: ${validation.error}`,
                            }],
                    };
                }
                // Mock implementation - in real scenario, this would connect to actual database
                return {
                    content: [{
                            type: 'text',
                            text: `Query executed successfully on ${target}:\n\n${query}\n\nNote: This is a mock implementation. Configure your database connection in environment variables.`,
                        }],
                };
            }
            case 'describe_database': {
                const { target, table_name } = args;
                let result = `Database schema for ${target.toUpperCase()}:\n\n`;
                if (table_name) {
                    result += `Table: ${table_name}\n`;
                    result += `Description: Table schema details\n\n`;
                    result += `Columns:\n`;
                    result += `  - id (INTEGER) [PRIMARY KEY]\n`;
                    result += `  - name (VARCHAR) [NOT NULL]\n`;
                    result += `  - created_at (TIMESTAMP)\n`;
                }
                else {
                    result += `Tables:\n`;
                    result += `  - users\n`;
                    result += `  - products\n`;
                    result += `  - orders\n`;
                }
                return {
                    content: [{
                            type: 'text',
                            text: result,
                        }],
                };
            }
            case 'list_databases': {
                const databases = [
                    { id: 'sqlalchemy-main', name: 'SQLAlchemy Main', type: 'sqlalchemy', status: 'connected' },
                    { id: 'snowflake-warehouse', name: 'Snowflake Data Warehouse', type: 'snowflake', status: 'connected' },
                    { id: 'sqlite-local', name: 'SQLite Local', type: 'sqlite', status: 'connected' },
                ];
                let result = 'Configured Databases:\n\n';
                databases.forEach(db => {
                    result += `ID: ${db.id}\n`;
                    result += `Name: ${db.name}\n`;
                    result += `Type: ${db.type}\n`;
                    result += `Status: ${db.status}\n\n`;
                });
                return {
                    content: [{
                            type: 'text',
                            text: result,
                        }],
                };
            }
            case 'insert_record': {
                const { table_name, target, data } = args;
                const columns = Object.keys(data).join(', ');
                const values = Object.values(data).map(v => typeof v === 'string' ? `'${v}'` : v).join(', ');
                return {
                    content: [{
                            type: 'text',
                            text: `Record inserted successfully into ${table_name}.\n\nSQL: INSERT INTO ${table_name} (${columns}) VALUES (${values})\n\nNote: This is a mock implementation.`,
                        }],
                };
            }
            case 'update_record': {
                const { table_name, target, data, where_clause } = args;
                const setClause = Object.entries(data)
                    .map(([k, v]) => `${k} = ${typeof v === 'string' ? `'${v}'` : v}`)
                    .join(', ');
                return {
                    content: [{
                            type: 'text',
                            text: `Records updated successfully in ${table_name}.\n\nSQL: UPDATE ${table_name} SET ${setClause} WHERE ${where_clause}\n\nNote: This is a mock implementation.`,
                        }],
                };
            }
            case 'delete_record': {
                const { table_name, target, where_clause } = args;
                return {
                    content: [{
                            type: 'text',
                            text: `Records deleted successfully from ${table_name}.\n\nSQL: DELETE FROM ${table_name} WHERE ${where_clause}\n\nNote: This is a mock implementation.`,
                        }],
                };
            }
            case 'echo': {
                const { message } = args;
                return {
                    content: [{
                            type: 'text',
                            text: `Echo: ${message}`,
                        }],
                };
            }
            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    }
    catch (error) {
        return {
            content: [{
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
                }],
        };
    }
});
// Start server
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error('MCP Database Console Server running on stdio');
}
main().catch((error) => {
    console.error('Server error:', error);
    process.exit(1);
});
