import { useState } from "react";
import { useEmployees } from "@/hooks/api/useEmployees";
import { usePermissionStore } from "@/hooks/usePermissionStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, UserCog, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ProfileAssignment() {
  const { data: employees = [] } = useEmployees();
  const { profiles, assignments, assignProfile } = usePermissionStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const filtered = employees.filter((e) =>
    !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleAssign = (userId: string, profileId: string) => {
    assignProfile(userId, profileId);
    const profile = profiles.find((p) => p.id === profileId);
    toast({ title: "Perfil atribuído", description: `Perfil "${profile?.name}" aplicado.` });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Atribuir Perfis</h2>
        <p className="text-sm text-muted-foreground">Vincule um perfil de permissão a cada colaborador</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar colaborador..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((emp) => {
          const currentProfileId = assignments[emp.id] ?? "";
          const currentProfile = profiles.find((p) => p.id === currentProfileId);

          return (
            <Card key={emp.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <img src={emp.avatar} alt={emp.name} className="w-10 h-10 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{emp.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{emp.role} · {emp.department}</p>
                  </div>
                  <Select
                    value={currentProfileId || "none"}
                    onValueChange={(val) => handleAssign(emp.id, val === "none" ? "" : val)}
                  >
                    <SelectTrigger className="w-40 h-8 text-xs">
                      <Shield className="w-3 h-3 mr-1 flex-shrink-0" />
                      <SelectValue placeholder="Sem perfil" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem perfil (Admin)</SelectItem>
                      {profiles.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-10">
          <UserCog className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
          <p className="text-sm text-muted-foreground">Nenhum colaborador encontrado</p>
        </div>
      )}
    </div>
  );
}
