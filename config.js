// Settings for the Rawayi wholesale site.
window.RAWAYI = {
  whatsapp: "919106746020",
  instagram: "https://www.instagram.com/rawayi.india",
  shop: "https://rawayi.com",
  minSets: 4,
  // false: the order form is open without choosing any sets. true: buyers must choose minSets first.
  requireMinimum: false,
  leadTime: "20–25 days",
  // Google Form at the bottom of every product page.
  // url: the form's /viewform link. The entry numbers come from the form's "Get pre-filled link".
  form: {
    url: "https://docs.google.com/forms/d/e/1FAIpQLSf7Bu7ynJpDQj_f3hRE4xVIWPsw-FKCw1Ref4mczBd5jeT_Pg/viewform",
    product: "entry.794423114", order: "entry.1039650282", sets: "entry.1359724820", dispatch: "entry.1727362775"
  },
  // Where the Manage stock page saves.
  repo: { owner: "SFRawayi", name: "rawayi-wholesale", branch: "main" }
};
