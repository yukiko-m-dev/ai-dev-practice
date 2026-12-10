export async function apiClient(endpoint, options = {}) {
    const url = `/api${endpoint}`;

    const defaultHeaders = {
        'Content-Type': 'application/json',
    };

    const response = await fetch(url, {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || data?.error) {
        const errorObject = data?.error || {
            code: 'INTERNAL_ERROR',
            message: 'サーバーでエラーが発生しました',
        };
        throw errorObject;
    }

    return data;
}