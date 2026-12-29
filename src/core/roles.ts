/**
 * Papéis e permissões de empresa.
 *
 * Este módulo é seguro para o cliente: não importa nada de `wasp/server`.
 * Assim, a mesma matriz de permissões decide o que aparece no menu (cliente) e
 * o que é autorizado nas operations (servidor).
 */

/** Papéis de empresa (espelha o enum `TenantRole` do Prisma). */
export type TenantRole = "ADMIN" | "MANAGER" | "EMPLOYEE";

export type Permission =
  | "tenant:read"
  | "member:invite"
  | "member:deactivate"
  | "seller:read"
  | "seller:manage"
  | "billing:read"
  | "billing:manage"
  | "channel:read"
  | "channel:manage"
  | "conversation:read"
  | "exclusion:read"
  | "exclusion:manage"
  | "optout:read"
  | "optout:review"
  | "knowledge:read"
  | "knowledge:draft"
  | "knowledge:publish"
  | "analysis:read"
  | "analysis:manage"
  | "review:read"
  | "review:submit"
  | "review:resolve"
  | "metrics:read"
  | "metrics:manage"
  | "alert:read"
  | "alert:manage"
  | "privacy:export"
  | "privacy:delete"
  | "audit:read"
  | "media:read"
  | "funnel:read"
  | "funnel:move"
  | "funnel:assign"
  | "funnel:configure"
  | "funnel:confirm"
  | "integration:read"
  | "integration:manage";

export const ROLE_PERMISSIONS: Record<TenantRole, readonly Permission[]> = {
  ADMIN: [
    "tenant:read",
    "member:invite",
    "member:deactivate",
    "seller:read",
    "seller:manage",
    "billing:read",
    "billing:manage",
    "channel:read",
    "channel:manage",
    "conversation:read",
    "exclusion:read",
    "exclusion:manage",
    "optout:read",
    "optout:review",
    "knowledge:read",
    "knowledge:draft",
    "knowledge:publish",
    "analysis:read",
    "analysis:manage",
    "review:read",
    "review:submit",
    "review:resolve",
    "metrics:read",
    "metrics:manage",
    "alert:read",
    "alert:manage",
    "privacy:export",
    "privacy:delete",
    "audit:read",
    "media:read",
    "funnel:read",
    "funnel:move",
    "funnel:assign",
    "funnel:configure",
    "funnel:confirm",
    "integration:read",
    "integration:manage",
  ],
  MANAGER: [
    "tenant:read",
    "seller:read",
    "seller:manage",
    "billing:read",
    "channel:read",
    "conversation:read",
    "exclusion:read",
    "optout:read",
    "optout:review",
    "knowledge:read",
    "knowledge:draft",
    "analysis:read",
    "analysis:manage",
    "review:read",
    "review:submit",
    "metrics:read",
    "metrics:manage",
    "alert:read",
    "alert:manage",
    "audit:read",
    "media:read",
    "funnel:read",
    "funnel:move",
    "funnel:assign",
    "funnel:configure",
    "funnel:confirm",
    "integration:read",
  ],
  EMPLOYEE: [
    "tenant:read",
    "seller:read",
    "conversation:read",
    "analysis:read",
    "review:read",
    "metrics:read",
    "alert:read",
    "media:read",
    "funnel:read",
    "funnel:move",
  ],
};

export function roleHasPermission(
  role: TenantRole,
  permission: Permission,
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
