export type IntroCategory = 'recruit' | 'business' | 'social' | 'pitch';

export interface IntroRequest {
  category: IntroCategory;
  role: string;
  topic: string;
  tone: string;
  lengthLimit: number; // in characters, e.g. 300, 500, 800, 1000
  keywords: string[];
  experiences: string;
  strengths: string;
  customPrompt?: string;
}

export interface GeneratedIntro {
  id: string;
  title: string;
  category: IntroCategory;
  role: string;
  topic: string;
  content: string;
  keywords: string[];
  tone: string;
  lengthLimit: number;
  createdAt: string;
}

export interface PresetProfile {
  name: string;
  category: IntroCategory;
  role: string;
  topic: string;
  tone: string;
  lengthLimit: number;
  keywords: string[];
  experiences: string;
  strengths: string;
}
