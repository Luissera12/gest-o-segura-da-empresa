import { ShieldAlert } from "lucide-react";
import { useAuth } from "wasp/client/auth";
import { Link as WaspRouterLink } from "@tanstack/react-router";

export function AccessDeniedPage() {
  const { data: user } = useAuth();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-20">
      <div className="text-center">
        <ShieldAlert className="text-muted-foreground mx-auto mb-4 size-12" />
        <h1 className="mb-2 text-3xl font-bold">Acesso negado</h1>
        <p className="text-muted-foreground mb-8">
          Você não tem permissão para ver esta página.
        </p>
        <WaspRouterLink
          to="/"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-block rounded-lg px-8 py-3 font-semibold transition duration-300"
        >
          Voltar ao início
        </WaspRouterLink>
      </div>
    </div>
  );
}
