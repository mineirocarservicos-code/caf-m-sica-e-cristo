// Temas dos quizzes rápidos (5 perguntas, valem pontos no ranking Sabedoria).
export type QuizTheme = { id: string; title: string; emoji: string; desc: string };
export const QUIZ_THEMES: QuizTheme[] = [
 {
  "id": "personagens",
  "title": "Personagens da Bíblia",
  "emoji": "🧔",
  "desc": "Reis, profetas e heróis da fé"
 },
 {
  "id": "parabolas",
  "title": "Parábolas de Jesus",
  "emoji": "🌱",
  "desc": "Histórias simples que ensinam muito"
 },
 {
  "id": "milagres",
  "title": "Milagres de Jesus",
  "emoji": "✨",
  "desc": "Sinais do poder e do amor de Deus"
 },
 {
  "id": "biblia",
  "title": "Conhecendo a Bíblia",
  "emoji": "📖",
  "desc": "Livros, autores e curiosidades"
 },
 {
  "id": "criacao",
  "title": "Criação e Patriarcas",
  "emoji": "🌍",
  "desc": "Gênesis e Êxodo"
 },
 {
  "id": "jesus",
  "title": "A vida de Jesus",
  "emoji": "✝️",
  "desc": "Do nascimento à ressurreição"
 }
];
