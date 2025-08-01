import { MainLayout } from '@/components/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary">نظام إدارة المهام</h1>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">تسجيل الدخول</CardTitle>
            <CardDescription>أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى حسابك</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input id="email" type="email" placeholder="البريد الإلكتروني" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input id="password" type="password" placeholder="كلمة المرور" required />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Checkbox id="remember-me" />
                  <Label htmlFor="remember-me" className="cursor-pointer">تذكرني</Label>
                </div>
                <Link href="#" className="text-sm text-primary hover:underline">
                  نسيت كلمة المرور؟
                </Link>
              </div>
              <Button type="submit" className="w-full">
                تسجيل الدخول
              </Button>
            </form>
            <Separator className="my-6">
                <span className="px-2 text-muted-foreground bg-background">أو</span>
            </Separator>
            <Button variant="outline" className="w-full">
              المتابعة بواسطة Google
            </Button>
            <div className="mt-6 text-center text-sm">
              ليس لديك حساب؟{' '}
              <Link href="/register" className="text-primary hover:underline">
                إنشاء حساب
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
