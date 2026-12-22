import pages from "./routes.json";
export type Page = (typeof pages)[number];
export const all: Page[] = pages;
export const primary = pages.filter((p) => !p.parent && p.order >= 0);
export const services = primary.filter((p) => p.path.startsWith("/services/"));
export const childrenOf = (p: Page) => pages.filter((x) => x.parent === p.id);
export const get = (id: string) => pages.find((x) => x.id === id)!;
export const about =
  "Alovia brings together cosmetic care and physiotherapy, combining modern technologies with traditional Ayurveda.";
export const editorial: Record<string, string> = {
  P02: about,
  P04: "Weight management at Alovia covers individual goals, nutrition, body contouring and muscle toning.",
  P05: "The programme focuses on setting realistic personal goals and maintaining them over time.",
  P11: "Alovia’s approach to weight management considers personal circumstances and individual health assessments.",
  P12: "Explore skin concerns from acne and pigmentation to fine lines, alongside facials and cosmetic make-up.",
  P15: "The original overview discusses under-eye pigmentation, structure and the appearance of blood vessels.",
  P27: "Explore hair and scalp concerns including hair fall, thinning and dandruff.",
  P33: "Laser hair removal is the focus of Alovia’s laser treatment section.",
  P34: "Alovia’s Ayurveda section brings together traditional practices and individual care, including Panchakarma and De-Stress.",
  P40: "Physiotherapy focuses on movement, strength and everyday function. Alovia’s overview includes manual therapy, exercise and biomechanics.",
};
export const faq = [
  [
    "What techniques do you use?",
    "Techniques vary by service. Specific methods and equipment still need clinical confirmation.",
  ],
  [
    "How many treatments will I need?",
    "The original consultation process included a discussion of individual treatment needs. There is no fixed number listed.",
  ],
  [
    "I am nervous about having my first treatment. How can you reassure me that everything will be OK?",
    "The consultation is a chance to ask about each step of the procedure and raise any concerns before deciding.",
  ],
  [
    "How do I confirm my upcoming appointments? Can I walk in?",
    "Current appointment channels and walk-in arrangements are unconfirmed. This preview cannot confirm appointments.",
  ],
  [
    "How much does your treatment cost?",
    "Alovia previously described providing an estimate after consultation. Current prices are unavailable.",
  ],
];
