import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { SettingsForm } from '@/components/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/home');

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Настройки</h1>
      <SettingsForm
        initial={{
          languageMode: user.languageMode,
          timezone: user.timezone,
          reminderEnabled: user.reminder?.enabled ?? true,
          reminderTime: user.reminder?.timeLocal ?? '09:00',
        }}
      />
    </main>
  );
}
