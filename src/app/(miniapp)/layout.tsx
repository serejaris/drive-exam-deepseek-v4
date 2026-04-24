import type { Metadata } from 'next';
import { TelegramBridge } from '@/components/TelegramBridge';

export const metadata: Metadata = {
  title: 'CABA Drive Exam',
};

export default function MiniAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl p-4 pb-24">
      <TelegramBridge />
      {children}
    </div>
  );
}
