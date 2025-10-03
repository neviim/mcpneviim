import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchPatrimonio, fetchPatrimoniosPorSetor, fetchPatrimoniosPorUsuario, fetchPatrimonioPorId } from "./patrimonio.js";

// Mock do undici fetch
vi.mock("undici", () => ({
    fetch: vi.fn()
}));

import { fetch } from "undici";

describe("fetchPatrimonio", () => {
    const mockBaseUrl = "http://example.com";
    const mockToken = "test-token-123";
    const mockNumero = "12345";

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deve fazer requisição com URL e headers corretos", async () => {
        const mockData = { id: "12345", descricao: "Patrimônio Teste" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimonio({ baseUrl: mockBaseUrl, token: mockToken, numero: mockNumero });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/patrimonio/12345",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${mockToken}`,
                    "Accept": "application/json"
                }
            }
        );
    });

    it("deve retornar dados parseados quando requisição é bem-sucedida", async () => {
        const mockData = {
            id: "12345",
            descricao: "Notebook Dell",
            valor: 3500.00
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchPatrimonio({
            baseUrl: mockBaseUrl,
            token: mockToken,
            numero: mockNumero
        });

        expect(result).toEqual(mockData);
    });

    it("deve remover barra final da baseUrl", async () => {
        const mockData = { id: "12345" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimonio({
            baseUrl: "http://example.com/",
            token: mockToken,
            numero: mockNumero
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/patrimonio/12345",
            expect.any(Object)
        );
    });

    it("deve fazer encoding correto do número do patrimônio", async () => {
        const mockData = { id: "123/456" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimonio({
            baseUrl: mockBaseUrl,
            token: mockToken,
            numero: "123/456"
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/patrimonio/123%2F456",
            expect.any(Object)
        );
    });

    it("deve lançar erro quando resposta não é ok", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
            text: async () => "Patrimônio não encontrado"
        });

        await expect(
            fetchPatrimonio({ baseUrl: mockBaseUrl, token: mockToken, numero: mockNumero })
        ).rejects.toThrow("HTTP 404 Not Found - Patrimônio não encontrado");
    });

    it("deve lançar erro com status quando não há texto de resposta", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
            text: async () => {
                throw new Error("Cannot read text");
            }
        });

        await expect(
            fetchPatrimonio({ baseUrl: mockBaseUrl, token: mockToken, numero: mockNumero })
        ).rejects.toThrow("HTTP 500 Internal Server Error");
    });

    it("deve lançar erro quando requisição falha completamente", async () => {
        fetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(
            fetchPatrimonio({ baseUrl: mockBaseUrl, token: mockToken, numero: mockNumero })
        ).rejects.toThrow("Network error");
    });
});

describe("fetchPatrimoniosPorSetor", () => {
    const mockBaseUrl = "http://example.com";
    const mockToken = "test-token-123";
    const mockSetor = "TI";

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deve fazer requisição com URL e headers corretos", async () => {
        const mockData = [
            { id: "1", Patrimonio: "12345", Setor: "TI" },
            { id: "2", Patrimonio: "12346", Setor: "TI" }
        ];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimoniosPorSetor({ baseUrl: mockBaseUrl, token: mockToken, setor: mockSetor });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/setor/TI",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${mockToken}`,
                    "Accept": "application/json"
                }
            }
        );
    });

    it("deve retornar array de patrimônios quando requisição é bem-sucedida", async () => {
        const mockData = [
            { id: "1", Patrimonio: "12345", Setor: "TI", Usuario: "João" },
            { id: "2", Patrimonio: "12346", Setor: "TI", Usuario: "Maria" },
            { id: "3", Patrimonio: "12347", Setor: "TI", Usuario: "Pedro" }
        ];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchPatrimoniosPorSetor({
            baseUrl: mockBaseUrl,
            token: mockToken,
            setor: mockSetor
        });

        expect(result).toEqual(mockData);
        expect(result).toHaveLength(3);
    });

    it("deve remover barra final da baseUrl", async () => {
        const mockData = [];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimoniosPorSetor({
            baseUrl: "http://example.com/",
            token: mockToken,
            setor: mockSetor
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/setor/TI",
            expect.any(Object)
        );
    });

    it("deve fazer encoding correto do nome do setor", async () => {
        const mockData = [];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimoniosPorSetor({
            baseUrl: mockBaseUrl,
            token: mockToken,
            setor: "Recursos Humanos"
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/setor/Recursos%20Humanos",
            expect.any(Object)
        );
    });

    it("deve retornar array vazio quando setor não tem patrimônios", async () => {
        const mockData = [];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchPatrimoniosPorSetor({
            baseUrl: mockBaseUrl,
            token: mockToken,
            setor: "Setor Vazio"
        });

        expect(result).toEqual([]);
        expect(result).toHaveLength(0);
    });

    it("deve lançar erro quando resposta não é ok", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
            text: async () => "Setor não encontrado"
        });

        await expect(
            fetchPatrimoniosPorSetor({ baseUrl: mockBaseUrl, token: mockToken, setor: mockSetor })
        ).rejects.toThrow("HTTP 404 Not Found - Setor não encontrado");
    });

    it("deve lançar erro quando requisição falha", async () => {
        fetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(
            fetchPatrimoniosPorSetor({ baseUrl: mockBaseUrl, token: mockToken, setor: mockSetor })
        ).rejects.toThrow("Network error");
    });
});

describe("fetchPatrimoniosPorUsuario", () => {
    const mockBaseUrl = "http://example.com";
    const mockToken = "test-token-123";
    const mockUsuario = "João Silva";

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deve fazer requisição com URL e headers corretos", async () => {
        const mockData = [
            { id: "1", Patrimonio: "12345", Usuario: "João Silva" },
            { id: "2", Patrimonio: "12346", Usuario: "João Silva" }
        ];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimoniosPorUsuario({ baseUrl: mockBaseUrl, token: mockToken, usuario: mockUsuario });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/usuario/Jo%C3%A3o%20Silva",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${mockToken}`,
                    "Accept": "application/json"
                }
            }
        );
    });

    it("deve retornar array de patrimônios quando requisição é bem-sucedida", async () => {
        const mockData = [
            { id: "1", Patrimonio: "12345", Usuario: "João Silva", Setor: "TI" },
            { id: "2", Patrimonio: "12346", Usuario: "João Silva", Setor: "TI" },
            { id: "3", Patrimonio: "12347", Usuario: "João Silva", Setor: "RH" }
        ];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchPatrimoniosPorUsuario({
            baseUrl: mockBaseUrl,
            token: mockToken,
            usuario: mockUsuario
        });

        expect(result).toEqual(mockData);
        expect(result).toHaveLength(3);
    });

    it("deve remover barra final da baseUrl", async () => {
        const mockData = [];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimoniosPorUsuario({
            baseUrl: "http://example.com/",
            token: mockToken,
            usuario: mockUsuario
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/usuario/Jo%C3%A3o%20Silva",
            expect.any(Object)
        );
    });

    it("deve fazer encoding correto do nome do usuário", async () => {
        const mockData = [];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimoniosPorUsuario({
            baseUrl: mockBaseUrl,
            token: mockToken,
            usuario: "Maria José"
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/usuario/Maria%20Jos%C3%A9",
            expect.any(Object)
        );
    });

    it("deve retornar array vazio quando usuário não tem patrimônios", async () => {
        const mockData = [];

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchPatrimoniosPorUsuario({
            baseUrl: mockBaseUrl,
            token: mockToken,
            usuario: "Usuário Sem Patrimônios"
        });

        expect(result).toEqual([]);
        expect(result).toHaveLength(0);
    });

    it("deve lançar erro quando resposta não é ok", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
            text: async () => "Usuário não encontrado"
        });

        await expect(
            fetchPatrimoniosPorUsuario({ baseUrl: mockBaseUrl, token: mockToken, usuario: mockUsuario })
        ).rejects.toThrow("HTTP 404 Not Found - Usuário não encontrado");
    });

    it("deve lançar erro quando requisição falha", async () => {
        fetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(
            fetchPatrimoniosPorUsuario({ baseUrl: mockBaseUrl, token: mockToken, usuario: mockUsuario })
        ).rejects.toThrow("Network error");
    });
});

describe("fetchPatrimonioPorId", () => {
    const mockBaseUrl = "http://example.com";
    const mockToken = "test-token-123";
    const mockId = "507f1f77bcf86cd799439011";

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deve fazer requisição com URL e headers corretos", async () => {
        const mockData = {
            id: "507f1f77bcf86cd799439011",
            Patrimonio: "12345",
            Usuario: "João Silva",
            Setor: "TI"
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimonioPorId({ baseUrl: mockBaseUrl, token: mockToken, id: mockId });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/507f1f77bcf86cd799439011",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${mockToken}`,
                    "Accept": "application/json"
                }
            }
        );
    });

    it("deve retornar dados do patrimônio quando requisição é bem-sucedida", async () => {
        const mockData = {
            id: "507f1f77bcf86cd799439011",
            Patrimonio: "12345",
            Usuario: "João Silva",
            Setor: "TI",
            "Tipo de equipamento": "Notebook"
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchPatrimonioPorId({
            baseUrl: mockBaseUrl,
            token: mockToken,
            id: mockId
        });

        expect(result).toEqual(mockData);
    });

    it("deve remover barra final da baseUrl", async () => {
        const mockData = { id: "507f1f77bcf86cd799439011" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimonioPorId({
            baseUrl: "http://example.com/",
            token: mockToken,
            id: mockId
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/507f1f77bcf86cd799439011",
            expect.any(Object)
        );
    });

    it("deve fazer encoding correto do ID", async () => {
        const mockData = { id: "abc/123" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchPatrimonioPorId({
            baseUrl: mockBaseUrl,
            token: mockToken,
            id: "abc/123"
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/patrimonios/abc%2F123",
            expect.any(Object)
        );
    });

    it("deve lançar erro quando patrimônio não é encontrado", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
            text: async () => "Patrimônio não encontrado"
        });

        await expect(
            fetchPatrimonioPorId({ baseUrl: mockBaseUrl, token: mockToken, id: "inexistente" })
        ).rejects.toThrow("HTTP 404 Not Found - Patrimônio não encontrado");
    });

    it("deve lançar erro com status quando não há texto de resposta", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
            text: async () => {
                throw new Error("Cannot read text");
            }
        });

        await expect(
            fetchPatrimonioPorId({ baseUrl: mockBaseUrl, token: mockToken, id: mockId })
        ).rejects.toThrow("HTTP 500 Internal Server Error");
    });

    it("deve lançar erro quando requisição falha", async () => {
        fetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(
            fetchPatrimonioPorId({ baseUrl: mockBaseUrl, token: mockToken, id: mockId })
        ).rejects.toThrow("Network error");
    });
});
