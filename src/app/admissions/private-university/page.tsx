import { AdmissionPageTemplate } from "@/components/AdmissionPageTemplate";

export default function PrivateUniversityPage() {
  return (
    <AdmissionPageTemplate
      badge="PRIVATE UNIVERSITY ADMISSION"
      title="প্রাইভেট বিশ্ববিদ্যালয় ভর্তি সহায়তা"
      subtitle="দেশের শীর্ষ প্রাইভেট বিশ্ববিদ্যালয়গুলোতে ভর্তি আবেদন, ওয়েভার তথ্য ও ডকুমেন্ট প্রস্তুতিতে সহায়তা।"
      accentColor="purple"
      features={[
        { title: "অনলাইন অ্যাডমিশন ফর্ম", desc: "পছন্দের প্রাইভেট বিশ্ববিদ্যালয়ের ভর্তি ফর্ম নির্ভুলভাবে পূরণ।" },
        { title: "ওয়েভার ও স্কলারশিপ তথ্য", desc: "SSC/HSC ফলাফলের ভিত্তিতে টিউশন ফি ওয়েভার সম্পর্কে গাইডলাইন।" },
        { title: "ডকুমেন্ট ভেরিফিকেশন", desc: "ভর্তির জন্য প্রয়োজনীয় কাগজপত্র ও ছবি প্রস্তুতকরণ।" },
      ]}
    />
  );
}
