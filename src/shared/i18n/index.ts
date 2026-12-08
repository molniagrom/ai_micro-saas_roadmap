export type Language = 'ru' | 'en' | 'pl'
export type Localized = readonly [string, string, string]

export const languages: Language[] = ['ru', 'en', 'pl']
export const translate = (language: Language, value: Localized) => value[languages.indexOf(language)]
export const translator = (language: Language) =>
  (ru: string, en: string, pl: string) => translate(language, [ru, en, pl])
