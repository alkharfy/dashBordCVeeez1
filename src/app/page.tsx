import { MainLayout } from '@/components/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckSquare, FolderKanban, Users, Users2 } from 'lucide-react';
import { recentTasks, stats } from '@/lib/placeholder-data';

export default function DashboardPage() {
  const statusVariant = (status: string) => {
    switch (status) {
      case 'مكتملة': return 'default';
      case 'قيد التنفيذ': return 'secondary';
      case 'عاجلة': return 'destructive';
      default: return 'outline';
    }
  };

  const priorityVariant = (priority: string) => {
    switch (priority) {
      case 'عالية': return 'destructive';
      case 'متوسطة': return 'secondary';
      case 'منخفضة': return 'outline';
      default: return 'default';
    }
  }

  const statIcons = [
    <CheckSquare key="1" className="size-6 text-primary" />,
    <FolderKanban key="2" className="size-6 text-primary" />,
    <Users key="3" className="size-6 text-primary" />,
    <Users2 key="4" className="size-6 text-primary" />,
  ];

  return (
    <MainLayout>
      <div className="flex flex-col gap-8">
        <h1 className="text-3xl font-bold text-foreground">لوحة التحكم</h1>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                {statIcons[index]}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>أحدث المهام</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المهمة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الأولوية</TableHead>
                  <TableHead>تاريخ الاستحقاق</TableHead>
                  <TableHead>المشروع</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(task.status)}>{task.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
                    </TableCell>
                    <TableCell>{task.dueDate}</TableCell>
                    <TableCell>{task.project}</TableCell>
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
