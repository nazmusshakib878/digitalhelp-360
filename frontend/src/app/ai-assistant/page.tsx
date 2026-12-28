import { redirect } from "next/navigation";

// AI assistant removed — support page is the help route now.
export default function AiAssistantRedirect() {
  redirect("/support");
}
