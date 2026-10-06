const SERVICES = [
 {
  "slug": "web",
  "icon": "ti-code",
  "color": "blue",
  "title": "Web Development",
  "text": "Modern, responsive and high-performance websites for your business.",
  "points": [
   "Business & portfolio sites",
   "Flask / React web apps",
   "SEO + speed optimised"
  ]
 },
 {
  "slug": "mobile",
  "icon": "ti-device-mobile",
  "color": "cyan",
  "title": "Mobile App Development",
  "text": "Cross-platform mobile apps for Android & iOS with smooth performance.",
  "points": [
   "Android & iOS from one codebase",
   "Push notifications",
   "Store publishing help"
  ]
 },
 {
  "slug": "ml",
  "icon": "ti-brain",
  "color": "purple",
  "title": "Machine Learning & AI",
  "text": "Custom ML models, AI automation, recommendation systems and intelligent solutions.",
  "points": [
   "Custom ML models",
   "Recommendation systems",
   "LLM integration"
  ]
 },
 {
  "slug": "analytics",
  "icon": "ti-chart-histogram",
  "color": "teal",
  "title": "Data Analytics Dashboards",
  "text": "Interactive dashboards & reports to make better business decisions.",
  "points": [
   "Live BI dashboards",
   "Forecasting",
   "Automated reports"
  ]
 },
 {
  "slug": "bots",
  "icon": "ti-robot",
  "color": "pink",
  "title": "Chatbots & Automation",
  "text": "Smart chatbots and workflow automation to save time and increase efficiency.",
  "points": [
   "24/7 AI chatbots",
   "CRM / email automation",
   "Workflow agents"
  ]
 },
 {
  "slug": "api",
  "icon": "ti-api",
  "color": "indigo",
  "title": "API Integration & Backend",
  "text": "REST APIs, databases integration and scalable backend systems.",
  "points": [
   "REST API design",
   "Database integration",
   "Scalable cloud backends"
  ]
 }
];

// render service cards into every [data-render] container
document.querySelectorAll("[data-render]").forEach(box => {
  const full = box.dataset.render === "full";
  box.innerHTML = SERVICES.map(s => `
    <a class="svc-card c-${s.color} tilt" href="contact.html?service=${encodeURIComponent(s.title)}" id="${s.slug}">
      <span class="svc-ico"><i class="ti ${s.icon}"></i></span>
      <h3>${s.title}</h3><p>${s.text}</p>
      ${full ? "<ul>" + s.points.map(p => `<li><i class="ti ti-check"></i>${p}</li>`).join("") + "</ul>" : ""}
      <span class="go"><i class="ti ti-arrow-right"></i></span>
    </a>`).join("");
});
