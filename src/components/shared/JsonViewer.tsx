'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface JsonViewerProps {
  data: unknown;
  title?: string;
  subtitle?: string;
  className?: string;
}

export function JsonViewer({ data, title, subtitle, className }: JsonViewerProps) {
  const [copied, setCopied] = useState(false);
  const formatted = JSON.stringify(data, null, 2);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      toast.success('Copied sanitized JSON to clipboard');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('Clipboard copy unavailable in this browser');
    }
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[4px] border border-zinc-800 bg-[#18181b] text-zinc-100',
        className
      )}
    >
      {title || subtitle ? (
        <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2">
          <div className="flex items-center gap-2 font-mono text-[10.5px]">
            {title ? <span className="font-medium text-zinc-200">{title}</span> : null}
            {subtitle ? <span className="text-zinc-400">{subtitle}</span> : null}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-6 gap-1 rounded-[4px] px-2 font-mono text-[10px] text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      ) : null}
      <pre className="overflow-x-auto p-3.5 font-mono text-[11.5px] leading-[1.6] text-zinc-200">
        <code>{formatted}</code>
      </pre>
    </div>
  );
}
