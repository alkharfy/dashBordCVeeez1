
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from './ui/sidebar';
import {
  CheckSquare,
  Home,
  LogOut,
  Shield,
  User,
  Users,
  Settings,
  BrainCircuit,
  Users2,
  UserPlus,
  Beaker,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export function AppSidebar() {
  const pathname = usePathname();
  const { userRole, handleLogout } = useAuth();

  const navItems = [
    { href: '/', label: 'لوحة التحكم', icon: Home, roles: ['admin', 'moderator', 'designer'] },
    { href: '/tasks', label: 'المهام', icon: CheckSquare, roles: ['admin', 'moderator', 'designer'] },
    { href: '/tasks/prioritize', label: 'تحديد أولويات المهام', icon: BrainCircuit, roles: ['admin', 'moderator', 'designer'] },
    { href: '/clients', label: 'العملاء', icon: Users, roles: ['admin', 'moderator'] },
    { href: '/teams', label: 'الفرق', icon: Users2, roles: ['admin', 'moderator'] },
    { href: '/profile', label: 'الملف الشخصي', icon: User, roles: ['admin', 'moderator', 'designer'] },
  ];
  
  const adminNavItems = [
      { href: '/admin', label: 'الإدارة', icon: Shield, roles: ['admin'] },
      { href: '/admin/users/new', label: 'إضافة مستخدم', icon: UserPlus, roles: ['admin'] },
      { href: '/admin/test', label: 'صفحة اختبار', icon: Beaker, roles: ['admin'] },
  ];

  const bottomNavItems = [
    { href: '/settings', label: 'الإعدادات', icon: Settings, roles: ['admin', 'moderator', 'designer'] },
  ];

  const isActive = (href: string) => {
    // Exact match for homepage, otherwise check for start of path.
    return href === '/' ? pathname === href : pathname.startsWith(href);
  };

  const hasPermission = (roles: string[]) => {
      return userRole && roles.includes(userRole);
  }

  return (
    <Sidebar side="right" collapsible="icon">
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-8 text-primary"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>
          <h1 className="text-xl font-bold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            Mohamoon
          </h1>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            hasPermission(item.roles) && (
                <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={isActive(item.href)}
                    tooltip={item.label}
                >
                    <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>
            )
          ))}
          {hasPermission(['admin']) && <SidebarSeparator />}
          {adminNavItems.map((item) => (
             hasPermission(item.roles) && (
                <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={isActive(item.href)}
                    tooltip={item.label}
                >
                    <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>
             )
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          {bottomNavItems.map((item) => (
             hasPermission(item.roles) && (
                <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={isActive(item.href)}
                    tooltip={item.label}
                >
                    <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>
             )
          ))}
        </SidebarMenu>
        <SidebarSeparator />
        <SidebarMenu>
           <SidebarMenuItem>
              <SidebarMenuButton tooltip="تسجيل الخروج" onClick={handleLogout}>
                <LogOut />
                <span>تسجيل الخروج</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
