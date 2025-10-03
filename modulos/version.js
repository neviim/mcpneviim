import { fetch } from "undici";

export async function fetchVersion({ baseUrl }) {
    const url = `${baseUrl.replace(/\/$/, "")}/version`;

    const res = await fetch(url, {
        method: "GET",
        headers: {
            "Accept": "application/json"
        }
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
    }

    return await res.json();
}
