'use client';

import { MainLayout } from '@/components/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FilePlus, Filter, Search } from 'lucide-react';
import { tasks as sampleTasks } from '@/lib/placeholder-data';
import { useAuth } from '@/context/auth-context';
import Link from 'next/link';

export default function TasksPage() {
  const { userRole } = useAuth();

  const canAddTask = userRole === 'admin' || userRole === 'moderator';

  const statusVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in_progress': return 'secondary';
      case 'review': return 'secondary';
      case 'cancelled': return 'outline';
      case 'todo':
      default:
        return 'destructive';
    }
  };

  const priorityVariant = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'urgent': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'default';
    }
  };

  const statusText = (status: string) => {
    const map: { [key: string]: string } = {
        todo: "قيد الانتظار",
        in_progress: "قيد التنفيذ",
        review: "قيد المراجعة",
        completed: "مكتملة",
        cancelled: "ملغاة",
    }
    return map[status] || status;
  }

  const priorityText = (priority: string) => {
    const map: { [key: string]: string } = {
        low: "منخفضة",
        medium: "متوسطة",
        high: "عالية",
        urgent: "عاجلة",
    }
    return map[priority] || priority;
  }

  return (
    <MainLayout>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-foreground">المهام</h1>
          {canAddTask && (
            <Button asChild>
              <Link href="/tasks/new">
                <FilePlus className="me-2" />
                إضافة مهمة جديدة
              </Link>
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
             <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <CardTitle>قائمة المهام</CardTitle>
                <div className="flex gap-2">
                    <div className="relative flex-1 md:grow-0">
                        <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input type="search" placeholder="بحث في المهام..." className="w-full rounded-lg bg-muted pe-4 ps-10" />
                    </div>
                    <Select>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="الحالة" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">الكل</SelectItem>
                            <SelectItem value="todo">قيد الانتظار</SelectItem>
                            <SelectItem value="in_progress">قيد التنفيذ</SelectItem>
                            <SelectItem value="review">قيد المراجعة</SelectItem>
                            <SelectItem value="completed">مكتملة</SelectItem>
                            <SelectItem value="cancelled">ملغاة</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="الأولوية" />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="all">الكل</SelectItem>
                            <SelectItem value="low">منخفضة</SelectItem>
                            <SelectItem value="medium">متوسطة</SelectItem>
                            <SelectItem value="high">عالية</SelectItem>
                            <SelectItem value="urgent">عاجلة</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline">
                        <Filter className="me-2" />
                        تصفية
                    </Button>
                </div>
             </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المهمة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الأولوية</TableHead>
                  <TableHead>المشروع</TableHead>
                  <TableHead>المُعين له</TableHead>
                  <TableHead>تاريخ الاستحقاق</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sampleTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(task.status)}>{statusText(task.status)}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={priorityVariant(task.priority)}>{priorityText(task.priority)}</Badge>
                    </TableCell>
                    <TableCell>{task.project}</TableCell>
                    <TableCell>{task.assignedTo}</TableCell>
                    <TableCell>{task.dueDate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
