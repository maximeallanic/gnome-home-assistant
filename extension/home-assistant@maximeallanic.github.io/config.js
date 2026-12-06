// Settings of the extension that are not secret (pure logic, no gi://): the Home Assistant URL and the label names
// that tell the extension what to show. The access token is never here: it lives in the keyring (credentials.js).

// Defaults of the schema, repeated for callers that have no Gio.Settings (tests, the HA package generator).
export const DEFAULT_LABELS = Object.freeze({topbar: 'gnome-topbar', alert: 'gnome-topbar-alert', grid: 'gnome-grid'});

// "https://ha.example.org:8123/" -> "https://ha.example.org:8123". null when it is not an http(s) URL with a host.
export function normalizeUrl(text) {
    const url = String(text ?? '').trim().replace(/\/+$/, '');
    return /^https?:\/\/[^\s/?#]+(?:\/[^\s?#]*)?$/i.test(url) ? url : null;
}

const LOCAL_SUFFIXES = ['.local', '.lan', '.home.arpa', '.localdomain'];

// Is this host name or address this computer or on the local network? Pure text rules, no resolver: loopback, private
// and link-local IPv4, loopback / link-local / unique-local IPv6, "localhost", mDNS (.local), the usual home-router
// suffixes, and a bare host name (no dot: resolved by the local resolver or /etc/hosts).
export function isLocalHost(host) {
    const h = String(host ?? '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (h === '')
        return false;
    const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
    if (v4) {
        const [a, b] = [Number(v4[1]), Number(v4[2])];
        return a === 127 || a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
            (a === 169 && b === 254);
    }
    if (h.includes(':'))
        return h === '::1' || /^fe[89ab][0-9a-f]:/.test(h) || /^f[cd][0-9a-f]{2}:/.test(h);
    return h === 'localhost' || !h.includes('.') || LOCAL_SUFFIXES.some(s => h.endsWith(s));
}

// May the access token be sent to this address? https always; http only on the local network, because the token is
// long-lived and travels in clear text over http. `url` is a result of normalizeUrl.
export function isTokenSafeUrl(url) {
    const m = /^(https?):\/\/(?:[^@/]*@)?(\[[^\]]*\]|[^:/]*)/i.exec(String(url ?? ''));
    return Boolean(m) && (m[1].toLowerCase() === 'https' || isLocalHost(m[2]));
}

// Label names compare like Home Assistant shows them: case-insensitive, surrounding blanks ignored.
export function normalizeLabel(text, fallback) {
    const name = String(text ?? '').trim().toLowerCase();
    return name === '' ? fallback : name;
}

// The label names from the settings (a Gio.Settings, or any object with get_string).
export function readLabels(settings) {
    return {
        topbar: normalizeLabel(settings.get_string('topbar-label'), DEFAULT_LABELS.topbar),
        alert: normalizeLabel(settings.get_string('alert-label'), DEFAULT_LABELS.alert),
        grid: normalizeLabel(settings.get_string('grid-label'), DEFAULT_LABELS.grid),
    };
}

// label_id of the label called `name` in HA's label registry, or null.
export function labelId(labels, name) {
    return labels.find(l => String(l.name ?? '').trim().toLowerCase() === name)?.label_id ?? null;
}
