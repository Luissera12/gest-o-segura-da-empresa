import { useEffect, useState } from 'react';
import { Building2, ChevronRight, Database, ShieldCheck, Moon, Sun, PanelLeft, BarChart3, CircleHelp, LockKeyhole } from 'lucide-react';
import { PrivacyPage } from '../ops/PrivacyPage';
import { TenantProvider } from '../tenant/TenantProvider';
import { Button } from '@/components/ui/button';

export function PreviewShell() {
  const [dark, setDark] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMounted(true), []);
  return <div className={`${dark ? 'dark' : ''} dashboard-shell`}>
    <aside className={`app-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Navegação da conta">
      <div className="brand"><span className="brand-icon"><BarChart3 size={21} strokeWidth={2.5} aria-hidden="true" /></span><span>Dash<span className="brand-light">Gerencial</span></span></div>
      <div className="workspace"><div className="workspace-icon"><Building2 size={18} aria-hidden="true" /></div><div><strong>Minha empresa</strong><span>Ambiente de prévia</span></div></div>
      <div className="sidebar-label">CONTA</div>
      <button className="sidebar-active" onClick={() => setMenuOpen(false)} aria-current="page"><Database size={18} aria-hidden="true" />Dados da empresa<span /></button>
      <div className="sidebar-bottom"><ShieldCheck size={22} aria-hidden="true" /><strong>Segurança em primeiro lugar</strong><p>Controle os dados da sua empresa em um só lugar.</p><div><LockKeyhole size={13} aria-hidden="true" /> Gestão responsável de dados</div></div>
      <div className="sidebar-footer">DashGerencial <span>© 2026</span></div>
    </aside>
    <div className="app-main">
      <header className="topbar">
        <Button className="mobile-menu" variant="ghost" size="icon" aria-label="Abrir navegação" onClick={() => setMenuOpen(!menuOpen)}><PanelLeft /></Button>
        <nav aria-label="Localização" className="breadcrumb"><span>Conta</span><ChevronRight size={14} aria-hidden="true" /><strong>Dados da empresa</strong></nav>
        <div className="header-actions">{mounted && <Button variant="ghost" size="icon" aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button>}<span className="header-divider" /><div className="user-avatar" aria-hidden="true">DG</div><span className="user-label">Prévia visual</span></div>
      </header>
      <main className="page-content"><div className="page-eyebrow"><span /> CONFIGURAÇÕES DA CONTA</div><TenantProvider><PrivacyPage /></TenantProvider>
        <div className="preview-disclosure"><CircleHelp size={15} aria-hidden="true" /><p>Prévia de apresentação · Nenhum dado real é acessado, exportado ou excluído neste ambiente.</p></div>
      </main>
    </div>
  </div>;
}
