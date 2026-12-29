import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "wasp/client/auth";
import { getMyTenants, useQuery } from "wasp/client/operations";
import { roleHasPermission, type Permission } from "../core/roles";
import type { MyTenant } from "./types";

const ACTIVE_TENANT_STORAGE_KEY = "dashcom:activeTenantId";

type TenantContextValue = {
  /** Empresas das quais o usuário é membro. */
  tenants: MyTenant[];
  /** Empresa ativa (persistida no navegador; cai para a primeira se inválida). */
  activeTenant: MyTenant | null;
  isLoading: boolean;
  setActiveTenant: (tenantId: string) => void;
  /** Permissão do usuário na empresa ativa. */
  hasPermission: (permission: Permission) => boolean;
};

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading: isUserLoading } = useAuth();

  const [storedTenantId, setStoredTenantId] = useState<string | null>(() =>
    typeof window === "undefined"
      ? null
      : window.localStorage.getItem(ACTIVE_TENANT_STORAGE_KEY),
  );

  const { data: tenants, isLoading: isTenantsLoading } = useQuery(
    getMyTenants,
    undefined,
    { enabled: !!user },
  );

  const activeTenant = useMemo(() => {
    if (!tenants || tenants.length === 0) {
      return null;
    }
    return (
      tenants.find((tenant) => tenant.id === storedTenantId) ?? tenants[0] ?? null
    );
  }, [tenants, storedTenantId]);

  // Mantém o armazenamento coerente com o que o usuário de fato acessa.
  useEffect(() => {
    if (activeTenant && activeTenant.id !== storedTenantId) {
      window.localStorage.setItem(ACTIVE_TENANT_STORAGE_KEY, activeTenant.id);
      setStoredTenantId(activeTenant.id);
    }
  }, [activeTenant, storedTenantId]);

  const setActiveTenant = useCallback((tenantId: string) => {
    window.localStorage.setItem(ACTIVE_TENANT_STORAGE_KEY, tenantId);
    setStoredTenantId(tenantId);
  }, []);

  const hasPermission = useCallback(
    (permission: Permission) =>
      activeTenant !== null && roleHasPermission(activeTenant.role, permission),
    [activeTenant],
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      tenants: tenants ?? [],
      activeTenant,
      isLoading: isUserLoading || (!!user && isTenantsLoading),
      setActiveTenant,
      hasPermission,
    }),
    [
      tenants,
      activeTenant,
      isUserLoading,
      isTenantsLoading,
      user,
      setActiveTenant,
      hasPermission,
    ],
  );

  return (
    <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
  );
}

export function useActiveTenant(): TenantContextValue {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error(
      "useActiveTenant deve ser usado dentro de <TenantProvider>.",
    );
  }
  return context;
}
