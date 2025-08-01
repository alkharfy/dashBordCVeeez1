import { MainLayout } from '@/components/main-layout';

export default function SettingsPage() {
  return (
    <MainLayout>
      <h1 className="text-3xl font-bold">الإعدادات</h1>
      <p className="text-muted-foreground">هنا سيتم إدارة إعدادات التطبيق.</p>
    </MainLayout>
  );
}
