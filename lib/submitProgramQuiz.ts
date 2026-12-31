import { quizVersion } from './programQuiz';
import { supabase } from './supabase';

export type QuizResult = { score: number; correct: boolean[]; passedAt: string | null };

export async function submitProgramQuiz(companyId: string, themeId: string, answers: number[]): Promise<QuizResult> {
  const { data, error } = await supabase.rpc('submit_program_quiz', {
    p_company: companyId, p_theme: themeId, p_version: quizVersion, p_answers: answers,
  });
  if (error || !data) {
    throw Error(error?.code === 'P0001' || error?.code === '22023'
      ? error.message : 'Le QCM n’a pas pu être enregistré. Réessayez.');
  }
  return data as QuizResult;
}
