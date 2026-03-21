import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Department } from "@/data/types";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

function hslToHex(hslStr: string): string {
  const parts = hslStr.split(/\s+/).map(parseFloat);
  if (parts.length < 3) return "#1a3a5c";
  const h = parts[0], s = parts[1] / 100, l = parts[2] / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break;
      case g: h = ((b - r) / d + 2) * 60; break;
      case b: h = ((r - g) / d + 4) * 60; break;
    }
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

const schema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  description: z.string().optional(),
  leader: z.string().min(2, "Líder é obrigatório"),
  status: z.enum(["active", "structuring", "inactive"]),
  color: z.string().min(1, "Cor é obrigatória"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const colorOptions = [
  { value: "222 73% 33%", label: "Azul Marinho" },
  { value: "199 85% 55%", label: "Azul Claro" },
  { value: "150 60% 40%", label: "Verde" },
  { value: "30 80% 55%", label: "Laranja" },
  { value: "340 65% 50%", label: "Rosa" },
  { value: "270 60% 50%", label: "Roxo" },
];

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSave: (dept: Department) => void;
  editingDepartment?: Department | null;
  leaders: { id: string; name: string }[];
}

export function AddDepartmentDialog({ open, onOpenChange, onSave, editingDepartment, leaders }: Props) {
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      leader: "",
      status: "active",
      color: "222 73% 33%",
      notes: "",
    },
  });

  useEffect(() => {
    if (editingDepartment) {
      form.reset({
        name: editingDepartment.name,
        description: editingDepartment.description || "",
        leader: editingDepartment.leader,
        status: editingDepartment.status,
        color: editingDepartment.color,
        notes: editingDepartment.notes || "",
      });
      setCoverPreview(editingDepartment.coverImage || null);
    } else {
      form.reset({ name: "", description: "", leader: "", status: "active", color: "222 73% 33%", notes: "" });
      setCoverPreview(null);
    }
  }, [editingDepartment, open, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onloadend = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = (values: FormValues) => {
    const leaderEntry = leaders.find((l) => l.name === values.leader);
    const dept: Department = {
      id: editingDepartment?.id || `dept-${Date.now()}`,
      name: values.name,
      description: values.description,
      leader: values.leader,
      leaderId: leaderEntry?.id || editingDepartment?.leaderId || "",
      employeeCount: editingDepartment?.employeeCount || 0,
      totalPoints: editingDepartment?.totalPoints || 0,
      color: values.color,
      status: values.status,
      createdAt: editingDepartment?.createdAt || new Date().toISOString(),
      notes: values.notes,
      coverImage: coverPreview || editingDepartment?.coverImage,
    };
    onSave(dept);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingDepartment ? "Editar Departamento" : "Novo Departamento"}</DialogTitle>
          <DialogDescription>
            {editingDepartment ? "Atualize as informações do departamento." : "Preencha os dados para criar um novo departamento."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Cover Image Upload */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Foto de capa</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
              {coverPreview ? (
                <div className="relative rounded-lg overflow-hidden h-36 bg-muted">
                  <img src={coverPreview} alt="Capa" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center gap-2 opacity-0 hover:opacity-100">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />Trocar
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setCoverPreview(null)}
                    >
                      <X className="w-3.5 h-3.5" />Remover
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-28 rounded-lg border-2 border-dashed border-border hover:border-primary/40 bg-muted/30 hover:bg-muted/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <ImagePlus className="w-6 h-6" />
                  <span className="text-xs font-medium">Clique para adicionar uma foto de capa</span>
                  <span className="text-xs text-muted-foreground">JPG, PNG ou WebP • Máx. 5MB</span>
                </button>
              )}
            </div>

            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do departamento *</FormLabel>
                <FormControl><Input placeholder="Ex: Recursos Humanos" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl><Textarea placeholder="Breve descrição do departamento..." rows={2} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="leader" render={({ field }) => (
              <FormItem>
                <FormLabel>Líder/Responsável *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um colaborador" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {leaders.map((l) => (
                      <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="structuring">Em estruturação</SelectItem>
                      <SelectItem value="inactive">Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="color" render={({ field }) => (
                <FormItem>
                  <FormLabel>Cor</FormLabel>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {colorOptions.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          title={c.label}
                          onClick={() => field.onChange(c.value)}
                          className={`w-7 h-7 rounded-full border-2 transition-all hover:scale-110 ${field.value === c.value ? "border-foreground ring-2 ring-ring ring-offset-2 ring-offset-background" : "border-transparent"}`}
                          style={{ backgroundColor: `hsl(${c.value})` }}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={hslToHex(field.value)}
                        onChange={(e) => field.onChange(hexToHsl(e.target.value))}
                        className="w-7 h-7 rounded-md border border-input cursor-pointer bg-transparent p-0"
                      />
                      <span className="text-xs text-muted-foreground">Cor personalizada</span>
                    </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Observações internas</FormLabel>
                <FormControl><Textarea placeholder="Anotações internas sobre o departamento..." rows={2} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button type="submit">{editingDepartment ? "Salvar alterações" : "Criar departamento"}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
