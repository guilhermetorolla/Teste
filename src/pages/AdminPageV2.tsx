import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { useBackendPermissions } from "@/hooks/useBackendPermissions";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, Plus, Trash2, ChevronDown, ChevronUp, Check, AlertCircle } from "lucide-react";
import { AudioSettings } from "@/components/admin/AudioSettings";
import { BrandingSettings } from "@/components/admin/BrandingSettings";
import { ModuleSettings } from "@/components/admin/ModuleSettings";
import { ProfileAssignment } from "@/components/admin/ProfileAssignment";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

const ROLES = ["ADMIN", "MANAGER", "LEADER", "EMPLOYEE"];

export default function AdminPageV2() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { permissions, rolePermissions, loading, error, fetchRolePermissions, setRolePermission, removeRolePermission, getAllModules } = useBackendPermissions();
  const [expandedRole, setExpandedRole] = useState<string | null>("ADMIN");
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  // Fetch permissions for all roles on mount
  useEffect(() => {
    ROLES.forEach((role) => fetchRolePermissions(role));
  }, []);

  // Check if user is admin
  if (user?.role !== "ADMIN") {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Alert variant="destructive" className="max-w-md">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Você não tem permissão para acessar esta página. Apenas administradores podem gerenciar permissões.
            </AlertDescription>
          </Alert>
        </div>
      </AppLayout>
    );
  }

  const handleTogglePermission = async (role: string, permissionId: string) => {
    try {
      const hasIt = (rolePermissions[role] || []).includes(permissionId);
      if (hasIt) {
        await removeRolePermission(role, permissionId);
        toast({ title: "Permissão removida", description: `Permissão removida do role ${role}` });
      } else {
        await setRolePermission(role, permissionId);
        toast({ title: "Permissão adicionada", description: `Permissão adicionada ao role ${role}` });
      }
    } catch (err) {
      toast({ title: "Erro", description: "Falha ao atualizar permissão", variant: "destructive" });
    }
  };

  const modules = getAllModules();
  const rolePermsCount = (role: string) => (rolePermissions[role] || []).length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <GradientHeader
          title="Administração"
          description="Gerencie permissões, configurações e personalizações do sistema"
          icon={Shield}
        />

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="permissions" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="permissions">Permissões</TabsTrigger>
            <TabsTrigger value="branding">Marca</TabsTrigger>
            <TabsTrigger value="audio">Áudio</TabsTrigger>
            <TabsTrigger value="modules">Módulos</TabsTrigger>
            <TabsTrigger value="profiles">Perfis</TabsTrigger>
          </TabsList>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Permissões por Role</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <p className="text-muted-foreground">Carregando permissões...</p>
                ) : (
                  <div className="space-y-3">
                    {ROLES.map((role) => (
                      <div key={role} className="border rounded-lg p-4">
                        <button
                          onClick={() => setExpandedRole(expandedRole === role ? null : role)}
                          className="w-full flex items-center justify-between hover:bg-muted/50 p-2 rounded transition"
                        >
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{role}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {rolePermsCount(role)} permissões
                            </span>
                          </div>
                          {expandedRole === role ? <ChevronUp /> : <ChevronDown />}
                        </button>

                        {expandedRole === role && (
                          <div className="mt-4 space-y-3 border-t pt-4">
                            {modules.map((module) => {
                              const modulePerms = permissions.filter((p) => p.module === module);
                              return (
                                <div key={module} className="space-y-2">
                                  <h4 className="font-semibold text-sm capitalize">{module}</h4>
                                  <div className="space-y-2 ml-4">
                                    {modulePerms.map((perm) => {
                                      const hasIt = (rolePermissions[role] || []).includes(perm.id);
                                      return (
                                        <label key={perm.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-2 rounded">
                                          <input
                                            type="checkbox"
                                            checked={hasIt}
                                            onChange={() => handleTogglePermission(role, perm.id)}
                                            className="w-4 h-4"
                                          />
                                          <div className="flex-1">
                                            <p className="text-sm font-medium">
                                              {perm.module}:{perm.action}
                                            </p>
                                            {perm.description && (
                                              <p className="text-xs text-muted-foreground">{perm.description}</p>
                                            )}
                                          </div>
                                          {hasIt && <Check className="w-4 h-4 text-green-600" />}
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Permissions Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Resumo de Permissões</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Total de Permissões</p>
                    <p className="text-2xl font-bold">{permissions.length}</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Módulos</p>
                    <p className="text-2xl font-bold">{modules.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Branding Tab */}
          <TabsContent value="branding">
            <BrandingSettings />
          </TabsContent>

          {/* Audio Tab */}
          <TabsContent value="audio">
            <AudioSettings />
          </TabsContent>

          {/* Modules Tab */}
          <TabsContent value="modules">
            <ModuleSettings />
          </TabsContent>

          {/* Profiles Tab */}
          <TabsContent value="profiles">
            <ProfileAssignment />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
