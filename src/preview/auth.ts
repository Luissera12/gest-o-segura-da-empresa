/** Visual preview only; never establishes an authenticated session. */
export function useAuth() { return { data: { id: 'preview-user' }, isLoading: false }; }
