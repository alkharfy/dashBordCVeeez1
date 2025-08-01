import { MainLayout } from '@/components/main-layout';

export default function AdminPage() {
  return (
    <MainLayout>
      <h1 className="text-3xl font-bold">الإدارة</h1>
      <p className="text-muted-foreground">هنا ستتوفر أدوات الإدارة لمسؤولي النظام.</p>
    </MainLayout>
  );
}
