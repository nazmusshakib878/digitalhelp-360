import { redirect } from "next/navigation";

// CV Maker tool removed — Professional CV is an order service now.
export default function CvMakerRedirect() {
  redirect("/order?service=cv-resume");
}
