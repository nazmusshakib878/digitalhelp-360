import { AdmissionPageTemplate } from "@/components/AdmissionPageTemplate";

export default function XiHscAdmissionPage() {
  return (
    <AdmissionPageTemplate
      badge="XI / HSC ADMISSION"
      title="একাদশ ও HSC ভর্তি সহায়তা"
      subtitle="একাদশ শ্রেণির অনলাইন কলেজ চয়েস, আবেদন ফি প্রদান, নিশ্চায়ন এবং মাইগ্রেশন প্রক্রিয়ায় সম্পূর্ণ সহায়তা।"
      accentColor="teal"
      features={[
        { title: "কলেজ চয়েস ও তালিকা তৈরি", desc: "আপনার নম্বর ও বিভাগ অনুযায়ী সেরা কলেজের তালিকা সাজিয়ে দেওয়া।" },
        { title: "অনলাইন আবেদন ও ফি প্রদান", desc: "বোর্ডের নিয়ম মেনে নির্ভুল আবেদন ও নিরাপদ ফি পরিশোধ।" },
        { title: "নিশ্চায়ন ও মাইগ্রেশন", desc: "নির্বাচিত কলেজে ভর্তি নিশ্চায়ন ও মাইগ্রেশন সেটআপ।" },
      ]}
    />
  );
}
