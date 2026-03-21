import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";

export default function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <AppLayout>
      <PageHeader title={title} description={description} />
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Página em desenvolvimento...</p>
      </div>
    </AppLayout>
  );
}
