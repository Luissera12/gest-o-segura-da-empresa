import type { TenantRole } from "../core/roles";

/** Empresa (tenant) tal como o cliente a enxerga, com o papel do usuário. */
export type MyTenant = {
  id: string;
  name: string;
  slug: string;
  role: TenantRole;
};
