import { describe, expect, it } from 'vitest';
import { requestTenantExport, requestTenantDeletion, downloadTenantExport, listTenantExports, listTenantAudit } from '../preview/operations';

describe('Visual preview never performs real operations', () => {
  it('does not claim a successful export', async () => {
    await expect(requestTenantExport({ tenantId: 'preview-company', idempotencyKey: 'test' })).rejects.toThrow('prévia visual');
  });
  it('does not claim a successful deletion', async () => {
    await expect(requestTenantDeletion({ tenantId: 'preview-company', idempotencyKey: 'test', reason: 'Motivo de teste', confirmSlug: 'empresa-demonstracao' })).rejects.toThrow('prévia visual');
  });
  it('never supplies a fabricated download', async () => {
    await expect(downloadTenantExport({ tenantId: 'preview-company', exportId: 'test' })).rejects.toThrow('prévia visual');
  });
  it('does not invent export or audit records', async () => {
    expect(await listTenantExports({tenantId:'preview-company'})).toEqual([]);
    expect(await listTenantAudit({tenantId:'preview-company'})).toEqual([]);
  });
});
