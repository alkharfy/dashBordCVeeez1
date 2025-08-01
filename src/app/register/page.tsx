import { MainLayout } from '@/components/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary">نظام إدارة المهام</h1>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">إنشاء حساب</CardTitle>
            <CardDescription>املأ النموذج أدناه لإنشاء حساب جديد</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first-name">الاسم الأول</Label>
                  <Input id="first-name" placeholder="الاسم الأول" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">الاسم الأخير</Label>
                  <Input id="last-name" placeholder="الاسم الأخير" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">اسم المستخدم</Label>
                <Input id="username" placeholder="اسم المستخدم" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input id="email" type="email" placeholder="البريد الإلكتروني" required />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password">كلمة المرور</Label>
                  <Input id="password" type="password" placeholder="كلمة المرور" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">تأكيد كلمة المرور</Label>
                  <Input id="confirm-password" type="password" placeholder="تأكيد كلمة المرور" required />
                </div>
              </div>

              <div className="space-y-2">
                  <Label>الدور</Label>
                  <RadioGroup defaultValue="designer" className="flex gap-4">
                      <div className="flex items-center space-x-2 space-x-reverse">
                          <RadioGroupItem value="designer" id="role-designer" />
                          <Label htmlFor="role-designer">مصمم</Label>
                      </div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                          <RadioGroupItem value="moderator" id="role-moderator" />
                          <Label htmlFor="role-moderator">مشرف/مودريتور</Label>
                      </div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                          <RadioGroupItem value="admin" id="role-admin" />
                          <Label htmlFor="role-admin">مدير</Label>
                      </div>
                  </RadioGroup>
              </div>

              <Button type="submit" className="w-full">
                إنشاء الحساب
              </Button>
            </form>
             <Separator className="my-6">
                <span className="px-2 text-muted-foreground bg-background">أو</span>
            </Separator>
            <Button variant="outline" className="w-full">
              المتابعة بواسطة Google
            </Button>
            <div className="mt-6 text-center text-sm">
              لديك حساب بالفعل؟{' '}
              <Link href="/login" className="text-primary hover:underline">
                تسجيل الدخول
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
