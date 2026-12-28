import { SignupForm } from "@/components/signup-form";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center px-4 sm:px-6 pt-24 pb-16">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700">
        <SignupForm />
      </div>
    </div>
  );
}
