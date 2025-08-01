'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef, useState } from 'react';
import { getTaskPriority } from './actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="me-2 h-4 w-4 animate-spin" />
          جاري التحليل...
        </>
      ) : (
        'تحديد الأولوية'
      )}
    </Button>
  );
}

export function PrioritizeTaskForm() {
  const initialState = { message: '', errors: {} };
  const [state, dispatch] = useActionState(getTaskPriority, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  
  // State to manage date picker
  const [date, setDate] = useState<Date | undefined>();

  useEffect(() => {
    if (state.message && !state.result) {
      toast({
        title: 'خطأ في الإدخال',
        description: state.message,
        variant: 'destructive',
      });
    }
    if (state.result) {
        formRef.current?.reset();
        setDate(undefined);
    }
  }, [state, toast]);

  const priorityVariant = (priority?: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'urgent': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'default';
    }
  }

  const priorityText = (priority?: string) => {
    switch (priority) {
      case 'high': return 'عالية';
      case 'urgent': return 'عاجلة';
      case 'medium': return 'متوسطة';
      case 'low': return 'منخفضة';
      default: return priority;
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>تفاصيل المهمة</CardTitle>
          <CardDescription>أدخل معلومات المهمة للحصول على اقتراح الأولوية.</CardDescription>
        </CardHeader>
        <form ref={formRef} action={dispatch}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="taskTitle">عنوان المهمة</Label>
              <Input id="taskTitle" name="taskTitle" placeholder="مثال: تصميم صفحة الهبوط" />
              {state.errors?.taskTitle && <p className="text-sm font-medium text-destructive">{state.errors.taskTitle}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskDescription">وصف المهمة</Label>
              <Textarea id="taskDescription" name="taskDescription" placeholder="مثال: إنشاء تصميم جذاب وتفاعلي لصفحة الهبوط..." />
              {state.errors?.taskDescription && <p className="text-sm font-medium text-destructive">{state.errors.taskDescription}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">تاريخ الاستحقاق</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-right font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="me-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ar }) : <span>اختر تاريخًا</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    dir="ltr"
                  />
                </PopoverContent>
              </Popover>
              <input type="hidden" name="dueDate" value={date?.toISOString()} />
              {state.errors?.dueDate && <p className="text-sm font-medium text-destructive">{state.errors.dueDate}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="projectGoals">أهداف المشروع</Label>
              <Textarea id="projectGoals" name="projectGoals" placeholder="مثال: إطلاق نسخة تجريبية بحلول نهاية الربع، زيادة تفاعل المستخدمين..." />
              {state.errors?.projectGoals && <p className="text-sm font-medium text-destructive">{state.errors.projectGoals}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="teamMemberAvailability">توفر أعضاء الفريق</Label>
              <Textarea id="teamMemberAvailability" name="teamMemberAvailability" placeholder="مثال: أحمد متاح بدوام كامل، سارة مشغولة بمشروع آخر حتى الأسبوع القادم..." />
              {state.errors?.teamMemberAvailability && <p className="text-sm font-medium text-destructive">{state.errors.teamMemberAvailability}</p>}
            </div>
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>
      
      {state.result && (
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>اقتراح الأولوية</CardTitle>
            <CardDescription>بناءً على المعلومات المقدمة، هذا هو اقتراحنا.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
              <div className='space-y-2'>
                <Label>الأولوية المقترحة</Label>
                <Badge variant={priorityVariant(state.result.priority)} className="text-lg px-4 py-1">{priorityText(state.result.priority)}</Badge>
              </div>
              <div className='space-y-2'>
                <Label>الأساس المنطقي</Label>
                <div className="prose prose-sm max-w-none rounded-md border bg-muted p-4 text-muted-foreground">
                    <p>{state.result.reasoning}</p>
                </div>
              </div>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground">هذا اقتراح تم إنشاؤه بواسطة الذكاء الاصطناعي. قم بمراجعته قبل تطبيقه.</p>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
