export type Project = {
  name: string;
  category?: string;
  description?: string;
  highlights?: string[];
  bullets?: string[];
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  videoUrl?: string;
  modelUrl?: string;
};

export type Experience = {
  company: string;
  location: string;
  dates: string;
  role: string;
  projects: Project[];
};

export type Content = {
  labels: { about: string; skills: string; education: string; projects: string; interest: string; experience: string; recommendation: string; story: string };
  story: string;
  hero: { tagline: string; greeting: string; role: string; photo: string };
  about: { title: string; quote: string; paragraphs: string[] };
  skills: { title: string; groups: { name: string; items: string[] }[] };
  experience: Experience[];
  education: {
    degree: string; dates: string; institution: string; description: string;
    extra: string; keyAreas: string[];
  }[];
  projects: Project[];
  interests: { name: string; description: string }[];
  contact: {
    title: string; email: string; phone: string; github: string;
    linkedin: string; resumeUrl: string; recommendationUrl: string;
    recommendationText: string;
  };
};
