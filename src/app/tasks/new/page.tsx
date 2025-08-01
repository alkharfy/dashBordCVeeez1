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
import { CalendarIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { firestore, storage } from '@/firebase/firebase';
import { collection, getDocs, query, where, addDoc, serverTimestamp, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useToast } from '@/hooks/use-toast';
import type { User } from 'firebase/auth';

interface Designer {
  id: string;
  name: string;
}

export default function NewTaskPage() {
  const { currentUser, userRole, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientJobTitle, setClientJobTitle] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [requestedServices, setRequestedServices] = useState(''); // Assuming single select for now
  const [totalAmount, setTotalAmount] = useState<number | ''>('');
  const [amountPaid, setAmountPaid] = useState<number | ''>('');
  const [assignedDesigner, setAssignedDesigner] = useState('');
  const [priority, setPriority] = useState('medium');
  const [notesForDesigner, setNotesForDesigner] = useState('');
  const [notesForModerator, setNotesForModerator] = useState('');
  const [paymentProof1, setPaymentProof1] = useState<File | null>(null);
  const [paymentProof2, setPaymentProof2] = useState<File | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | undefined>();

  const isAllowed = userRole === 'admin' || userRole === 'moderator';
  const amountRemaining = (typeof totalAmount === 'number' && typeof amountPaid === 'number') ? totalAmount - amountPaid : 0;

  useEffect(() => {
    if (!authLoading && !isAllowed) {
      router.push('/login');
    }
  }, [userRole, authLoading, isAllowed, router]);

  useEffect(() => {
    const fetchDesigners = async () => {
      try {
        const q = query(collection(firestore, 'users'), where('role', '==', 'designer'));
        const querySnapshot = await getDocs(q);
        const designerList: Designer[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          designerList.push({ id: doc.id, name: `${data.first_name} ${data.last_name}`.trim() || data.username });
        });
        setDesigners(designerList);
      } catch (error) {
        console.error("Error fetching designers: ", error);
        toast({ title: 'خطأ', description: 'فشل في تحميل قائمة المصممين.', variant: 'destructive' });
      }
    };
    fetchDesigners();
  }, [toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileSetter: React.Dispatch<React.SetStateAction<File | null>>) => {
    if (e.target.files && e.target.files[0]) {
      fileSetter(e.target.files[0]);
    }
  };
  
  const uploadFile = async (file: File, path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => { /* Observe state change events such as progress, pause, and resume */ },
        (error) => reject(error),
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            resolve(downloadURL);
          });
        }
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser || !isAllowed) {
      toast({ title: 'غير مصرح به', description: 'ليس لديك الإذن للقيام بهذا الإجراء.', variant: 'destructive' });
      return;
    }
    if (!clientName || totalAmount === '' || amountPaid === '' || !assignedDesigner) {
        toast({ title: 'حقول ناقصة', description: 'يرجى ملء جميع الحقول المطلوبة.', variant: 'destructive' });
        return;
    }
    
    setLoading(true);

    try {
        const finalTaskTitle = taskTitle || `${clientName} - ${requestedServices}`;
        
        // 1. Add task document to Firestore (without URLs first)
        const taskDocRef = await addDoc(collection(firestore, "tasks"), {
            title: finalTaskTitle,
            description,
            client: {
                name: clientName,
                phone: clientPhone,
                email: clientEmail,
                address: clientAddress,
                job_title: clientJobTitle,
            },
            requested_services: [requestedServices], //
            total_amount: totalAmount,
            amount_paid: amountPaid,
            amount_remaining: amountRemaining,
            created_by: currentUser.uid,
            assigned_designer: assignedDesigner,
            notes_for_designer: notesForDesigner,
            notes_for_moderator: notesForModerator,
            status: 'todo',
            priority: priority,
            due_date: dueDate ? Timestamp.fromDate(dueDate) : null,
            created_at: serverTimestamp(),
            updated_at: serverTimestamp(),
            payment_proof_1_url: null,
            payment_proof_2_url: null,
        });

        // 2. Upload files if they exist
        let proof1Url: string | null = null;
        let proof2Url: string | null = null;

        if (paymentProof1) {
            proof1Url = await uploadFile(paymentProof1, `payments/${taskDocRef.id}/proof1`);
        }
        if (paymentProof2) {
            proof2Url = await uploadFile(paymentProof2, `payments/${taskDocRef.id}/proof2`);
        }

        // 3. Update task document with storage URLs
        if(proof1Url || proof2Url) {
            await updateDoc(taskDocRef, {
                ...(proof1Url && { payment_proof_1_url: proof1Url }),
                ...(proof2Url && { payment_proof_2_url: proof2Url }),
            });
        }
        
        toast({ title: 'نجاح', description: 'تم تسجيل التاسك بنجاح!' });
        router.push('/tasks');

    } catch (error) {
        console.error("Error creating task:", error);
        toast({ title: 'خطأ', description: 'حدث خطأ أثناء تسجيل التاسك.', variant: 'destructive' });
    } finally {
        setLoading(false);
    }
  };


  if (authLoading || !isAllowed) {
    return (
      <MainLayout>
        <p>جاري التحميل...</p>
      </MainLayout>
    );
  }

  // Placeholder data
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

  return (
    <MainLayout>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">تسجيل تاسك جديد</h1>
        <Card>
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-8">
              {/* Client Details Section */}
              <section>
                <h2 className="text-xl font-semibold mb-4">بيانات العميل</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">اسم العميل</Label>
                    <Input id="clientName" placeholder="اسم العميل" required value={clientName} onChange={e => setClientName(e.target.value)} disabled={loading}/>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientPhone">رقم الهاتف</Label>
                    <Input id="clientPhone" placeholder="رقم الهاتف" value={clientPhone} onChange={e => setClientPhone(e.target.value)} disabled={loading}/>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail">البريد الإلكتروني</Label>
                    <Input id="clientEmail" type="email" placeholder="البريد الإلكتروني" value={clientEmail} onChange={e => setClientEmail(e.target.value)} disabled={loading}/>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientJobTitle">المسمى الوظيفي</Label>
                    <Input id="clientJobTitle" placeholder="المسمى الوظيفي" value={clientJobTitle} onChange={e => setClientJobTitle(e.target.value)} disabled={loading}/>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="clientAddress">العنوان</Label>
                    <Input id="clientAddress" placeholder="العنوان" value={clientAddress} onChange={e => setClientAddress(e.target.value)} disabled={loading}/>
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
                      <Select value={requestedServices} onValueChange={setRequestedServices} disabled={loading}>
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
                    <Input id="totalAmount" type="number" placeholder="0.00" required value={totalAmount} onChange={e => setTotalAmount(e.target.value === '' ? '' : parseFloat(e.target.value))} disabled={loading} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amountPaid">المبلغ المدفوع</Label>
                    <Input id="amountPaid" type="number" placeholder="0.00" required value={amountPaid} onChange={e => setAmountPaid(e.target.value === '' ? '' : parseFloat(e.target.value))} disabled={loading}/>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amountRemaining">المبلغ المتبقي</Label>
                    <Input id="amountRemaining" type="number" value={amountRemaining} readOnly className="bg-muted" />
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
                    <Select required value={assignedDesigner} onValueChange={setAssignedDesigner} disabled={loading}>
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
                      <Select value={priority} onValueChange={setPriority} disabled={loading}>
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
                    <Textarea id="notesForDesigner" placeholder="اكتب ملاحظاتك هنا..." value={notesForDesigner} onChange={e => setNotesForDesigner(e.target.value)} disabled={loading}/>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="notesForModerator">ملاحظات للمشرف/المودريتور</Label>
                    <Textarea id="notesForModerator" placeholder="اكتب ملاحظاتك هنا..." value={notesForModerator} onChange={e => setNotesForModerator(e.target.value)} disabled={loading}/>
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
                    <Input id="paymentProof1" type="file" onChange={e => handleFileChange(e, setPaymentProof1)} disabled={loading} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentProof2">سكرين شوت الدفعة الثانية</Label>
                    <Input id="paymentProof2" type="file" onChange={e => handleFileChange(e, setPaymentProof2)} disabled={loading}/>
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
                     <Input id="taskTitle" placeholder="صياغة تلقائية من اسم العميل + الخدمة" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} disabled={loading}/>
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
                    <Textarea id="description" placeholder="وصف مختصر للمهمة (اختياري)..." value={description} onChange={e => setDescription(e.target.value)} disabled={loading}/>
                  </div>
                </div>
              </section>

            </CardContent>
            <CardFooter className="flex justify-end gap-2 p-6">
                <Button variant="outline" type="button" onClick={() => router.back()} disabled={loading}>إلغاء</Button>
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                    تسجيل التاسك
                </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </MainLayout>
  );
}

    