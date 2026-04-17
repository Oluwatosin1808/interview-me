"use client";

import { useRouter } from "next/navigation";

const roles = [
  "Product Designer",
  "Frontend Developer",
  "Product Manager",
  "Data Analyst",
  "Data Scientist",
  "Social Media Manager",
  "Graphic Designer"
];

const roleMap: Record<string, string> = {
  "Product Designer": "product-designer",
  "Frontend Developer": "frontend-developer",
  "Product Manager": "product-manager",
  "Data Analyst": "data-analyst",
  "Data Scientist": "data-scientist",
  "Social Media Manager": "social-media-manager",
  "Graphic Designer": "graphic-designer"
};

export default function Home() {
  const router = useRouter();

  const handleRoleSelect = (role: string) => {
    const roleKey = roleMap[role];
    router.push(`/interview?role=${roleKey}`);
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-white px-4 py-8">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-black mb-4">
          Interview Me
        </h1>
        <p className="text-xl md:text-2xl text-black mb-12 font-light">
          Practice interviews out loud
        </p>

        <div className="space-y-3 md:space-y-4">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => handleRoleSelect(role)}
              className="w-full px-6 py-4 md:py-5 text-lg md:text-xl font-medium text-black bg-white border-2 border-black hover:bg-black hover:text-white transition-all duration-200 cursor-pointer"
            >
              {role}
            </button>
          ))}
        </div>

        <p className="text-sm text-black mt-8 opacity-60">
          Select a role to begin your mock interview.
        </p>
      </div>
    </main>
  );
}
