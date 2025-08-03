'use client';

import { MainLayout } from '@/components/main-layout';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const { currentUser, userRole, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const roleToDisplay = (role: string | null) => {
    if (!role) return 'غير محدد';
    switch (role) {
      case 'admin': return 'مدير';
      case 'moderator': return 'مشرف/مودريتور';
      case 'designer': return 'مصمم';
      default: return role;
    }
  };

  const [firstName, setFirstName] = useState(currentUser?.displayName?.split(' ')[0] || '');
  const [lastName, setLastName] = useState(currentUser?.displayName?.split(' ')[1] || '');

  if (loading || !currentUser) {
    return (
      <MainLayout>
        <p>جاري التحميل...</p>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-8 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold">الإعدادات</h1>
          <p className="text-muted-foreground">
            إدارة إعدادات حسابك وتفضيلات التطبيق.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>الملف الشخصي</CardTitle>
            <CardDescription>هذه هي معلومات ملفك الشخصي العامة.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">الاسم الأول</Label>
                <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">الاسم الأخير</Label>
                <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>
             <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input id="email" type="email" value={currentUser.email || ''} readOnly disabled />
              </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button>حفظ التغييرات</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الحساب</CardTitle>
            <CardDescription>إعدادات متعلقة بحسابك.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>نوع الحساب</Label>
                <Input value={roleToDisplay(userRole)} readOnly disabled />
              </div>
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>المظهر</CardTitle>
                <CardDescription>
                قم بتخصيص مظهر التطبيق.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {mounted && (
                    <div className="flex items-center space-x-4 space-x-reverse">
                        <Label>الوضع</Label>
                        <div className='flex items-center rounded-full p-1 bg-muted'>
                             <Button variant={theme === 'light' ? 'default' : 'ghost'} size="sm" onClick={() => setTheme('light')}>
                                <Sun className="h-4 w-4" />
                                <span className="sr-only">Light</span>
                            </Button>
                            <Button variant={theme === 'dark' ? 'default' : 'ghost'} size="sm" onClick={() => setTheme('dark')}>
                                <Moon className="h-4 w-4" />
                                <span className="sr-only">Dark</span>
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>كلمة المرور</CardTitle>
            <CardDescription>
              قم بتغيير كلمة المرور الخاصة بك هنا.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">كلمة المرور الحالية</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
              <Input id="new-password" type="password" />
            </div>

          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button>تحديث كلمة المرور</Button>
          </CardFooter>
        </Card>
      </div>
    </MainLayout>
  );
}
