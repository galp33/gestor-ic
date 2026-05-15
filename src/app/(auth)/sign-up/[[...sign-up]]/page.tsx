import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#0F172A]">GestorIC</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Gestión de proyectos de ingeniería civil
          </p>
        </div>
        <SignUp />
      </div>
    </div>
  );
}
