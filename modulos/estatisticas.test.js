import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchEstatisticas } from "./estatisticas.js";

// Mock do undici fetch
vi.mock("undici", () => ({
    fetch: vi.fn()
}));

import { fetch } from "undici";

describe("fetchEstatisticas", () => {
    const mockBaseUrl = "http://example.com";
    const mockToken = "test-token-123";

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deve fazer requisição com URL e headers corretos", async () => {
        const mockData = {
            total_patrimonios: 100,
            por_setor: {
                "TI": { total: 30, subtotal: 30 },
                "RH": { total: 20, subtotal: 20 }
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchEstatisticas({ baseUrl: mockBaseUrl, token: mockToken });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/estatisticas/",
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
            total_patrimonios: 150,
            por_setor: {
                "TI": { total: 50, subtotal: 50 },
                "Administrativo": { total: 100, subtotal: 100 }
            },
            por_tipo_equipamento: {
                "Notebook": { total: 80, subtotal: 80 },
                "Desktop": { total: 70, subtotal: 70 }
            },
            por_locacao: {
                "Próprio": { total: 120, subtotal: 120 },
                "Alugado": { total: 30, subtotal: 30 }
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchEstatisticas({
            baseUrl: mockBaseUrl,
            token: mockToken
        });

        expect(result).toEqual(mockData);
    });

    it("deve remover barra final da baseUrl", async () => {
        const mockData = { total_patrimonios: 10 };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchEstatisticas({
            baseUrl: "http://example.com/",
            token: mockToken
        });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/api/v1/estatisticas/",
            expect.any(Object)
        );
    });

    it("deve lançar erro quando resposta não é ok", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 401,
            statusText: "Unauthorized",
            text: async () => "Token inválido"
        });

        await expect(
            fetchEstatisticas({ baseUrl: mockBaseUrl, token: mockToken })
        ).rejects.toThrow("HTTP 401 Unauthorized - Token inválido");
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
            fetchEstatisticas({ baseUrl: mockBaseUrl, token: mockToken })
        ).rejects.toThrow("HTTP 500 Internal Server Error");
    });

    it("deve lançar erro quando requisição falha completamente", async () => {
        fetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(
            fetchEstatisticas({ baseUrl: mockBaseUrl, token: mockToken })
        ).rejects.toThrow("Network error");
    });

    it("deve lidar com estatísticas vazias", async () => {
        const mockData = {
            total_patrimonios: 0,
            por_setor: {},
            por_tipo_equipamento: {},
            por_locacao: {}
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchEstatisticas({
            baseUrl: mockBaseUrl,
            token: mockToken
        });

        expect(result).toEqual(mockData);
    });
});
