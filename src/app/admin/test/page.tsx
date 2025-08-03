
'use client';

import { MainLayout } from '@/components/main-layout';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminTestPage() {
  const { userRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      router.push('/');
    }
  }, [userRole, loading, router]);

  if (loading || userRole !== 'admin') {
    return (
      <MainLayout>
        <p>جاري التحميل...</p>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h1 className="text-3xl font-bold">صفحة اختبار الإدارة</h1>
      <p className="text-muted-foreground">هذه الصفحة خاصة بالمدير للتحقق من صلاحيات الشريط الجانبي.</p>
    </MainLayout>
  );
}
