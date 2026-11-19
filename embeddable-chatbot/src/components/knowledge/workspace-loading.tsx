import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { WorkspaceLoadingIllustration } from './workspace-loading-illustration';

/**
 * Full-page loading state for the workspace. The shell of the page that is about to
 * load sits at the foot of the screen and shimmers where data will land; the status
 * line above it says what is happening. The picture is decoration, so the status text
 * is the live region.
 */
export function WorkspaceLoading({ message = 'Verifying workspace session' }: { message?: string }) {
  // The picture picks its phone or desktop layout on the client, so it fades in once that is done
  // instead of flashing the desktop layout first.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div className="flex min-h-[calc(100dvh/var(--page-zoom,1))] flex-col items-center overflow-hidden bg-[#faf9f6] font-sans">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-12 pt-16">
        <svg className="h-7 w-7 shrink-0 fill-current text-neutral-900" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
        </svg>
        <p role="status" aria-live="polite" className="flex items-center gap-2 text-[13px] text-neutral-500">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d95829] motion-reduce:animate-none" aria-hidden="true" />
          <span>{message}</span>
        </p>
      </div>
      {/* The aspect ratio reserves the stage's height before it scales, so the page does not shift when it hydrates. */}
      <div
        aria-hidden="true"
        className={`aspect-[358/280] w-full max-w-[1040px] shrink-0 transition-opacity duration-300 ease-out motion-reduce:transition-none min-[560px]:aspect-[720/280] ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <WorkspaceLoadingIllustration />
      </div>
    </div>
  );
}