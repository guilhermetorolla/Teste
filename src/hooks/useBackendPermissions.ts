import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

export interface BackendPermission {
  id: string;
  module: string;
  action: string;
  description: string | null;
  createdAt: string;
}

export interface RolePermissions {
  role: string;
  permissions: BackendPermission[];
}

export function useBackendPermissions() {
  const { token } = useAuth();
  const [permissions, setPermissions] = useState<BackendPermission[]>([]);
  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

  // Fetch all permissions
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchPermissions = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/permissions`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) throw new Error("Failed to fetch permissions");

        const data = await response.json();
        setPermissions(data.data || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error fetching permissions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, [token, API_URL]);

  // Fetch role permissions
  const fetchRolePermissions = async (role: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/permissions/roles/${role}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error(`Failed to fetch permissions for role ${role}`);

      const data = await response.json();
      const permIds = data.data?.map((p: BackendPermission) => p.id) || [];
      setRolePermissions((prev) => ({ ...prev, [role]: permIds }));
    } catch (err) {
      console.error(`Error fetching role permissions for ${role}:`, err);
    }
  };

  // Set role permission
  const setRolePermission = async (role: string, permissionId: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/permissions/roles/${role}/${permissionId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to set role permission");

      // Update local state
      setRolePermissions((prev) => ({
        ...prev,
        [role]: [...(prev[role] || []), permissionId],
      }));
    } catch (err) {
      console.error("Error setting role permission:", err);
      throw err;
    }
  };

  // Remove role permission
  const removeRolePermission = async (role: string, permissionId: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/permissions/roles/${role}/${permissionId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to remove role permission");

      // Update local state
      setRolePermissions((prev) => ({
        ...prev,
        [role]: (prev[role] || []).filter((id) => id !== permissionId),
      }));
    } catch (err) {
      console.error("Error removing role permission:", err);
      throw err;
    }
  };

  // Check if role has permission
  const hasPermission = (role: string, module: string, action: string): boolean => {
    const rolePerms = rolePermissions[role] || [];
    const permission = permissions.find((p) => p.module === module && p.action === action);
    return permission ? rolePerms.includes(permission.id) : false;
  };

  // Get permissions by module
  const getPermissionsByModule = (module: string): BackendPermission[] => {
    return permissions.filter((p) => p.module === module);
  };

  // Get all modules
  const getAllModules = (): string[] => {
    return Array.from(new Set(permissions.map((p) => p.module))).sort();
  };

  return {
    permissions,
    rolePermissions,
    loading,
    error,
    fetchRolePermissions,
    setRolePermission,
    removeRolePermission,
    hasPermission,
    getPermissionsByModule,
    getAllModules,
  };
}
