'use client';

import { MainLayout } from '@/components/main-layout';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AddUserPage() {
  const { userRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      router.push('/'); // Redirect non-admins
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
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">إضافة مستخدم جديد</h1>
          <p className="text-muted-foreground">
            هذه الصفحة مخصّصة للمسؤول (Admin) لإضافة مصمم أو مودريتور
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>تفاصيل المستخدم</CardTitle>
            <CardDescription>أدخل بيانات المستخدم الجديد أدناه.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Form will be built here in the next step */}
            <p>نموذج إضافة المستخدم سيتم بناؤه هنا.</p>
          </CardContent>
          <CardContent className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => router.back()}>إلغاء</Button>
            <Button>إضافة المستخدم</Button>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
