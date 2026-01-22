export enum AppStep {
  INPUT_SCRIPT = 'INPUT_SCRIPT',
  GENERATING_CHARACTERS = 'GENERATING_CHARACTERS',
  REVIEW_CHARACTERS = 'REVIEW_CHARACTERS',
  RESEND_SCRIPT = 'RESEND_SCRIPT',
  GENERATING_SCENES = 'GENERATING_SCENES',
  FINAL_OUTPUT = 'FINAL_OUTPUT',
}

export interface PromptItem {
  id: string;
  text: string;
  type: 'character' | 'scene';
}

export interface GenerationConfig {
  apiKey: string;
}