import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"; 
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// Cria o servidor MCP
const server = new McpServer({ name: "neviim", version: "0.1.1" });

// Registra o tool de informações
server.registerTool(
    "info", {
        title: "Informações de Neviim",
        description: "Retorna alguns dados da homeLab Jads.",
        inputSchema: {}
    },
    async () => {
        return {
            content: [{
                type: "text",
                text: "homeLab Jads, uma LLM sendo treinada com dados de automação residencial."
            }]
        };
    }
)

const transport = new StdioServerTransport();
await server.connect(transport);
