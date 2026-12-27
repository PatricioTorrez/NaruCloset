import type { Metadata } from 'next';
import { LoginForm } from './login-form';
import { Sprig } from '@/components/brand/decor';
import { LogoStacked } from '@/components/brand/logo';

export const metadata: Metadata = {
  title: 'Acceso al panel',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-canvas px-4 py-12">
      <span className="absolute -right-24 -bottom-32 -z-10 h-80 w-[30rem] rounded-[52%_48%_40%_60%/56%_50%_50%_44%] bg-pistachio/70" aria-hidden />
      <Sprig className="absolute right-12 bottom-0 -z-10 hidden h-56 text-forest/50 md:block" />
      <div className="w-full max-w-sm">
        <div className="mb-10 flex justify-center">
          <LogoStacked className="h-28" />
        </div>
        <div className="rounded-2xl border border-line bg-white p-6 md:p-8">
          <h1 className="font-display mb-6 text-2xl">Acceso al panel</h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
