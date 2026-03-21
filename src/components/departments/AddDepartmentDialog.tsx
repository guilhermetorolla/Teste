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
    } else {
      form.reset({ name: "", description: "", leader: "", status: "active", color: "222 73% 33%", notes: "" });
    }
  }, [editingDepartment, open, form]);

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
    };
    onSave(dept);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingDepartment ? "Editar Departamento" : "Novo Departamento"}</DialogTitle>
          <DialogDescription>
            {editingDepartment ? "Atualize as informações do departamento." : "Preencha os dados para criar um novo departamento."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                <FormControl><Input placeholder="Nome do responsável" {...field} /></FormControl>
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
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: `hsl(${field.value})` }} />
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {colorOptions.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: `hsl(${c.value})` }} />
                            {c.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
