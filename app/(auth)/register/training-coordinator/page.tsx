import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Training coordinator account" };

export default function Page() {
  return <RegisterForm coordinator="training" />;
}
