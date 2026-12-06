import { Logo } from "@/components/shell";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(28rem,36rem)]">
      <section className="guilloche relative hidden flex-col justify-between p-12 lg:flex">
        <div className="flex items-center gap-3">
          <Logo size={40} />
          <span className="text-lg font-bold">VNB Ngân hàng số</span>
        </div>
        <div className="max-w-md">
          <p className="text-4xl leading-tight font-bold">Tiền của bạn, rõ ràng đến từng đồng.</p>
          <p className="mt-4 text-white/75">
            Xem số dư, chuyển khoản trong vài bước, đặt lịch thanh toán định kỳ và nhận thông báo cho mọi biến động.
          </p>
        </div>
        <p className="text-sm text-white/60">Bản demo cho đồ án Bank Service.</p>
      </section>
      <main className="relative flex items-center justify-center px-4 py-10">
        <ThemeToggle className="absolute top-4 right-4" />
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Logo />
            <span className="font-bold">VNB Ngân hàng số</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
