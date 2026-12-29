/** Preview-only Wasp shim. No network, data writes, real session or successful mutations. */
import { useEffect, useState } from 'react';
import type { MyTenant } from '../tenant/types';
type Operation<Input, Output> = (input: Input) => Promise<Output>;
type ExportRow = { id: string; status: string; expiresAt: string };
type AuditRow = { id: string; action: string; createdAt: string };
const previewOnly = 'Esta é uma prévia visual. Execute esta ação no DashGerencial original para acessar os dados reais.';
export const getMyTenants: Operation<undefined, MyTenant[]> = async () => [{ id: 'preview-company', name: 'Empresa de demonstração', slug: 'empresa-demonstracao', role: 'ADMIN' }];
export const listTenantExports: Operation<{ tenantId: string } | undefined, ExportRow[]> = async () => [];
export const listTenantAudit: Operation<{ tenantId: string } | undefined, AuditRow[]> = async () => [];
export const requestTenantExport: Operation<{ tenantId: string; idempotencyKey: string }, void> = async () => { throw new Error(previewOnly); };
export const downloadTenantExport: Operation<{ tenantId: string; exportId: string }, { csv: string }> = async () => { throw new Error(previewOnly); };
export const requestTenantDeletion: Operation<{ tenantId: string; idempotencyKey: string; reason: string; confirmSlug: string }, { status: string; storage: string }> = async () => { throw new Error(previewOnly); };
export function useAction<I, O>(operation: Operation<I, O>) { return operation; }
export function useQuery<I, O>(operation: Operation<I, O>, input: I, options?: { enabled: boolean }) {
  const [data, setData] = useState<O>();
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const enabled = options?.enabled ?? true;
  const key = JSON.stringify(input);
  async function refetch() {
    try { const result = await operation(input); setData(result); setError(null); }
    catch (e) { setError(e instanceof Error ? e : new Error('Não foi possível carregar.')); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (enabled) void refetch(); else setLoading(false); }, [operation, key, enabled]);
  return { data, isLoading, error, refetch };
}
