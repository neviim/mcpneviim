import { fetch } from "undici";

export async function fetchPatrimonio({ baseUrl, token, numero }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/patrimonios/patrimonio/${encodeURIComponent(numero)}`;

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

export async function fetchPatrimoniosPorSetor({ baseUrl, token, setor }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/patrimonios/setor/${encodeURIComponent(setor)}`;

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

export async function fetchPatrimoniosPorUsuario({ baseUrl, token, usuario }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/patrimonios/usuario/${encodeURIComponent(usuario)}`;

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

export async function fetchPatrimonioPorId({ baseUrl, token, id }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/patrimonios/${encodeURIComponent(id)}`;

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

export async function updatePatrimonio({ baseUrl, token, id, data }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/patrimonios/${encodeURIComponent(id)}`;

    const res = await fetch(url, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
    }

    return await res.json();
}

export async function createPatrimonio({ baseUrl, token, data }) {
    const url = `${baseUrl.replace(/\/$/, "")}/api/v1/patrimonios/`;

    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
    }

    return await res.json();
}
