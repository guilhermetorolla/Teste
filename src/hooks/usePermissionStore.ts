import { useState, useCallback } from "react";
import { PermissionProfile, DEFAULT_PROFILES } from "@/data/permissionTypes";

const STORAGE_KEY = "reconhece:permission-profiles";
const ASSIGNMENT_KEY = "reconhece:profile-assignments";

function loadProfiles(): PermissionProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [...DEFAULT_PROFILES];
  } catch {
    return [...DEFAULT_PROFILES];
  }
}

function saveProfiles(profiles: PermissionProfile[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

// Map of userId -> profileId
function loadAssignments(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ASSIGNMENT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAssignments(assignments: Record<string, string>) {
  localStorage.setItem(ASSIGNMENT_KEY, JSON.stringify(assignments));
}

export function usePermissionStore() {
  const [profiles, setProfiles] = useState<PermissionProfile[]>(loadProfiles);
  const [assignments, setAssignments] = useState<Record<string, string>>(loadAssignments);

  const addProfile = useCallback((profile: Omit<PermissionProfile, "id" | "createdAt">) => {
    const newProfile: PermissionProfile = {
      ...profile,
      id: `profile-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProfiles((prev) => {
      const next = [...prev, newProfile];
      saveProfiles(next);
      return next;
    });
    return newProfile;
  }, []);

  const updateProfile = useCallback((id: string, updates: Partial<PermissionProfile>) => {
    setProfiles((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      saveProfiles(next);
      return next;
    });
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setProfiles((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveProfiles(next);
      return next;
    });
  }, []);

  const assignProfile = useCallback((userId: string, profileId: string) => {
    setAssignments((prev) => {
      const next = { ...prev, [userId]: profileId };
      saveAssignments(next);
      return next;
    });
  }, []);

  const getProfileForUser = useCallback(
    (userId: string): PermissionProfile | null => {
      const profileId = assignments[userId];
      if (!profileId) return null;
      return profiles.find((p) => p.id === profileId) ?? null;
    },
    [assignments, profiles]
  );

  const hasPermission = useCallback(
    (userId: string, permissionKey: string): boolean => {
      const profile = getProfileForUser(userId);
      if (!profile) return true; // no profile assigned = full access (admin mock)
      return profile.permissions.includes(permissionKey);
    },
    [getProfileForUser]
  );

  return {
    profiles,
    assignments,
    addProfile,
    updateProfile,
    deleteProfile,
    assignProfile,
    getProfileForUser,
    hasPermission,
  };
}
