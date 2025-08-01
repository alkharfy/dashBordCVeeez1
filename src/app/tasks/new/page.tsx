'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/main-layout';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function NewTaskPage() {
  const { userRole, loading: authLoading } = useAuth();
  const router = useRouter();
  const [dueDate, setDueDate] = useState<Date | undefined>();

  const isAllowed = userRole === 'admin' || userRole === 'moderator';

  useEffect(() => {
    if (!authLoading && !isAllowed) {
      router.push('/login'); // Or a dedicated 'unauthorized' page
    }
  }, [userRole, authLoading, isAllowed, router]);

  if (authLoading || !isAllowed) {
    return (
      <MainLayout>
        <p>جاري التحميل...</p>
      </MainLayout>
    );
  }

  // Placeholder data
  const designers = [
    { id: '1', name: 'سارة أحمد' },
    { id: '2', name: 'أحمد علي' },
    { id: '3', name: 'محمد حسن' },
  ];

  const services = [
    'سيرة ذاتية بنظام ATS',
    'سيرة ذاتية ستاندرد',
    'تظبيط بروفايل لينكدإن',
    'بورتفوليو',
    'كارد أونلاين/موقع',
  ];

  const priorities = [
    { value: 'low', label: 'منخفضة' },
    { value: 'medium', label: 'متوسطة' },
    { value: 'high', label: 'عالية' },
    { value: 'urgent', label: 'عاجلة' },
  ];

  const statuses = [
    { value: 'todo', label: 'قيد الانتظار' },
    { value: 'in_progress', label: 'قيد التنفيذ' },
    { value: 'review', label: 'قيد المراجعة' },
    { value: 'completed', label: 'مكتملة' },
    { value: 'cancelled', label: 'ملغاة' },
  ];

  return (
    <MainLayout>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">تسجيل تاسك جديد</h1>
        <Card>
          <form>
            <CardContent className="p-6 space-y-8">
              {/* Client Details Section */}
              <section>
                <h2 className="text-xl font-semibold mb-4">بيانات العميل</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">اسم العميل</Label>
                    <Input id="clientName" placeholder="اسم العميل" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientPhone">رقم الهاتف</Label>
                    <Input id="clientPhone" placeholder="رقم الهاتف" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail">البريد الإلكتروني</Label>
                    <Input id="clientEmail" type="email" placeholder="البريد الإلكتروني" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientJobTitle">المسمى الوظيفي</Label>
                    <Input id="clientJobTitle" placeholder="المسمى الوظيفي" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="clientAddress">العنوان</Label>
                    <Input id="clientAddress" placeholder="العنوان" />
                  </div>
                </div>
              </section>

              <Separator />

              {/* Services and Pricing Section */}
              <section>
                <h2 className="text-xl font-semibold mb-4">الخدمات المطلوبة والتسعير</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   <div className="space-y-2 md:col-span-2 lg:col-span-3">
                     <Label>الخدمات المطلوبة</Label>
                      {/* This should be a multi-select component */}
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الخدمات..." />
                        </SelectTrigger>
                        <SelectContent>
                          {services.map((service) => (
                            <SelectItem key={service} value={service}>{service}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                    <Label htmlFor="totalAmount">إجمالي المبلغ</Label>
                    <Input id="totalAmount" type="number" placeholder="0.00" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amountPaid">المبلغ المدفوع</Label>
                    <Input id="amountPaid" type="number" placeholder="0.00" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amountRemaining">المبلغ المتبقي</Label>
                    <Input id="amountRemaining" type="number" placeholder="0.00" readOnly className="bg-muted" />
                  </div>
                </div>
              </section>

              <Separator />
              
              {/* Assignment and Notes Section */}
              <section>
                <h2 className="text-xl font-semibold mb-4">التكليف والملاحظات</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="assignedDesigner">المصمم المكلّف</Label>
                    <Select required>
                      <SelectTrigger id="assignedDesigner">
                        <SelectValue placeholder="اختر المصمم..." />
                      </SelectTrigger>
                      <SelectContent>
                        {designers.map((designer) => (
                          <SelectItem key={designer.id} value={designer.id}>{designer.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                   <div className="space-y-2">
                     <Label htmlFor="priority">الأولوية</Label>
                      <Select defaultValue="medium">
                        <SelectTrigger id="priority">
                          <SelectValue placeholder="اختر الأولوية..." />
                        </SelectTrigger>
                        <SelectContent>
                           {priorities.map((p) => (
                            <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                   </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="notesForDesigner">ملاحظات للمصمم</Label>
                    <Textarea id="notesForDesigner" placeholder="اكتب ملاحظاتك هنا..." />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="notesForModerator">ملاحظات للمشرف/المودريتور</Label>
                    <Textarea id="notesForModerator" placeholder="اكتب ملاحظاتك هنا..." />
                  </div>
                </div>
              </section>

              <Separator />

              {/* Attachments Section */}
              <section>
                <h2 className="text-xl font-semibold mb-4">المرفقات</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="paymentProof1">سكرين شوت الدفع (الأولى)</Label>
                    <Input id="paymentProof1" type="file" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentProof2">سكرين شوت الدفعة الثانية</Label>
                    <Input id="paymentProof2" type="file" />
                  </div>
                </div>
              </section>

              <Separator />

              {/* Additional Details Section */}
              <section>
                <h2 className="text-xl font-semibold mb-4">تفاصيل إضافية</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="taskTitle">عنوان المهمة</Label>
                     <Input id="taskTitle" placeholder="صياغة تلقائية من اسم العميل + الخدمة" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">تاريخ الاستحقاق</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-right font-normal",
                              !dueDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="me-2 h-4 w-4" />
                            {dueDate ? format(dueDate, "PPP", { locale: ar }) : <span>اختر تاريخًا</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={dueDate}
                            onSelect={setDueDate}
                            initialFocus
                            dir="ltr"
                          />
                        </PopoverContent>
                      </Popover>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="description">وصف مختصر</Label>
                    <Textarea id="description" placeholder="وصف مختصر للمهمة (اختياري)..." />
                  </div>
                </div>
              </section>

            </CardContent>
            <CardFooter className="flex justify-end gap-2 p-6">
                <Button variant="outline" type="button" onClick={() => router.back()}>إلغاء</Button>
                <Button type="submit">تسجيل التاسك</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </MainLayout>
  );
}
