import React from "react";
import { useBackendPermissions } from "@/hooks/useBackendPermissions";

interface PermissionGateProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAll?: boolean;
}

/**
 * PermissionGate component that conditionally renders content based on user permissions
 * 
 * @param permission - Single permission string (e.g., "users:edit") or comma-separated permissions
 * @param children - Content to render if user has permission
 * @param fallback - Content to render if user doesn't have permission (default: null)
 * @param requireAll - If true, user must have ALL permissions; if false, user needs ANY permission
 * 
 * @example
 * // Single permission
 * <PermissionGate permission="users:delete">
 *   <Button onClick={deleteUser}>Delete</Button>
 * </PermissionGate>
 * 
 * // Multiple permissions (user needs any one)
 * <PermissionGate permission="users:edit,users:delete">
 *   <div>Edit or Delete User</div>
 * </PermissionGate>
 * 
 * // Multiple permissions (user needs all)
 * <PermissionGate permission="users:edit,users:delete" requireAll>
 *   <div>Edit AND Delete User</div>
 * </PermissionGate>
 * 
 * // With fallback
 * <PermissionGate permission="admin:manage" fallback={<p>Access Denied</p>}>
 *   <AdminPanel />
 * </PermissionGate>
 */
export function PermissionGate({
  permission,
  children,
  fallback = null,
  requireAll = false,
}: PermissionGateProps) {
  const { hasPermission, hasAllPermissions } = useBackendPermissions();

  const permissions = permission.split(",").map((p) => p.trim());

  const isAllowed = requireAll
    ? hasAllPermissions(...permissions)
    : permissions.some((p) => hasPermission(p));

  if (!isAllowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface PermissionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  permission: string;
  children: React.ReactNode;
  requireAll?: boolean;
}

/**
 * PermissionButton component that disables button if user doesn't have permission
 * 
 * @example
 * <PermissionButton permission="users:delete" onClick={deleteUser}>
 *   Delete User
 * </PermissionButton>
 */
export function PermissionButton({
  permission,
  children,
  requireAll = false,
  ...props
}: PermissionButtonProps) {
  const { hasPermission, hasAllPermissions } = useBackendPermissions();

  const permissions = permission.split(",").map((p) => p.trim());
  const isAllowed = requireAll
    ? hasAllPermissions(...permissions)
    : permissions.some((p) => hasPermission(p));

  return (
    <button
      {...props}
      disabled={!isAllowed || props.disabled}
      title={!isAllowed ? "Você não tem permissão para esta ação" : props.title}
    >
      {children}
    </button>
  );
}

interface PermissionWrapperProps {
  permission: string;
  children: React.ReactNode;
  requireAll?: boolean;
  className?: string;
}

/**
 * PermissionWrapper component that hides entire section if user doesn't have permission
 * 
 * @example
 * <PermissionWrapper permission="admin:view" className="admin-section">
 *   <AdminPanel />
 * </PermissionWrapper>
 */
export function PermissionWrapper({
  permission,
  children,
  requireAll = false,
  className,
}: PermissionWrapperProps) {
  const { hasPermission, hasAllPermissions } = useBackendPermissions();

  const permissions = permission.split(",").map((p) => p.trim());
  const isAllowed = requireAll
    ? hasAllPermissions(...permissions)
    : permissions.some((p) => hasPermission(p));

  if (!isAllowed) {
    return null;
  }

  return <div className={className}>{children}</div>;
}
