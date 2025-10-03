import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"; 
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import dotenv from "dotenv";
import { z } from "zod";
import { fetchPatrimonio, fetchPatrimoniosPorSetor, fetchPatrimoniosPorUsuario, fetchPatrimonioPorId, updatePatrimonio, createPatrimonio } from "./modulos/patrimonio.js";
import { fetchEstatisticas } from "./modulos/estatisticas.js";
import { fetchVersion } from "./modulos/version.js";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Carrega variáveis de ambiente (sempre relativo a este arquivo)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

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

// Tool de consulta de patrimônio
server.registerTool(
    "neviim_get_patrimonio",
    {
        title: "Obter Patrimônio (compat)",
        description: "Retorna informações de um patrimônio pelo número.",
        inputSchema: {
            numero: z.string().min(1, "Informe o número do patrimônio").describe("Número do patrimônio a consultar")
        }
    },
    async ({ numero }) => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:get_patrimonio chamado", numero, baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const data = await fetchPatrimonio({ baseUrl, token, numero });
            return {
                content: [
                    { type: "text", text: JSON.stringify(data) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:get_patrimonio", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao consultar patrimônio: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de estatísticas
server.registerTool(
    "neviim_get_estatisticas",
    {
        title: "Obter Estatísticas",
        description: "Retorna estatísticas sobre os patrimônios: total, totais por setor, tipo de equipamento e locação.",
        inputSchema: {}
    },
    async () => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:get_estatisticas chamado", baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const data = await fetchEstatisticas({ baseUrl, token });
            return {
                content: [
                    { type: "text", text: JSON.stringify(data, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:get_estatisticas", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao obter estatísticas: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de consulta de patrimônios por setor
server.registerTool(
    "neviim_get_patrimonios_por_setor",
    {
        title: "Obter Patrimônios por Setor",
        description: "Busca todos os patrimônios de um setor específico.",
        inputSchema: {
            setor: z.string().min(1, "Informe o nome do setor").describe("Nome do setor para buscar patrimônios")
        }
    },
    async ({ setor }) => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:get_patrimonios_por_setor chamado", setor, baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const data = await fetchPatrimoniosPorSetor({ baseUrl, token, setor });
            return {
                content: [
                    { type: "text", text: JSON.stringify(data, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:get_patrimonios_por_setor", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao buscar patrimônios por setor: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de consulta de patrimônios por usuário
server.registerTool(
    "neviim_get_patrimonios_por_usuario",
    {
        title: "Obter Patrimônios por Usuário",
        description: "Busca todos os patrimônios de um usuário específico.",
        inputSchema: {
            usuario: z.string().min(1, "Informe o nome do usuário").describe("Nome do usuário para buscar patrimônios")
        }
    },
    async ({ usuario }) => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:get_patrimonios_por_usuario chamado", usuario, baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const data = await fetchPatrimoniosPorUsuario({ baseUrl, token, usuario });
            return {
                content: [
                    { type: "text", text: JSON.stringify(data, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:get_patrimonios_por_usuario", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao buscar patrimônios por usuário: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de consulta de patrimônio por ID
server.registerTool(
    "neviim_get_patrimonio_por_id",
    {
        title: "Obter Patrimônio por ID",
        description: "Busca um patrimônio específico pelo seu ID único.",
        inputSchema: {
            id: z.string().min(1, "Informe o ID do patrimônio").describe("ID único do patrimônio a consultar")
        }
    },
    async ({ id }) => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:get_patrimonio_por_id chamado", id, baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const data = await fetchPatrimonioPorId({ baseUrl, token, id });
            return {
                content: [
                    { type: "text", text: JSON.stringify(data, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:get_patrimonio_por_id", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao buscar patrimônio por ID: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de consulta de versão da API
server.registerTool(
    "neviim_get_version",
    {
        title: "Obter Versão da API",
        description: "Retorna a versão da aplicação e o timestamp do build.",
        inputSchema: {}
    },
    async () => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;

        if (!baseUrl) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:get_version chamado", baseUrlPresent: Boolean(baseUrl) } });
            const data = await fetchVersion({ baseUrl });
            return {
                content: [
                    { type: "text", text: JSON.stringify(data, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:get_version", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao obter versão: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de atualização de patrimônio
server.registerTool(
    "neviim_update_patrimonio",
    {
        title: "Atualizar Patrimônio",
        description: "Atualiza informações de um patrimônio específico pelo seu ID.",
        inputSchema: {
            id: z.string().min(1, "Informe o ID do patrimônio").describe("ID único do patrimônio a atualizar"),
            data: z.record(z.any()).describe("Dados a serem atualizados no patrimônio (objeto JSON)")
        }
    },
    async ({ id, data }) => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:update_patrimonio chamado", id, updateData: data, baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const result = await updatePatrimonio({ baseUrl, token, id, data });
            return {
                content: [
                    { type: "text", text: JSON.stringify(result, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:update_patrimonio", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao atualizar patrimônio: ${message}` }],
                isError: true
            };
        }
    }
)

// Tool de criação de patrimônio
server.registerTool(
    "neviim_create_patrimonio",
    {
        title: "Criar Patrimônio",
        description: "Cria um novo registro de patrimônio.",
        inputSchema: {
            data: z.record(z.any()).describe("Dados do novo patrimônio (objeto JSON)")
        }
    },
    async ({ data }) => {
        const baseUrl = process.env.PATRIMONIO_BASE_URL;
        const token = process.env.PATRIMONIO_TOKEN;

        if (!baseUrl || !token) {
            return {
                content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                isError: true
            };
        }

        try {
            await server.sendLoggingMessage({ level: "info", data: { message: "neviim:create_patrimonio chamado", createData: data, baseUrlPresent: Boolean(baseUrl), tokenPresent: Boolean(token) } });
            const result = await createPatrimonio({ baseUrl, token, data });
            return {
                content: [
                    { type: "text", text: JSON.stringify(result, null, 2) }
                ]
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            await server.sendLoggingMessage({ level: "error", data: { message: "erro neviim:create_patrimonio", error: message } });
            return {
                content: [{ type: "text", text: `Erro ao criar patrimônio: ${message}` }],
                isError: true
            };
        }
    }
)

const transport = new StdioServerTransport();
await server.connect(transport);
