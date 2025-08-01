import { MainLayout } from '@/components/main-layout';

export default function TasksPage() {
  return (
    <MainLayout>
      <h1 className="text-3xl font-bold">المهام</h1>
      <p className="text-muted-foreground">هنا سيتم عرض وإدارة جميع المهام.</p>
    </MainLayout>
  );
}
