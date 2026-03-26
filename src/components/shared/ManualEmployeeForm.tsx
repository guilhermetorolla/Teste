import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Loader2, Shield } from "lucide-react";
import { usePermissionStore } from "@/hooks/usePermissionStore";
import type { Employee } from "@/data/types";

const formSchema = z.object({
  name: z.string().trim().min(3, "Nome deve ter pelo menos 3 caracteres").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  birthDate: z.string().optional().or(z.literal("")),
  role: z.string().trim().min(2, "Cargo é obrigatório").max(100),
  departmentId: z.string().min(1, "Departamento é obrigatório"),
  status: z.enum(["active", "inactive"]),
  joinedAt: z.string().optional().or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

interface ManualEmployeeFormProps {
  departments: { id: string; name: string }[];
  onSubmit: (employee: Employee) => void;
  onCancel: () => void;
}

export function ManualEmployeeForm({ departments, onSubmit, onCancel }: ManualEmployeeFormProps) {
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const { profiles, assignProfile } = usePermissionStore();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", birthDate: "", role: "", departmentId: "", status: "active", joinedAt: "" },
  });

  const watchName = watch("name");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onFormSubmit = async (data: FormData) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    const dept = departments.find((d) => d.id === data.departmentId);
    const newEmployee: Employee = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      avatar: avatarPreview ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${data.name}`,
      role: data.role,
      department: dept?.name ?? "",
      departmentId: data.departmentId,
      points: 0,
      status: data.status,
      joinedAt: data.joinedAt || new Date().toISOString(),
    };
    if (selectedProfileId) {
      assignProfile(newEmployee.id, selectedProfileId);
    }
    onSubmit(newEmployee);
    setSaving(false);
  };

  const getInitials = (name: string) => name.split(" ").map((n) => n[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 mt-2">
      <div className="flex justify-center">
        <label className="relative cursor-pointer group">
          <Avatar className="w-20 h-20 border-2 border-dashed border-border group-hover:border-primary/40 transition-colors">
            <AvatarImage src={avatarPreview ?? undefined} />
            <AvatarFallback className="text-lg font-semibold bg-muted text-muted-foreground">
              {watchName ? getInitials(watchName) : "?"}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-md">
            <Camera className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nome completo *</Label>
          <Input id="name" placeholder="Maria Silva" {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail *</Label>
          <Input id="email" type="email" placeholder="maria@empresa.com" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Telefone</Label>
          <Input id="phone" placeholder="(11) 99999-0000" {...register("phone")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="birthDate">Data de nascimento</Label>
          <Input id="birthDate" type="date" {...register("birthDate")} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="role">Cargo *</Label>
          <Input id="role" placeholder="Analista de RH" {...register("role")} />
          {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Departamento *</Label>
          <Select onValueChange={(v) => setValue("departmentId", v)}>
            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>
              {departments.map((d) => (<SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>))}
            </SelectContent>
          </Select>
          {errors.departmentId && <p className="text-xs text-destructive">{errors.departmentId.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Status *</Label>
          <Select defaultValue="active" onValueChange={(v) => setValue("status", v as "active" | "inactive")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="inactive">Inativo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="joinedAt">Data de entrada</Label>
          <Input id="joinedAt" type="date" {...register("joinedAt")} />
        </div>
      </div>

      {/* Permission Profile */}
      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-primary" /> Perfil de Permissão
        </Label>
        <Select value={selectedProfileId || "none"} onValueChange={(v) => setSelectedProfileId(v === "none" ? "" : v)}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione um perfil" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sem perfil (acesso total)</SelectItem>
            {profiles.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                <div className="flex flex-col">
                  <span>{p.name}</span>
                  <span className="text-[10px] text-muted-foreground">{p.title} · {p.permissions.length} permissões</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-[11px] text-muted-foreground">Define quais módulos e ações o colaborador pode acessar</p>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancelar</Button>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? "Salvando..." : "Salvar colaborador"}
        </Button>
      </div>
    </form>
  );
}
