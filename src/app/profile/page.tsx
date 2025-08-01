import { MainLayout } from '@/components/main-layout';

export default function ProfilePage() {
  return (
    <MainLayout>
      <h1 className="text-3xl font-bold">الملف الشخصي</h1>
      <p className="text-muted-foreground">هنا سيتم عرض وتعديل الملف الشخصي للمستخدم.</p>
    </MainLayout>
  );
}
