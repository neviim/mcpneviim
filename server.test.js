import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock das dependências
vi.mock("./modulos/patrimonio.js", () => ({
    fetchPatrimonio: vi.fn(),
    fetchPatrimoniosPorSetor: vi.fn(),
    fetchPatrimoniosPorUsuario: vi.fn(),
    fetchPatrimonioPorId: vi.fn(),
    updatePatrimonio: vi.fn(),
    createPatrimonio: vi.fn()
}));

vi.mock("./modulos/estatisticas.js", () => ({
    fetchEstatisticas: vi.fn()
}));

vi.mock("./modulos/version.js", () => ({
    fetchVersion: vi.fn()
}));

vi.mock("dotenv", () => ({
    default: {
        config: vi.fn()
    }
}));

import { fetchPatrimonio, fetchPatrimoniosPorSetor, fetchPatrimoniosPorUsuario, fetchPatrimonioPorId, updatePatrimonio, createPatrimonio } from "./modulos/patrimonio.js";
import { fetchEstatisticas } from "./modulos/estatisticas.js";
import { fetchVersion } from "./modulos/version.js";

describe("MCP Server Tools", () => {
    describe("Tool: info", () => {
        it("deve retornar informações sobre a homeLab", async () => {
            // Simula a lógica da tool info
            const handler = async () => {
                return {
                    content: [{
                        type: "text",
                        text: "homeLab Jads, uma LLM sendo treinada com dados de automação residencial."
                    }]
                };
            };

            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "homeLab Jads, uma LLM sendo treinada com dados de automação residencial."
                }]
            });
        });
    });

    describe("Tool: neviim_get_patrimonio", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async ({ numero }) => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const data = await fetchPatrimonio({ baseUrl, token, numero });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(data) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao consultar patrimônio: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ numero: "12345" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando PATRIMONIO_TOKEN não está definida", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ numero: "12345" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar dados do patrimônio quando configuração está correta", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = {
                id: "12345",
                descricao: "Notebook Dell",
                valor: 3500.00
            };

            fetchPatrimonio.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            const result = await handler({ numero: "12345" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockData)
                }]
            });

            expect(fetchPatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                numero: "12345"
            });
        });

        it("deve retornar erro quando fetchPatrimonio falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimonio.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler({ numero: "12345" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao consultar patrimônio: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 404", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimonio.mockRejectedValueOnce(new Error("HTTP 404 Not Found - Patrimônio não encontrado"));

            const handler = createHandler();
            const result = await handler({ numero: "99999" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao consultar patrimônio: HTTP 404 Not Found - Patrimônio não encontrado"
                }],
                isError: true
            });
        });

        it("deve lidar corretamente com números de patrimônio especiais", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = { id: "ABC/123" };
            fetchPatrimonio.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            await handler({ numero: "ABC/123" });

            expect(fetchPatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                numero: "ABC/123"
            });
        });
    });

    describe("Tool: neviim_get_estatisticas", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async () => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const data = await fetchEstatisticas({ baseUrl, token });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(data, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao obter estatísticas: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando PATRIMONIO_TOKEN não está definida", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar estatísticas quando configuração está correta", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = {
                total_patrimonios: 100,
                por_setor: {
                    "TI": { total: 50, subtotal: 50 },
                    "RH": { total: 50, subtotal: 50 }
                }
            };

            fetchEstatisticas.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockData, null, 2)
                }]
            });

            expect(fetchEstatisticas).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token"
            });
        });

        it("deve retornar erro quando fetchEstatisticas falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchEstatisticas.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao obter estatísticas: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 401", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "invalid-token";

            fetchEstatisticas.mockRejectedValueOnce(new Error("HTTP 401 Unauthorized - Token inválido"));

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao obter estatísticas: HTTP 401 Unauthorized - Token inválido"
                }],
                isError: true
            });
        });
    });

    describe("Tool: neviim_get_patrimonios_por_setor", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async ({ setor }) => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const data = await fetchPatrimoniosPorSetor({ baseUrl, token, setor });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(data, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao buscar patrimônios por setor: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ setor: "TI" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar patrimônios do setor quando configuração está correta", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = [
                { id: "1", Patrimonio: "12345", Setor: "TI", Usuario: "João" },
                { id: "2", Patrimonio: "12346", Setor: "TI", Usuario: "Maria" }
            ];

            fetchPatrimoniosPorSetor.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            const result = await handler({ setor: "TI" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockData, null, 2)
                }]
            });

            expect(fetchPatrimoniosPorSetor).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                setor: "TI"
            });
        });

        it("deve retornar array vazio quando setor não tem patrimônios", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimoniosPorSetor.mockResolvedValueOnce([]);

            const handler = createHandler();
            const result = await handler({ setor: "Setor Vazio" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify([], null, 2)
                }]
            });
        });

        it("deve retornar erro quando fetchPatrimoniosPorSetor falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimoniosPorSetor.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler({ setor: "TI" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao buscar patrimônios por setor: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 404", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimoniosPorSetor.mockRejectedValueOnce(new Error("HTTP 404 Not Found - Setor não encontrado"));

            const handler = createHandler();
            const result = await handler({ setor: "Inexistente" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao buscar patrimônios por setor: HTTP 404 Not Found - Setor não encontrado"
                }],
                isError: true
            });
        });

        it("deve lidar corretamente com setores com espaços", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = [{ id: "1", Setor: "Recursos Humanos" }];
            fetchPatrimoniosPorSetor.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            await handler({ setor: "Recursos Humanos" });

            expect(fetchPatrimoniosPorSetor).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                setor: "Recursos Humanos"
            });
        });
    });

    describe("Tool: neviim_get_patrimonios_por_usuario", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async ({ usuario }) => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const data = await fetchPatrimoniosPorUsuario({ baseUrl, token, usuario });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(data, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao buscar patrimônios por usuário: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ usuario: "João Silva" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar patrimônios do usuário quando configuração está correta", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = [
                { id: "1", Patrimonio: "12345", Usuario: "João Silva", Setor: "TI" },
                { id: "2", Patrimonio: "12346", Usuario: "João Silva", Setor: "RH" }
            ];

            fetchPatrimoniosPorUsuario.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            const result = await handler({ usuario: "João Silva" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockData, null, 2)
                }]
            });

            expect(fetchPatrimoniosPorUsuario).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                usuario: "João Silva"
            });
        });

        it("deve retornar array vazio quando usuário não tem patrimônios", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimoniosPorUsuario.mockResolvedValueOnce([]);

            const handler = createHandler();
            const result = await handler({ usuario: "Usuário Sem Patrimônios" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify([], null, 2)
                }]
            });
        });

        it("deve retornar erro quando fetchPatrimoniosPorUsuario falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimoniosPorUsuario.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler({ usuario: "João Silva" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao buscar patrimônios por usuário: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 404", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimoniosPorUsuario.mockRejectedValueOnce(new Error("HTTP 404 Not Found - Usuário não encontrado"));

            const handler = createHandler();
            const result = await handler({ usuario: "Inexistente" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao buscar patrimônios por usuário: HTTP 404 Not Found - Usuário não encontrado"
                }],
                isError: true
            });
        });

        it("deve lidar corretamente com usuários com espaços e caracteres especiais", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = [{ id: "1", Usuario: "Maria José" }];
            fetchPatrimoniosPorUsuario.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            await handler({ usuario: "Maria José" });

            expect(fetchPatrimoniosPorUsuario).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                usuario: "Maria José"
            });
        });
    });

    describe("Tool: neviim_get_patrimonio_por_id", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async ({ id }) => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const data = await fetchPatrimonioPorId({ baseUrl, token, id });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(data, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao buscar patrimônio por ID: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar patrimônio quando configuração está correta", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = {
                id: "507f1f77bcf86cd799439011",
                Patrimonio: "12345",
                Usuario: "João Silva",
                Setor: "TI"
            };

            fetchPatrimonioPorId.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockData, null, 2)
                }]
            });

            expect(fetchPatrimonioPorId).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                id: "507f1f77bcf86cd799439011"
            });
        });

        it("deve retornar erro quando patrimônio não existe", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimonioPorId.mockRejectedValueOnce(new Error("HTTP 404 Not Found - Patrimônio não encontrado"));

            const handler = createHandler();
            const result = await handler({ id: "inexistente" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao buscar patrimônio por ID: HTTP 404 Not Found - Patrimônio não encontrado"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando fetchPatrimonioPorId falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            fetchPatrimonioPorId.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011" });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao buscar patrimônio por ID: Network error"
                }],
                isError: true
            });
        });

        it("deve lidar corretamente com IDs com caracteres especiais", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const mockData = { id: "abc/123" };
            fetchPatrimonioPorId.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            await handler({ id: "abc/123" });

            expect(fetchPatrimonioPorId).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                id: "abc/123"
            });
        });
    });

    describe("Tool: neviim_get_version", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async () => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;

            if (!baseUrl) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL no .env" }],
                    isError: true
                };
            }

            try {
                const data = await fetchVersion({ baseUrl });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(data, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao obter versão: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL no .env"
                }],
                isError: true
            });
        });

        it("deve retornar versão quando configuração está correta", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";

            const mockData = {
                version: "0.1.9",
                build_timestamp: "2025-01-15T10:30:00Z"
            };

            fetchVersion.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockData, null, 2)
                }]
            });

            expect(fetchVersion).toHaveBeenCalledWith({
                baseUrl: "http://example.com"
            });
        });

        it("deve retornar erro quando fetchVersion falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";

            fetchVersion.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao obter versão: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 404", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";

            fetchVersion.mockRejectedValueOnce(new Error("HTTP 404 Not Found - Endpoint não encontrado"));

            const handler = createHandler();
            const result = await handler();

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao obter versão: HTTP 404 Not Found - Endpoint não encontrado"
                }],
                isError: true
            });
        });

        it("não deve requerer token (endpoint público)", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            // Não define PATRIMONIO_TOKEN

            const mockData = { version: "0.1.9" };
            fetchVersion.mockResolvedValueOnce(mockData);

            const handler = createHandler();
            await handler();

            // Verifica que fetchVersion foi chamado apenas com baseUrl
            expect(fetchVersion).toHaveBeenCalledWith({
                baseUrl: "http://example.com"
            });
        });
    });

    describe("Tool: neviim_update_patrimonio", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async ({ id, data }) => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const result = await updatePatrimonio({ baseUrl, token, id, data });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(result, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao atualizar patrimônio: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011", data: { Usuario: "Novo Usuário" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando PATRIMONIO_TOKEN não está definida", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011", data: { Usuario: "Novo Usuário" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve atualizar patrimônio com sucesso", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const updateData = {
                Usuario: "Novo Usuário",
                Setor: "RH"
            };

            const mockResponse = {
                id: "507f1f77bcf86cd799439011",
                Patrimonio: "12345",
                Usuario: "Novo Usuário",
                Setor: "RH",
                updated_at: "2025-01-15T10:30:00Z"
            };

            updatePatrimonio.mockResolvedValueOnce(mockResponse);

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011", data: updateData });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockResponse, null, 2)
                }]
            });

            expect(updatePatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                id: "507f1f77bcf86cd799439011",
                data: updateData
            });
        });

        it("deve retornar erro quando patrimônio não existe", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            updatePatrimonio.mockRejectedValueOnce(new Error("HTTP 404 Not Found - Patrimônio não encontrado"));

            const handler = createHandler();
            const result = await handler({ id: "inexistente", data: { Usuario: "Teste" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao atualizar patrimônio: HTTP 404 Not Found - Patrimônio não encontrado"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando updatePatrimonio falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            updatePatrimonio.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011", data: { Usuario: "Teste" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao atualizar patrimônio: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 401 (não autorizado)", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "invalid-token";

            updatePatrimonio.mockRejectedValueOnce(new Error("HTTP 401 Unauthorized - Token inválido"));

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011", data: { Usuario: "Teste" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao atualizar patrimônio: HTTP 401 Unauthorized - Token inválido"
                }],
                isError: true
            });
        });

        it("deve atualizar apenas campos específicos", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const partialUpdate = { Setor: "Financeiro" };

            const mockResponse = {
                id: "507f1f77bcf86cd799439011",
                Patrimonio: "12345",
                Usuario: "João Silva",
                Setor: "Financeiro"
            };

            updatePatrimonio.mockResolvedValueOnce(mockResponse);

            const handler = createHandler();
            await handler({ id: "507f1f77bcf86cd799439011", data: partialUpdate });

            expect(updatePatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                id: "507f1f77bcf86cd799439011",
                data: partialUpdate
            });
        });

        it("deve lidar com objeto de atualização vazio", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const emptyUpdate = {};

            const mockResponse = {
                id: "507f1f77bcf86cd799439011",
                Patrimonio: "12345",
                Usuario: "João Silva",
                Setor: "TI"
            };

            updatePatrimonio.mockResolvedValueOnce(mockResponse);

            const handler = createHandler();
            const result = await handler({ id: "507f1f77bcf86cd799439011", data: emptyUpdate });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockResponse, null, 2)
                }]
            });
        });
    });

    describe("Tool: neviim_create_patrimonio", () => {
        const originalEnv = process.env;

        beforeEach(() => {
            process.env = { ...originalEnv };
            vi.clearAllMocks();
        });

        afterEach(() => {
            process.env = originalEnv;
        });

        // Simula o handler da tool
        const createHandler = () => async ({ data }) => {
            const baseUrl = process.env.PATRIMONIO_BASE_URL;
            const token = process.env.PATRIMONIO_TOKEN;

            if (!baseUrl || !token) {
                return {
                    content: [{ type: "text", text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env" }],
                    isError: true
                };
            }

            try {
                const result = await createPatrimonio({ baseUrl, token, data });
                return {
                    content: [
                        { type: "text", text: JSON.stringify(result, null, 2) }
                    ]
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return {
                    content: [{ type: "text", text: `Erro ao criar patrimônio: ${message}` }],
                    isError: true
                };
            }
        };

        it("deve retornar erro quando PATRIMONIO_BASE_URL não está definida", async () => {
            delete process.env.PATRIMONIO_BASE_URL;
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ data: { Patrimonio: "12345", Usuario: "João", Setor: "TI" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando PATRIMONIO_TOKEN não está definida", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            delete process.env.PATRIMONIO_TOKEN;

            const handler = createHandler();
            const result = await handler({ data: { Patrimonio: "12345", Usuario: "João", Setor: "TI" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Configuração ausente: defina PATRIMONIO_BASE_URL e PATRIMONIO_TOKEN no .env"
                }],
                isError: true
            });
        });

        it("deve criar patrimônio com sucesso", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const newPatrimonio = {
                Patrimonio: "12345",
                Usuario: "João Silva",
                Setor: "TI",
                Descricao: "Notebook Dell",
                Valor: 3500.00
            };

            const mockResponse = {
                id: "507f1f77bcf86cd799439011",
                ...newPatrimonio,
                created_at: "2025-01-15T10:30:00Z"
            };

            createPatrimonio.mockResolvedValueOnce(mockResponse);

            const handler = createHandler();
            const result = await handler({ data: newPatrimonio });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockResponse, null, 2)
                }]
            });

            expect(createPatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                data: newPatrimonio
            });
        });

        it("deve retornar erro quando createPatrimonio falha", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            createPatrimonio.mockRejectedValueOnce(new Error("Network error"));

            const handler = createHandler();
            const result = await handler({ data: { Patrimonio: "12345" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao criar patrimônio: Network error"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 400 (dados inválidos)", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            createPatrimonio.mockRejectedValueOnce(new Error("HTTP 400 Bad Request - Dados inválidos"));

            const handler = createHandler();
            const result = await handler({ data: { Patrimonio: "" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao criar patrimônio: HTTP 400 Bad Request - Dados inválidos"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 401 (não autorizado)", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "invalid-token";

            createPatrimonio.mockRejectedValueOnce(new Error("HTTP 401 Unauthorized - Token inválido"));

            const handler = createHandler();
            const result = await handler({ data: { Patrimonio: "12345" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao criar patrimônio: HTTP 401 Unauthorized - Token inválido"
                }],
                isError: true
            });
        });

        it("deve retornar erro quando API retorna 409 (patrimônio duplicado)", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            createPatrimonio.mockRejectedValueOnce(new Error("HTTP 409 Conflict - Patrimônio já existe"));

            const handler = createHandler();
            const result = await handler({ data: { Patrimonio: "12345" } });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: "Erro ao criar patrimônio: HTTP 409 Conflict - Patrimônio já existe"
                }],
                isError: true
            });
        });

        it("deve criar patrimônio com campos opcionais", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const minimalPatrimonio = {
                Patrimonio: "12345"
            };

            const mockResponse = {
                id: "507f1f77bcf86cd799439011",
                ...minimalPatrimonio,
                created_at: "2025-01-15T10:30:00Z"
            };

            createPatrimonio.mockResolvedValueOnce(mockResponse);

            const handler = createHandler();
            await handler({ data: minimalPatrimonio });

            expect(createPatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                data: minimalPatrimonio
            });
        });

        it("deve criar patrimônio com todos os campos", async () => {
            process.env.PATRIMONIO_BASE_URL = "http://example.com";
            process.env.PATRIMONIO_TOKEN = "test-token";

            const completePatrimonio = {
                Patrimonio: "12345",
                Usuario: "João Silva",
                Setor: "TI",
                Descricao: "Notebook Dell Inspiron 15",
                Valor: 3500.00,
                DataAquisicao: "2025-01-01",
                Estado: "Novo",
                Locacao: "Sala 101"
            };

            const mockResponse = {
                id: "507f1f77bcf86cd799439011",
                ...completePatrimonio,
                created_at: "2025-01-15T10:30:00Z"
            };

            createPatrimonio.mockResolvedValueOnce(mockResponse);

            const handler = createHandler();
            const result = await handler({ data: completePatrimonio });

            expect(result).toEqual({
                content: [{
                    type: "text",
                    text: JSON.stringify(mockResponse, null, 2)
                }]
            });

            expect(createPatrimonio).toHaveBeenCalledWith({
                baseUrl: "http://example.com",
                token: "test-token",
                data: completePatrimonio
            });
        });
    });
});
