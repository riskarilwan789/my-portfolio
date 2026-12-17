export interface ProfileData {
  id: number;
  name: string;
  year_label: string;
  role_label: string;
  hero_left_copy: string;
  hero_right_copy: string;
  about_heading: string;
  about_body: string;
  education_degree: string;
  education_faculty: string;
  education_university: string;
  profile_image_url: string;
  email: string;
  linkedin_url: string;
  github_url: string;
  footer_tagline: string;
  updated_at: string;
}

export type SkillCategory = 'Programming' | 'Data Analytics' | 'Cybersecurity';

export interface SkillItem {
  id: number;
  category: SkillCategory;
  name: string;
  level_label: string;
  proficiency: number;
  sort_order: number;
}

export interface ProjectItem {
  id: number;
  project_number: string;
  title: string;
  description: string;
  technologies: string;
  image_url: string;
  github_url: string;
  is_sample: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CertificateItem {
  id: number;
  title: string;
  issuer: string;
  issue_date: string;
  file_url: string;
  file_type: 'image' | 'pdf';
  original_filename: string;
  created_at: string;
}

export interface LearningJourneyItem {
  id: number;
  category: string;
  title: string;
  period: string;
  description: string;
  sort_order: number;
}

export interface AchievementItem {
  id: number;
  title: string;
  description: string;
  date_label: string;
  sort_order: number;
}

export interface ResumeMeta {
  id: number;
  filename: string;
  file_url: string;
  file_size: number;
  uploaded_at: string;
}

export interface PortfolioPayload {
  profile: ProfileData;
  skills: SkillItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  learningJourney: LearningJourneyItem[];
  achievements: AchievementItem[];
  resume: ResumeMeta | null;
}
