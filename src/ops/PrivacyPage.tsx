import { ArrowDownToLine, FileArchive, History, ShieldCheck, Trash2, TriangleAlert, Info, LockKeyhole, Clock3 } from "lucide-react";
import { FormEvent, useState } from "react";
import {
  downloadTenantExport,
  listTenantAudit,
  listTenantExports,
  requestTenantDeletion,
  requestTenantExport,
  useAction,
  useQuery,
} from "wasp/client/operations";
import { AccessDeniedPage } from "../client/components/AccessDeniedPage";
import { PageFrame, PageLoading, PageNoTenant } from "../client/components/layout/PageFrame";
import { PageHeader } from "../client/components/layout/PageHeader";
import { EmptyState } from "../client/components/patterns/EmptyState";
import { SectionCard } from "../client/components/patterns/SectionCard";
import { Alert, AlertDescription } from "../client/components/ui/alert";
import { Badge } from "../client/components/ui/badge";
import { Button } from "../client/components/ui/button";
import { Input } from "../client/components/ui/input";
import { Label } from "../client/components/ui/label";
import { useActiveTenant } from "../tenant/TenantProvider";

const EXPORT_STATUS: Record<string, string> = {
  PENDING: "Em preparação",
  READY: "Pronta",
  EXPIRED: "Vencida",
  FAILED: "Falhou",
};

const AUDIT_LABEL: Record<string, string> = {
  EXPORT_REQUEST: "Pedido de exportação",
  EXPORT_DOWNLOAD: "Download da exportação",
  DELETION_COMPLETED: "Exclusão concluída",
};

const whenFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function deletionMessage(status: string, storage: string): string {
  if (status === "FAILED") return "A exclusão não foi concluída. Nenhum arquivo foi declarado como apagado.";
  if (status === "COMPLETED" && storage === "SKIPPED_NONE") {
    return "O conteúdo desta empresa foi excluído. Não havia arquivo de objeto para apagar. A auditoria permanece.";
  }
  if (status === "COMPLETED" && storage === "DELETED") {
    return "O conteúdo e os arquivos desta empresa foram excluídos. A auditoria permanece.";
  }
  if (status === "COMPLETED") return "A exclusão foi concluída. A auditoria permanece.";
  return "A exclusão foi registrada.";
}

export function PrivacyPage() {
  const { activeTenant, isLoading, hasPermission } = useActiveTenant();
  const canExport = hasPermission("privacy:export");
  const canDelete = hasPermission("privacy:delete");
  const canAudit = hasPermission("audit:read");
  const exportsQuery = useQuery(
    listTenantExports,
    activeTenant && canExport ? { tenantId: activeTenant.id } : undefined,
  );
  const audit = useQuery(
    listTenantAudit,
    activeTenant && canAudit ? { tenantId: activeTenant.id } : undefined,
  );
  const requestExport = useAction(requestTenantExport);
  const download = useAction(downloadTenantExport);
  const requestDeletion = useAction(requestTenantDeletion);
  const [reason, setReason] = useState("");
  const [confirmSlug, setConfirmSlug] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState("");

  if (isLoading) return <PageLoading />;
  if (!activeTenant) return <PageNoTenant />;
  if (!canExport && !canAudit) return <AccessDeniedPage />;

  async function onExport() {
    if (!activeTenant) return;
    setNotice("");
    setActionError("");
    setBusy("export");
    try {
      await requestExport({
        tenantId: activeTenant.id,
        idempotencyKey: `manual-${Date.now()}`,
      });
      setNotice("Exportação pronta. O link de desenvolvimento vale 15 minutos e não é uma política de retenção.");
      await exportsQuery.refetch();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível exportar.");
    } finally {
      setBusy("");
    }
  }

  async function onDownload(exportId: string) {
    if (!activeTenant) return;
    setNotice("");
    setActionError("");
    setBusy(exportId);
    try {
      const row = await download({ tenantId: activeTenant.id, exportId });
      const file = new Blob([row.csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "exportacao.csv";
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice("O arquivo foi gerado. Ele contém os dados desta empresa.");
      await exportsQuery.refetch();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível baixar a exportação.");
      await exportsQuery.refetch();
    } finally {
      setBusy("");
    }
  }

  async function onDelete(event: FormEvent) {
    event.preventDefault();
    if (!activeTenant) return;
    setNotice("");
    setActionError("");
    setBusy("delete");
    try {
      const row = await requestDeletion({
        tenantId: activeTenant.id,
        idempotencyKey: `delete-${activeTenant.id}`,
        reason,
        confirmSlug,
      });
      setNotice(deletionMessage(row.status, row.storage));
      await audit.refetch();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "A exclusão não foi concluída.");
    } finally {
      setBusy("");
    }
  }

  return (
    <PageFrame>
      <PageHeader
        title="Dados da empresa"
        description="Gerencie os dados da sua empresa com segurança e transparência."
      />

      <div className="scope-note"><ShieldCheck size={18} aria-hidden="true" /><span>As ações nesta página se aplicam <strong>somente à empresa ativa.</strong> Os dados de outras empresas não são afetados.</span></div>

      {notice ? (
        <Alert role="status">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}
      {actionError ? (
        <Alert role="alert" variant="destructive">
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="data-grid grid items-start gap-6 lg:grid-cols-2">
      {canExport ? (
        <SectionCard
          className="export-card"
          title="Exportação"
          description="Exporte as mensagens da empresa em um arquivo CSV."
        >
          <div className="section-icon"><ArrowDownToLine size={22} aria-hidden="true" /></div>
          <div className="export-details"><div><FileArchive size={18} aria-hidden="true" /><span>Mensagens da empresa <span className="detail-tag">CSV</span></span></div><div><LockKeyhole size={18} aria-hidden="true" /><span>O segredo da conexão não é incluído</span></div></div>
          <Button className="export-button mt-4" type="button" disabled={busy === "export"} onClick={() => void onExport()}>
            <ArrowDownToLine aria-hidden="true" />{busy === "export" ? "Exportando…" : "Exportar dados da empresa"}
          </Button>
          <div className="subsection-title"><h3>Histórico de exportações</h3><span>{exportsQuery.data?.length ?? 0}</span></div>
          {exportsQuery.isLoading ? <p className="mt-3 text-sm text-muted-foreground">Carregando exportações…</p> : null}
          {exportsQuery.error ? (
            <Alert variant="destructive" className="mt-3">
              <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>Não foi possível carregar as exportações.</span>
                <Button type="button" variant="outline" onClick={() => void exportsQuery.refetch()}>
                  Tentar novamente
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}
          {exportsQuery.data && exportsQuery.data.length === 0 ? (
            <EmptyState icon={FileArchive} title="Nenhuma exportação ainda" description="Suas exportações aparecerão aqui. Comece exportando os dados da empresa." />
          ) : null}
          <ul className="mt-3 flex flex-col gap-2">
            {exportsQuery.data?.map((item) => (
              <li key={item.id} className="flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm">
                  <Badge variant="outline">{EXPORT_STATUS[item.status] ?? item.status}</Badge>
                  {" · "}até {whenFormat.format(new Date(item.expiresAt))}
                </p>
                <Button type="button" variant="outline" disabled={busy === item.id} onClick={() => void onDownload(item.id)}>
                  {busy === item.id ? "Baixando…" : "Baixar"}
                </Button>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}

      {canDelete ? (
        <SectionCard
          className="deletion-card"
          title="Exclusão de conteúdo da empresa"
          description="Remova o conteúdo vinculado à empresa ativa."
        >
        <div className="section-icon danger-icon"><Trash2 size={22} aria-hidden="true" /></div>
        <div className="danger-note"><TriangleAlert size={18} aria-hidden="true" /><div><strong>Esta ação é irreversível</strong><p>A empresa, os membros e os registros de auditoria serão mantidos. A confirmação usa o identificador da empresa.</p></div></div>
        <form onSubmit={(event) => void onDelete(event)}>
          <div className="mt-5 grid gap-2">
            <Label htmlFor="delete-reason">Motivo</Label>
            <Input
              id="delete-reason"
              placeholder="Descreva o motivo da exclusão"
              aria-describedby="reason-help"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              minLength={8}
            />
            <p id="reason-help" className="field-help">Informe um motivo com pelo menos 8 caracteres.</p>
          </div>
          <div className="mt-5 grid gap-2">
            <Label htmlFor="delete-slug">Identificador da empresa</Label>
            <Input
              id="delete-slug"
              placeholder="Digite o identificador para confirmar"
              aria-describedby="slug-help"
              value={confirmSlug}
              onChange={(event) => setConfirmSlug(event.target.value)}
              required
            />
            <p id="slug-help" className="field-help">Use o identificador exato da empresa que deseja excluir.</p>
          </div>
          <Button className="delete-button mt-5" type="submit" variant="destructive" disabled={busy === "delete" || reason.trim().length < 8}>
            <Trash2 aria-hidden="true" />{busy === "delete" ? "Excluindo…" : "Excluir conteúdo"}
          </Button>
        </form>
        <p className="storage-note"><Info size={14} aria-hidden="true" /><span>A exclusão de arquivos só é informada quando um arquivo foi efetivamente apagado.</span></p>
        </SectionCard>
      ) : null}

      {canAudit ? (
        <SectionCard className="audit-card lg:col-span-2" title="Auditoria" description="Acompanhe o histórico de ações relacionadas aos dados da empresa.">
          <div className="section-icon"><History size={22} aria-hidden="true" /></div>
          <span className="audit-badge"><ShieldCheck size={14} aria-hidden="true" /> Histórico preservado</span>
          {audit.isLoading ? <p className="mt-3 text-sm text-muted-foreground">Carregando auditoria…</p> : null}
          {audit.error ? (
            <Alert variant="destructive" className="mt-3">
              <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>Não foi possível carregar a auditoria.</span>
                <Button type="button" variant="outline" onClick={() => void audit.refetch()}>
                  Tentar novamente
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}
          {audit.data && audit.data.length === 0 ? (
            <EmptyState icon={History} title="Nenhum evento registrado" description="Pedidos de exportação, downloads e exclusões concluídas aparecerão aqui." />
          ) : null}
          <ul className="mt-3 flex flex-col gap-2">
            {audit.data?.map((event) => (
              <li key={event.id} className="audit-event text-sm"><History size={16} aria-hidden="true" />
                <span className="font-medium">{AUDIT_LABEL[event.action] ?? event.action}</span>
                <span className="text-muted-foreground"> · {whenFormat.format(new Date(event.createdAt))}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}
      </div>
      <div className="page-footnote"><LockKeyhole size={14} aria-hidden="true" /><span>Seus dados, sob seu controle.</span><span className="dev-note"><Clock3 size={14} aria-hidden="true" /> O link de desenvolvimento vale 15 minutos. Consulte o texto público em Privacidade.</span></div>
    </PageFrame>
  );
}
