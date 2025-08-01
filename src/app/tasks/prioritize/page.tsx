import { MainLayout } from '@/components/main-layout';
import { PrioritizeTaskForm } from './prioritize-form';

export default function PrioritizeTaskPage() {
  return (
    <MainLayout>
      <div className="space-y-4">
        <div>
            <h1 className="text-3xl font-bold">تحديد أولويات المهام بالذكاء الاصطناعي</h1>
            <p className="text-muted-foreground">
            استخدم مساعدنا الذكي لاقتراح الأولوية المثلى للمهمة بناءً على تاريخ الاستحقاق وأهداف المشروع وتوفر أعضاء الفريق.
            </p>
        </div>
        <PrioritizeTaskForm />
      </div>
    </MainLayout>
  );
}
