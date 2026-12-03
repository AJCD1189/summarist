import type { Metadata } from "next";
import { AuthProvider } from "../../components/auth";
import { ChoosePlan } from "./choose-plan";
import "./plans.css";

export const metadata: Metadata = { title: "Summarist | Choose a plan" };

export default function Page() {
  return <AuthProvider><ChoosePlan /></AuthProvider>;
}
