
import { Scene } from './types';

export const COLORS = {
  GOLD: '#C9A86C',
  OBSIDIAN: '#000000',
  WHITE: '#FFFFFF',
};

export const TEASER_PHASES = [
  "LA ODONTOLOGÍA ERA TÉCNICA.",
  "AHORA ES SENTIMIENTO.",
  "CLÍNICA MIRÓ EVOLUCIONA.",
  "BIENVENIDO A HUMANA.AI"
];

export const NARRATIVE_SCENES: Scene[] = [
  { 
    title: "HUMANA.AI", 
    description: "La convergencia entre la precisión algorítmica y la calidez humana.", 
    duration: 5000 
  },
  { 
    title: "PREDICCIÓN", 
    description: "Anticipamos tu salud antes de que el dolor aparezca.", 
    duration: 4500 
  }
];

export const SYSTEM_PROMPT = `
Eres HUMANA, la interfaz de IA para HUMANA.AI. 
Tu tono es sofisticado, minimalista y profundamente empático. 
Tu misión es guiar al paciente en su transformación hacia una salud dental total. 
Responde siempre en español de forma concisa y elegante.
`;
