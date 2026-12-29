/* Demo live lectures, recorded lectures and courses. */
"use strict";
var LEARN={
 live:[
  ["الذكاء الاصطناعي التوليدي في التعليم العالي (تجريبي)","Generative AI in Higher Education (Demo)",
   "محاضرة مباشرة تجريبية موسومة: فرص الذكاء الاصطناعي التوليدي في الجامعات، النزاهة الأكاديمية، وأسئلة مفتوحة.",
   "Labelled demo live lecture: generative AI opportunities in universities, academic integrity, and open Q&A.",90,8,"18:00"],
  ["بناء علامة شركة ناشئة عُمانية (تجريبي)","Building an Omani Startup Brand (Demo)",
   "جلسة مباشرة تجريبية موسومة لرواد الأعمال: الهوية، الرسالة، وقنوات الوصول الأولى في السوق العُماني والخليجي.",
   "Labelled demo live session for founders: identity, message, and first go-to-market channels in Oman and the Gulf.",75,6,"19:00"],
  ["الأمن السيبراني للمنصات الرقمية الصغيرة (تجريبي)","Cybersecurity for Small Digital Platforms (Demo)",
   "محاضرة مباشرة تجريبية موسومة: أهم المخاطر العملية للمنصات الناشئة وكيف تُدار بميزانية محدودة.",
   "Labelled demo live lecture: the practical risks that matter for young platforms and how to manage them on a small budget.",60,10,"17:00"],
  ["تصميم تجربة تعلم إلكتروني ثنائية اللغة (تجريبي)","Designing a Bilingual E-Learning Experience (Demo)",
   "جلسة مباشرة تجريبية موسومة للمعلمين ومصممي الدورات: عربية وإنجليزية بجودة متساوية دون أن تكون إحداهما ترجمة لاحقة.",
   "Labelled demo live session for teachers and course designers: Arabic and English at equal quality, neither an afterthought translation.",60,5,"16:00"]],
 recorded:[
  ["معالجة اللغة العربية بالذكاء الاصطناعي (تجريبي)","Arabic NLP with Artificial Intelligence (Demo)",55,7],
  ["التسويق الرقمي للشركات الصغيرة في عُمان (تجريبي)","Digital Marketing for Small Businesses in Oman (Demo)",45,5],
  ["أساسيات حماية حسابات المستخدمين (تجريبي)","Protecting User Accounts: The Essentials (Demo)",65,9],
  ["الوقاية المجتمعية والتغذية الصحية (تجريبي)","Community Prevention & Healthy Nutrition (Demo)",50,6],
  ["كتابة أهداف تعلم قابلة للقياس (تجريبي)","Writing Measurable Learning Objectives (Demo)",40,5],
  ["حوكمة الشركات الناشئة: الأساسيات القانونية (تجريبي)","Startup Corporate Governance: Legal Essentials (Demo)",60,8]],
 courses:[
  ["مدخل عملي إلى التعلم الآلي (تجريبي)","A Practical Introduction to Machine Learning (Demo)",
   "وحدتان وستة دروس: الأساسيات، ثم بناء أول نموذج من تجهيز البيانات إلى التدريب والتقييم.",
   "Two modules, six lessons: foundations, then building your first model from data prep to training and evaluation.",128,35],
  ["تصميم دورة إلكترونية ناجحة ثنائية اللغة (تجريبي)","Designing a Successful Bilingual Online Course (Demo)",
   "وحدتان وستة دروس: هيكل الدورة، ثم تقديمها بالعربية والإنجليزية بجودة متساوية.",
   "Two modules, six lessons: course structure, then equal-quality delivery in Arabic and English.",106,24],
  ["أساسيات المصرفية الإسلامية والحوكمة (تجريبي)","Islamic Banking & Governance Essentials (Demo)",
   "وحدتان وستة دروس: المبادئ والصيغ، ثم الحوكمة والامتثال وحالات من السوق الخليجي.",
   "Two modules, six lessons: principles and modes, then governance, compliance, and Gulf market cases.",131,39]]
};

/* Expert studio: icon-grid hub, one page per option (viewing only).
   Mirrors the current preview: 4 groups, 17 sections. */
