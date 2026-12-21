import { CheckCircle2, Clock, AlertCircle, XCircle, RotateCw } from 'lucide-react';

type Tone = 'green' | 'blue' | 'amber' | 'red' | 'slate' | 'navy';

interface StatusLabelProps {
  label: string;
  tone?: Tone;
  withIcon?: boolean;
}

const toneMap: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  blue: 'bg-blue-50 text-blue-800 border-blue-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-800 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-[#EEF4FA] text-[#0F2942] border-[#C9DCEE]',
};

export function StatusLabel({ label, tone = 'slate', withIcon = true }: StatusLabelProps) {
  const Icon =
    tone === 'green'
      ? CheckCircle2
      : tone === 'red'
        ? XCircle
        : tone === 'amber'
          ? AlertCircle
          : tone === 'blue'
            ? Clock
            : RotateCw;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${toneMap[tone]}`}
    >
      {withIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      {label}
    </span>
  );
}

export function getProposalStatusTone(status: string): Tone {
  switch (status) {
    case 'Approved DPPM':
      return 'green';
    case 'Rejected DPPM':
      return 'red';
    case 'Revision':
      return 'amber';
    case 'Revised':
      return 'navy';
    default:
      return 'blue';
  }
}

export function getBookStatusTone(status: string): Tone {
  if (status === 'Selesai DAU') return 'green';
  if (status === 'Revision Prodi/KPPMF') return 'amber';
  if (status === 'On Process DAU') return 'navy';
  return 'blue';
}

export function getTicketStatusTone(status: string): Tone {
  if (status === 'selesai') return 'green';
  if (status === 'diproses') return 'amber';
  return 'blue';
}

export function getTicketStatusText(status: string): string {
  if (status === 'selesai') return 'Selesai';
  if (status === 'diproses') return 'Diproses';
  return 'Menunggu';
}
