import { AdmissionPageTemplate } from "@/components/AdmissionPageTemplate";

export default function ScholarshipPage() {
  return (
    <AdmissionPageTemplate
      badge="SCHOLARSHIPS & STUDY ABROAD"
      title="বৃত্তি ও বিদেশে পড়াশোনা সহায়তা"
      subtitle="সরকারি উপবৃত্তি, মেধাবৃত্তি এবং বিদেশে উচ্চশিক্ষার প্রাথমিক আবেদন ও ডকুমেন্ট প্রস্তুতিতে সহায়তা।"
      accentColor="amber"
      features={[
        { title: "সরকারি ও বোর্ড বৃত্তি", desc: "উপবৃত্তি ও মেধাবৃত্তির অনলাইন ফর্ম পূরণ ও ব্যাংক তথ্য সংযুক্তি।" },
        { title: "বিদেশে পড়াশোনা প্রস্তুতি", desc: "SOP গাইডলাইন, একাডেমিক CV ও প্রাথমিক বিশ্ববিদ্যালয় আবেদন।" },
        { title: "ইমেইল ও ডকুমেন্ট ফরম্যাটিং", desc: "প্রফেসর বা অ্যাডমিশন অফিসে পাঠানোর জন্য পেশাদার ডকুমেন্ট তৈরি।" },
      ]}
    />
  );
}
