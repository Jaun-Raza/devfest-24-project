const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

export type TrafficSource = "nfc" | "qr" | "direct";
export type AnalyticsRange = "today" | "7d" | "30d" | "all";
export type AnalyticsInterval = "day" | "week" | "month";
export type LinkType = "instagram" | "facebook" | "twitter" | "snapchat" | "tiktok" | "website" | "email" | "phone" | "whatsapp" | "other";

export interface AnalyticsData {
    totals: {
        views: number;
        uniqueVisitors: number;
        clicks: number;
        nfc: number;
        qr: number;
        direct: number;
    };
    sources: { source: TrafficSource; count: number; percentage: number }[];
    series: { period: string; views: number; clicks: number }[];
    clickBreakdown: { linkType: LinkType; count: number }[];
    topLinks: { linkType: LinkType; label: string; count: number }[];
    topProfiles: { profileId: string; name: string; cardId: string | null; views: number; clicks: number }[];
    profiles: { profileId: string; name: string }[];
}

interface AnalyticsQuery {
    token: string;
    range: AnalyticsRange;
    interval: AnalyticsInterval;
    profileId: string;
}

interface AnalyticsResponse {
    success: boolean;
    data?: AnalyticsData;
    error?: string;
}

const getVisitorId = (): string => {
    const key = "taruf_visitor_id";
    try {
        const existing = localStorage.getItem(key);
        if (existing) return existing;
        const created = crypto.randomUUID();
        localStorage.setItem(key, created);
        return created;
    } catch {
        return crypto.randomUUID();
    }
};

const normalizeSource = (value: string | null): TrafficSource => {
    const source = (value ?? "").toLowerCase();
    return source === "nfc" || source === "qr" ? source : "direct";
};

export const detectLinkType = (href: string): LinkType => {
    const value = href.trim().toLowerCase();
    if (value.startsWith("mailto:")) return "email";
    if (value.startsWith("tel:")) return "phone";
    if (/^https?:\/\/([a-z0-9-]+\.)*(wa\.me|whatsapp\.com)(\/|$|\?)/.test(value)) return "whatsapp";
    if (/^https?:\/\/([a-z0-9-]+\.)*(instagram\.com|instagr\.am)(\/|$|\?)/.test(value)) return "instagram";
    if (/^https?:\/\/([a-z0-9-]+\.)*(facebook\.com|fb\.com|fb\.me)(\/|$|\?)/.test(value)) return "facebook";
    if (/^https?:\/\/([a-z0-9-]+\.)*(twitter\.com|x\.com)(\/|$|\?)/.test(value)) return "twitter";
    if (/^https?:\/\/([a-z0-9-]+\.)*snapchat\.com(\/|$|\?)/.test(value)) return "snapchat";
    if (/^https?:\/\/([a-z0-9-]+\.)*tiktok\.com(\/|$|\?)/.test(value)) return "tiktok";
    if (/^https?:\/\//.test(value)) return "website";
    return "other";
};

const send = (body: Record<string, unknown>): void => {
    fetch(`${BASE_URL}/analytics/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        keepalive: true
    }).catch(() => undefined);
};

export const trackView = (link: string, rawSource: string | null): void => {
    send({
        link,
        type: "view",
        source: normalizeSource(rawSource),
        visitorId: getVisitorId()
    });
};

export const trackClick = (link: string, rawSource: string | null, href: string, label: string): void => {
    send({
        link,
        type: "click",
        source: normalizeSource(rawSource),
        visitorId: getVisitorId(),
        linkType: detectLinkType(href),
        linkLabel: label.trim().slice(0, 60)
    });
};

export const getAnalytics = async ({ token, ...query }: AnalyticsQuery): Promise<AnalyticsResponse> => {
    try {
        const res = await fetch(`${BASE_URL}/analytics/overview`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ ...query, tzOffset: new Date().getTimezoneOffset() })
        });
        return await res.json();
    } catch {
        return { success: false, error: "Failed to fetch analytics" };
    }
};