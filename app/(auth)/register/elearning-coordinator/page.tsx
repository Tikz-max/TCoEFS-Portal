import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "E-learning coordinator account" };

export default function Page() {
  return <RegisterForm coordinator="elearning" />;
}
