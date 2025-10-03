import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchVersion } from "./version.js";

// Mock do undici fetch
vi.mock("undici", () => ({
    fetch: vi.fn()
}));

import { fetch } from "undici";

describe("fetchVersion", () => {
    const mockBaseUrl = "http://example.com";

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deve fazer requisição com URL e headers corretos", async () => {
        const mockData = {
            version: "0.1.9",
            build_timestamp: "2025-01-15T10:30:00Z"
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchVersion({ baseUrl: mockBaseUrl });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/version",
            {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            }
        );
    });

    it("deve retornar dados de versão quando requisição é bem-sucedida", async () => {
        const mockData = {
            version: "0.1.9",
            build_timestamp: "2025-01-15T10:30:00Z"
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        const result = await fetchVersion({ baseUrl: mockBaseUrl });

        expect(result).toEqual(mockData);
    });

    it("deve remover barra final da baseUrl", async () => {
        const mockData = { version: "0.1.9" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchVersion({ baseUrl: "http://example.com/" });

        expect(fetch).toHaveBeenCalledWith(
            "http://example.com/version",
            expect.any(Object)
        );
    });

    it("deve lançar erro quando resposta não é ok", async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
            text: async () => "Endpoint não encontrado"
        });

        await expect(
            fetchVersion({ baseUrl: mockBaseUrl })
        ).rejects.toThrow("HTTP 404 Not Found - Endpoint não encontrado");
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
            fetchVersion({ baseUrl: mockBaseUrl })
        ).rejects.toThrow("HTTP 500 Internal Server Error");
    });

    it("deve lançar erro quando requisição falha completamente", async () => {
        fetch.mockRejectedValueOnce(new Error("Network error"));

        await expect(
            fetchVersion({ baseUrl: mockBaseUrl })
        ).rejects.toThrow("Network error");
    });

    it("deve funcionar sem autenticação (endpoint público)", async () => {
        const mockData = { version: "0.1.9" };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockData
        });

        await fetchVersion({ baseUrl: mockBaseUrl });

        // Verifica que não há header de Authorization
        expect(fetch).toHaveBeenCalledWith(
            expect.any(String),
            expect.objectContaining({
                headers: {
                    "Accept": "application/json"
                }
            })
        );
    });
});
