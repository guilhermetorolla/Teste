import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { usePermissionStore } from "@/hooks/usePermissionStore";
import { ALL_PERMISSIONS, PERMISSION_GROUPS, type PermissionProfile } from "@/data/permissionTypes";
import { Shield, Users, Plus, Pencil, Trash2, ChevronDown, ChevronUp, Check, Palette, Settings, UserCog, Volume2 } from "lucide-react";
import { AudioSettings } from "@/components/admin/AudioSettings";
import { BrandingSettings } from "@/components/admin/BrandingSettings";
import { ModuleSettings } from "@/components/admin/ModuleSettings";
import { ProfileAssignment } from "@/components/admin/ProfileAssignment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function AdminPage() {
  const { profiles, addProfile, updateProfile, deleteProfile } = usePermissionStore();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<PermissionProfile | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPermissions, setFormPermissions] = useState<string[]>([]);

  const openNew = () => {
    setEditingProfile(null);
    setFormName("");
    setFormTitle("");
    setFormDescription("");
    setFormPermissions([]);
    setDialogOpen(true);
  };

  const openEdit = (profile: PermissionProfile) => {
    setEditingProfile(profile);
    setFormName(profile.name);
    setFormTitle(profile.title);
    setFormDescription(profile.description);
    setFormPermissions([...profile.permissions]);
    setDialogOpen(true);
  };

  const togglePermission = (key: string) => {
    setFormPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleGroup = (groupKey: string) => {
    const groupPerms = ALL_PERMISSIONS.filter((p) => p.group === groupKey).map((p) => p.key);
    const allSelected = groupPerms.every((k) => formPermissions.includes(k));
    if (allSelected) {
      setFormPermissions((prev) => prev.filter((k) => !groupPerms.includes(k)));
    } else {
      setFormPermissions((prev) => [...new Set([...prev, ...groupPerms])]);
    }
  };

  const handleSave = () => {
    if (!formName.trim()) return;
    if (editingProfile) {
      updateProfile(editingProfile.id, {
        name: formName,
        title: formTitle,
        description: formDescription,
        permissions: formPermissions,
      });
      toast({ title: "Perfil atualizado", description: `"${formName}" foi salvo.` });
    } else {
      addProfile({
        name: formName,
        title: formTitle,
        description: formDescription,
        permissions: formPermissions,
      });
      toast({ title: "Perfil criado", description: `"${formName}" foi adicionado.` });
    }
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (!deletingId) return;
    deleteProfile(deletingId);
    toast({ title: "Perfil removido" });
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  return (
    <AppLayout>
      <GradientHeader
        title="Administração"
        description="Gerencie permissões, identidade visual e configurações do sistema"
        icon={Settings}
      />

      <Tabs defaultValue="permissions" className="space-y-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="permissions" className="gap-1.5">
            <Shield className="w-3.5 h-3.5" /> Perfis & Permissões
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-1.5">
            <UserCog className="w-3.5 h-3.5" /> Atribuir Perfis
          </TabsTrigger>
          <TabsTrigger value="modules" className="gap-1.5">
            <Settings className="w-3.5 h-3.5" /> Módulos
          </TabsTrigger>
          <TabsTrigger value="branding" className="gap-1.5">
            <Palette className="w-3.5 h-3.5" /> White Label
          </TabsTrigger>
          <TabsTrigger value="audio" className="gap-1.5">
            <Volume2 className="w-3.5 h-3.5" /> Áudios
          </TabsTrigger>
        </TabsList>

        <TabsContent value="permissions" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard title="Perfis criados" value={profiles.length} icon={Shield} />
            <KpiCard title="Permissões disponíveis" value={ALL_PERMISSIONS.length} icon={Check} />
            <KpiCard title="Grupos" value={PERMISSION_GROUPS.length} icon={Users} />
          </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">Perfis de Permissão</h2>
        <Button onClick={openNew} size="sm">
          <Plus className="w-4 h-4 mr-1" /> Novo Perfil
        </Button>
      </div>

      <div className="space-y-3">
        {profiles.map((profile) => {
          const expanded = expandedId === profile.id;
          return (
            <Card key={profile.id} className="overflow-hidden">
              <CardHeader className="py-3 px-4 cursor-pointer" onClick={() => setExpandedId(expanded ? null : profile.id)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Shield className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">{profile.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">{profile.title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {profile.permissions.length} permissões
                    </Badge>
                    {profile.isDefault && (
                      <Badge variant="outline" className="text-xs">Padrão</Badge>
                    )}
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); openEdit(profile); }}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    {!profile.isDefault && (
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); setDeletingId(profile.id); setDeleteDialogOpen(true); }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>
              </CardHeader>
              {expanded && (
                <CardContent className="pt-0 px-4 pb-4">
                  <p className="text-sm text-muted-foreground mb-3">{profile.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.permissions.map((key) => {
                      const perm = ALL_PERMISSIONS.find((p) => p.key === key);
                      return (
                        <Badge key={key} variant="secondary" className="text-xs font-normal">
                          {perm?.label ?? key}
                        </Badge>
                      );
                    })}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProfile ? "Editar Perfil" : "Novo Perfil"}</DialogTitle>
            <DialogDescription>
              Defina o nome, título e as permissões deste perfil.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Nome do Perfil</Label>
                <Input placeholder="Ex: Gestor de RH" value={formName} onChange={(e) => setFormName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Título</Label>
                <Input placeholder="Ex: Gestão completa de RH" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Descrição</Label>
              <Textarea placeholder="Descreva o propósito deste perfil..." value={formDescription} onChange={(e) => setFormDescription(e.target.value)} rows={2} />
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-semibold">Permissões</Label>
              {PERMISSION_GROUPS.map((group) => {
                const groupPerms = ALL_PERMISSIONS.filter((p) => p.group === group.key);
                const allSelected = groupPerms.every((p) => formPermissions.includes(p.key));
                const someSelected = groupPerms.some((p) => formPermissions.includes(p.key));
                return (
                  <div key={group.key} className="border border-border rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Checkbox
                        checked={allSelected}
                        ref={undefined}
                        onCheckedChange={() => toggleGroup(group.key)}
                        className={someSelected && !allSelected ? "opacity-60" : ""}
                      />
                      <span className="text-sm font-medium text-foreground">{group.label}</span>
                      <Badge variant="outline" className="text-xs ml-auto">
                        {groupPerms.filter((p) => formPermissions.includes(p.key)).length}/{groupPerms.length}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6">
                      {groupPerms.map((perm) => (
                        <label key={perm.key} className="flex items-start gap-2 cursor-pointer group">
                          <Checkbox
                            checked={formPermissions.includes(perm.key)}
                            onCheckedChange={() => togglePermission(perm.key)}
                            className="mt-0.5"
                          />
                          <div>
                            <span className="text-sm text-foreground group-hover:text-primary transition-colors">{perm.label}</span>
                            <p className="text-xs text-muted-foreground">{perm.description}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={!formName.trim()}>
              {editingProfile ? "Salvar" : "Criar Perfil"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir perfil?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação não pode ser desfeita. Colaboradores com este perfil perderão as permissões associadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

        </TabsContent>

        <TabsContent value="assignments">
          <ProfileAssignment />
        </TabsContent>

        <TabsContent value="modules">
          <ModuleSettings />
        </TabsContent>

        <TabsContent value="audio">
          <AudioSettings />
        </TabsContent>

        <TabsContent value="branding">
          <BrandingSettings />
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
