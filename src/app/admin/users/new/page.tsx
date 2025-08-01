'use client';

import { MainLayout } from '@/components/main-layout';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/firebase/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const addUserSchema = z.object({
  first_name: z.string().min(1, 'الاسم الأول مطلوب'),
  last_name: z.string().min(1, 'الاسم الأخير مطلوب'),
  username: z.string().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل'),
  email: z.string().email('صيغة البريد الإلكتروني غير صحيحة'),
  phone: z.string().optional(),
  role: z.enum(['designer', 'moderator'], { required_error: 'الدور مطلوب' }),
  is_active: z.boolean().default(true),
  sendResetEmail: z.boolean().default(true),
  password: z.string().optional(),
}).refine(data => data.sendResetEmail || (data.password && data.password.length >= 8), {
  message: 'كلمة المرور يجب ألا تقل عن 8 أحرف',
  path: ['password'],
});

type AddUserFormValues = z.infer<typeof addUserSchema>;

export default function AddUserPage() {
  const { userRole, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AddUserFormValues>({
    resolver: zodResolver(addUserSchema),
    defaultValues: {
      role: 'designer',
      is_active: true,
      sendResetEmail: true,
      password: '',
      phone: '',
      username: '',
      first_name: '',
      last_name: '',
      email: ''
    },
  });

  const sendResetEmail = form.watch('sendResetEmail');

  useEffect(() => {
    if (!authLoading && userRole !== 'admin') {
      toast({ title: 'غير مصرح به', description: 'غير مسموح بالوصول إلى هذه الصفحة.', variant: 'destructive'});
      router.push('/');
    }
  }, [userRole, authLoading, router, toast]);
  
  const onSubmit = async (data: AddUserFormValues) => {
    setIsSubmitting(true);
    try {
      const createManagedUser = httpsCallable(functions, 'createManagedUser');
      const result = await createManagedUser(data);
      const resultData = result.data as { success: boolean, uid?: string, error?: string };

      if (resultData.success) {
        toast({
          title: 'نجاح',
          description: 'تم إنشاء المستخدم بنجاح.',
        });
        form.reset();
        // Optionally redirect to user list page
        // router.push('/admin/users');
      } else {
        throw new Error(resultData.error || 'فشل إنشاء المستخدم.');
      }
    } catch (error: any) {
        console.error("Error creating managed user:", error);
        toast({
            title: 'خطأ',
            description: error.message.includes('already-exists') ? 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل.' : 'حدث خطأ أثناء إنشاء المستخدم.',
            variant: 'destructive',
        });
    } finally {
        setIsSubmitting(false);
    }
  };


  if (authLoading || userRole !== 'admin') {
    return (
      <MainLayout>
        <p>جاري التحميل...</p>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-4 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold">إضافة مستخدم جديد</h1>
          <p className="text-muted-foreground">
            هذه الصفحة مخصّصة للمسؤول (Admin) لإضافة مصمم أو مودريتور
          </p>
        </div>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <Card>
                <CardContent className="p-6 space-y-8">
                    <section>
                        <h2 className="text-xl font-semibold mb-4">البيانات الأساسية</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="first_name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>الاسم الأول</FormLabel>
                                    <FormControl><Input placeholder="الاسم الأول" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="last_name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>الاسم الأخير</FormLabel>
                                    <FormControl><Input placeholder="الاسم الأخير" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="username" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>اسم المستخدم</FormLabel>
                                    <FormControl><Input placeholder="اسم المستخدم" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>البريد الإلكتروني</FormLabel>
                                    <FormControl><Input type="email" placeholder="البريد الإلكتروني" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                    <FormLabel>رقم الهاتف</FormLabel>
                                    <FormControl><Input placeholder="رقم الهاتف (اختياري)" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                    </section>
                    
                    <Separator/>

                    <section>
                         <h2 className="text-xl font-semibold mb-4">الصلاحيات والحالة</h2>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField control={form.control} name="role" render={({ field }) => (
                                <FormItem className="space-y-3">
                                <FormLabel>الدور</FormLabel>
                                <FormControl>
                                    <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        className="flex flex-col space-y-1"
                                    >
                                        <FormItem className="flex items-center space-x-3 space-x-reverse">
                                            <FormControl><RadioGroupItem value="designer" /></FormControl>
                                            <FormLabel className="font-normal">مصمم</FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-x-reverse">
                                            <FormControl><RadioGroupItem value="moderator" /></FormControl>
                                            <FormLabel className="font-normal">مشرف/مودريتور</FormLabel>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="is_active" render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">حالة الحساب</FormLabel>
                                        <p className="text-sm text-muted-foreground">
                                            المستخدمون غير النشطين لا يمكنهم تسجيل الدخول.
                                        </p>
                                    </div>
                                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                </FormItem>
                            )} />
                         </div>
                    </section>
                    
                    <Separator/>
                    
                     <section>
                         <h2 className="text-xl font-semibold mb-4">إعداد كلمة المرور/الدعوة</h2>
                         <div className="space-y-4">
                            <FormField control={form.control} name="sendResetEmail" render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">إرسال رابط إعادة تعيين كلمة المرور للمستخدم</FormLabel>
                                        <p className="text-sm text-muted-foreground">سيستلم المستخدم بريدًا إلكترونيًا لتعيين كلمة المرور الخاصة به.</p>
                                    </div>
                                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                </FormItem>
                            )}/>

                            {!sendResetEmail && (
                                <FormField control={form.control} name="password" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>كلمة مرور مؤقتة</FormLabel>
                                        <FormControl><Input type="text" placeholder="اتركها فارغة لإنشاء كلمة مرور عشوائية" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            )}
                         </div>
                     </section>
                </CardContent>
                <CardFooter className="flex justify-end gap-2 p-6">
                    <Button variant="outline" type="button" onClick={() => router.back()} disabled={isSubmitting}>إلغاء</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                        إضافة المستخدم
                    </Button>
                </CardFooter>
                </Card>
            </form>
        </Form>
      </div>
    </MainLayout>
  );
}

    