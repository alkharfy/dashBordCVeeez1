'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, firestore, functions } from '@/firebase/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

type Role = 'designer' | 'moderator' | 'admin';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<Role>('designer');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { userRole: currentAdminRole } = useAuth();


  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        title: 'خطأ',
        description: 'كلمتا المرور غير متطابقتين.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userProfile = {
        uid: user.uid,
        username,
        email,
        first_name: firstName,
        last_name: lastName,
        avatar_url: null,
        role, // Initial role
        is_active: true,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      };

      // Create user profile in Firestore
      await setDoc(doc(firestore, 'users', user.uid), userProfile);
      
      // Set custom claims via Cloud Function
      const assignUserRole = httpsCallable(functions, 'assignUserRole');
      const result = await assignUserRole({ userId: user.uid, role });
      
      const data = result.data as { success: boolean, message?: string };

      if (!data.success) {
        toast({
            title: 'فشل تعيين الدور',
            description: data.message || 'تم إنشاء الحساب بدور مصمم بشكل افتراضي.',
            variant: 'destructive'
        });
        // Update firestore with default role if function failed
        await setDoc(doc(firestore, 'users', user.uid), { ...userProfile, role: 'designer' }, { merge: true });
      }
      
      // Force refresh of the token to get custom claims
      await user.getIdToken(true);

      toast({
        title: 'تم إنشاء الحساب بنجاح',
        description: 'جاري تسجيل دخولك...',
      });

      router.push('/');

    } catch (error: any) {
      let errorMessage = 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
      // Check for Firebase Auth errors first
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'هذا البريد الإلكتروني مستخدم بالفعل. يرجى استخدام بريد إلكتروني آخر أو تسجيل الدخول.';
          break;
        case 'auth/weak-password':
          errorMessage = 'كلمة المرور ضعيفة جدًا. يجب أن تتكون من 6 أحرف على الأقل.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'البريد الإلكتروني غير صالح.';
          break;
        default:
           // Then check for Cloud Function specific errors
          if (error.code?.startsWith('functions')) {
            errorMessage = 'فشل في تعيين الدور. تم إنشاء الحساب بدور مصمم بشكل افتراضي.';
            console.error("Function error: ", error.message);
          }
          break;
      }
      
      toast({
        title: 'فشل إنشاء الحساب',
        description: errorMessage,
        variant: 'destructive',
      });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };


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
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first-name">الاسم الأول</Label>
                  <Input id="first-name" placeholder="الاسم الأول" required value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={loading} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">الاسم الأخير</Label>
                  <Input id="last-name" placeholder="الاسم الأخير" required value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={loading} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">اسم المستخدم</Label>
                <Input id="username" placeholder="اسم المستخدم" required value={username} onChange={(e) => setUsername(e.target.value)} disabled={loading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input id="email" type="email" placeholder="البريد الإلكتروني" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password">كلمة المرور</Label>
                  <Input id="password" type="password" placeholder="كلمة المرور" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading}/>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">تأكيد كلمة المرور</Label>
                  <Input id="confirm-password" type="password" placeholder="تأكيد كلمة المرور" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={loading} />
                </div>
              </div>

              <div className="space-y-2">
                  <Label>الدور</Label>
                  <RadioGroup defaultValue="designer" value={role} onValueChange={(value: Role) => setRole(value)} className="flex gap-4" disabled={loading}>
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

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                إنشاء الحساب
              </Button>
            </form>
             <Separator className="my-6">
                <span className="px-2 text-muted-foreground bg-background">أو</span>
            </Separator>
            <Button variant="outline" className="w-full" disabled={loading}>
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
