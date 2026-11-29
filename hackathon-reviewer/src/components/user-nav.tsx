'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FolderGit2, LayoutGrid, LogOut, MailCheck, User } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/components/auth-context';

export function UserNav() {
  const router = useRouter();
  const { user, isLoading, logout, verificationRequired } = useAuth();
  const [resent, setResent] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  if (isLoading) return <span className="w-8 h-8 rounded-full bg-muted/60" aria-hidden />;

  if (!user) {
    return (
      <Link
        href="/login"
        className="h-8 px-3 inline-flex items-center rounded-full border border-slate-200/90 dark:border-border text-xs font-medium text-foreground hover:bg-slate-100 dark:hover:bg-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E66F5]/50"
      >
        Sign in
      </Link>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          className="w-8 h-8 rounded-full bg-slate-100 dark:bg-card border border-slate-200/90 dark:border-border flex items-center justify-center font-mono text-[11px] font-semibold text-foreground hover:bg-slate-200/70 dark:hover:bg-accent transition-[background-color,transform] duration-150 ease-out-emil active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]"
          aria-label={`Account menu for ${user.name}`}
        >
          {initials}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-60 bg-popover border border-border p-1 text-xs" align="end">
        <DropdownMenuLabel className="font-normal px-2.5 py-2">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium leading-none text-foreground">{user.name}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
            <p className="pt-1">
              <span className="inline-flex h-5 px-2 items-center rounded-full bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400 text-[11px] font-medium capitalize">
                {user.role}
              </span>
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {verificationRequired && user.emailVerified === false && (
          <>
            <DropdownMenuItem
              onSelect={async (e) => {
                e.preventDefault();
                setResent('sending');
                try {
                  const res = await fetch('/api/auth/resend', { method: 'POST' });
                  const data = await res.json();
                  setResent(data.success && data.sent !== false ? 'sent' : 'failed');
                } catch {
                  setResent('failed');
                }
              }}
              className="text-xs cursor-pointer gap-2 py-1.5 text-amber-700 dark:text-amber-400 focus:text-amber-700"
            >
              <MailCheck className="w-3.5 h-3.5" />
              {resent === 'sent' ? 'Check your inbox for the link' : resent === 'sending' ? 'Sending…' : resent === 'failed' ? 'Could not send. Try later' : 'Confirm your email (send link)'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {user.role === 'organizer' ? (
          <DropdownMenuItem asChild className="text-xs cursor-pointer gap-2 py-1.5">
            <Link href="/organize">
              <LayoutGrid className="w-3.5 h-3.5 text-muted-foreground" />
              Your hackathons
            </Link>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild className="text-xs cursor-pointer gap-2 py-1.5">
            <Link href="/me">
              <FolderGit2 className="w-3.5 h-3.5 text-muted-foreground" />
              Your projects
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className="text-xs cursor-pointer gap-2 py-1.5">
          <Link href="/hackathons">
            <User className="w-3.5 h-3.5 text-muted-foreground" />
            All hackathons
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={async () => {
            await logout();
            router.push('/');
            router.refresh();
          }}
          className="text-xs cursor-pointer gap-2 text-destructive focus:text-destructive py-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
