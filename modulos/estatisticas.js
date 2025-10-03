import { fetch } from "undici";

export async function fetchEstatisticas({ baseUrl, token }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/estatisticas/`;

    const res = await fetch(url, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json"
        }
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
    }

    return await res.json();
}
