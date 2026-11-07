'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Settings,
  LogOut,
  LogIn,
  Check,
  Shield,
  Award,
  Code2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth-context';
import { UserRole } from '@/lib/auth-types';

export function UserNav() {
  const router = useRouter();
  const { user, logout, switchDemoRole } = useAuth();

  if (!user) {
    return (
      <Link href="/login">
        <Button variant="outline" size="sm" className="h-8 px-3 text-xs gap-1.5 border-border">
          <LogIn className="w-3.5 h-3.5" />
          Sign in
        </Button>
      </Link>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleRoleSwitch = async (role: UserRole) => {
    await switchDemoRole(role);
    router.refresh();
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'lead_judge':
        return 'Judge';
      case 'organizer':
        return 'Organizer';
      case 'contender':
        return 'Contender';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-2 p-1 rounded-md hover:bg-secondary transition-colors focus:outline-none"
          title={`${user.name} (${user.title})`}
        >
          <div className="w-7 h-7 rounded-md bg-secondary border border-border flex items-center justify-center font-mono text-[11px] font-medium text-foreground">
            {initials}
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-medium text-foreground leading-tight truncate max-w-[110px]">
              {user.name}
            </span>
            <span className="text-[10px] text-muted-foreground leading-none">
              {getRoleBadge(user.role)}
            </span>
          </div>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-60 bg-popover border border-border p-1 text-xs" align="end" forceMount>
        <DropdownMenuLabel className="font-normal px-2.5 py-2">
          <div className="flex flex-col space-y-1">
            <p className="text-xs font-medium leading-none text-foreground">{user.name}</p>
            <p className="text-[11px] leading-none text-muted-foreground font-mono">{user.email}</p>
            <p className="text-[10px] text-muted-foreground/80 pt-0.5">{user.organization}</p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase font-mono px-2 py-1">
            Switch Persona (Demo)
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => handleRoleSwitch('lead_judge')}
            className="flex items-center justify-between text-xs cursor-pointer py-1.5"
          >
            <span className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-muted-foreground" />
              Lead Judge (Alex)
            </span>
            {user.role === 'lead_judge' && <Check className="w-3.5 h-3.5 text-[#4cc38a]" />}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleRoleSwitch('organizer')}
            className="flex items-center justify-between text-xs cursor-pointer py-1.5"
          >
            <span className="flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-muted-foreground" />
              Organizer (Elena)
            </span>
            {user.role === 'organizer' && <Check className="w-3.5 h-3.5 text-[#4cc38a]" />}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleRoleSwitch('contender')}
            className="flex items-center justify-between text-xs cursor-pointer py-1.5"
          >
            <span className="flex items-center gap-2">
              <Code2 className="w-3.5 h-3.5 text-muted-foreground" />
              Contender (Preet)
            </span>
            {user.role === 'contender' && <Check className="w-3.5 h-3.5 text-[#4cc38a]" />}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <Link href="/settings">
            <DropdownMenuItem className="text-xs cursor-pointer gap-2 py-1.5">
              <Settings className="w-3.5 h-3.5 text-muted-foreground" />
              Settings &amp; Keys
            </DropdownMenuItem>
          </Link>
          <Link href="/leaderboard">
            <DropdownMenuItem className="text-xs cursor-pointer gap-2 py-1.5">
              <User className="w-3.5 h-3.5 text-muted-foreground" />
              Leaderboard Studio
            </DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleLogout} className="text-xs cursor-pointer gap-2 text-destructive focus:text-destructive py-1.5">
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
