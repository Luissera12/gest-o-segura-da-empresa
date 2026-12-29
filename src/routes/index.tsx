import { createFileRoute } from '@tanstack/react-router';
import { PreviewShell } from '@/preview/PreviewShell';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Dados da empresa · DashGerencial' },
    { name: 'description', content: 'Gerencie a exportação, a exclusão de conteúdo e o histórico de auditoria da sua empresa.' },
    { property: 'og:title', content: 'Dados da empresa · DashGerencial' },
    { property: 'og:description', content: 'Dados da sua empresa, sob seu controle.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PreviewShell,
});
