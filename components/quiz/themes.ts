export const QUIZ_THEMES = {
  vocabulary: {
    solid: 'bg-blue-600 text-white hover:bg-blue-700',
    text: 'text-blue-600 dark:text-blue-400',
    bar: 'bg-blue-500',
    pill: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    prompt: 'bg-blue-50 dark:bg-blue-950/30',
    focus: 'focus:border-blue-500',
    option: 'hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40',
    current: 'bg-blue-600 text-white border-blue-600',
  },
  kanji: {
    solid: 'bg-purple-600 text-white hover:bg-purple-700',
    text: 'text-purple-600 dark:text-purple-400',
    bar: 'bg-purple-500',
    pill: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    prompt: 'bg-purple-50 dark:bg-purple-950/30',
    focus: 'focus:border-purple-500',
    option:
      'hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40',
    current: 'bg-purple-600 text-white border-purple-600',
  },
  grammar: {
    solid: 'bg-green-600 text-white hover:bg-green-700',
    text: 'text-green-600 dark:text-green-400',
    bar: 'bg-green-500',
    pill: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    prompt: 'bg-green-50 dark:bg-green-950/30',
    focus: 'focus:border-green-500',
    option:
      'hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-950/40',
    current: 'bg-green-600 text-white border-green-600',
  },
};

export type QuizTheme = keyof typeof QUIZ_THEMES;
