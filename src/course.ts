export type Language = 'ru' | 'en' | 'pl'
type Localized = readonly [string, string, string]

export const languages: Language[] = ['ru', 'en', 'pl']
export const translate = (language: Language, value: Localized) => value[languages.indexOf(language)]

export const modules = [
  { id: 'idea', icon: 'light', color: 'violet', week: '1', hours: 7, theory: 2,
    title: ['Поиск и оценка идеи', 'Finding and evaluating an idea', 'Szukanie i ocena pomysłu'],
    goal: ['Сформулируй гипотезу и оцени, какую проблему стоит решить.', 'Form a hypothesis and assess which problem is worth solving.', 'Sformułuj hipotezę i oceń, który problem warto rozwiązać.'],
    tasks: [
      ['Сформулирована гипотеза продукта', 'Form a product hypothesis', 'Sformułuj hipotezę produktu'],
      ['Определена целевая аудитория', 'Define the target audience', 'Określ grupę docelową'],
    ] },
  { id: 'interviews', icon: 'people', color: 'pink', week: '2–3', hours: 12, theory: 2,
    title: ['Интервью с пользователями', 'Customer Development', 'Wywiady z użytkownikami'],
    goal: ['Проведи 10–15 интервью с соискателями и найди повторяющуюся проблему.', 'Interview 10–15 job seekers and identify a recurring problem.', 'Przeprowadź 10–15 wywiadów i znajdź powtarzający się problem.'],
    tasks: [
      ['Проведено 10–15 интервью', 'Conduct 10–15 interviews', 'Przeprowadź 10–15 wywiadów'],
      ['Подтверждена повторяющаяся проблема', 'Confirm a recurring problem', 'Potwierdź powtarzający się problem'],
    ] },
  { id: 'market', icon: 'chart', color: 'blue', week: '4', hours: 9, theory: 2,
    title: ['Исследование рынка', 'Market research', 'Badanie rynku'],
    goal: ['Сравни конкурентов, оцени спрос и выбери целевую аудиторию.', 'Compare competitors, assess demand and choose a target audience.', 'Porównaj konkurentów, oceń popyt i wybierz grupę docelową.'],
    tasks: [
      ['Изучены прямые и непрямые конкуренты', 'Study direct and indirect competitors', 'Zbadaj bezpośrednią i pośrednią konkurencję'],
      ['Найдено потенциальное конкурентное преимущество', 'Identify a potential competitive advantage', 'Znajdź potencjalną przewagę konkurencyjną'],
    ] },
  { id: 'validation', icon: 'flask', color: 'orange', week: '5–6', hours: 14, theory: 2,
    title: ['Валидация без кода', 'No-code validation', 'Walidacja bez kodu'],
    goal: ['Проверь интерес и готовность платить с помощью лендинга и Concierge MVP.', 'Test interest and willingness to pay with a landing page and a Concierge MVP.', 'Sprawdź zainteresowanie i gotowość do zapłaty za pomocą strony i Concierge MVP.'],
    tasks: [
      ['Создан лендинг', 'Build a landing page', 'Utwórz stronę docelową'],
      ['Проведён Concierge MVP', 'Run a Concierge MVP experiment', 'Przeprowadź eksperyment Concierge MVP'],
      ['Проверена готовность платить', 'Test willingness to pay', 'Sprawdź gotowość do zapłaty'],
    ] },
  { id: 'mvp', icon: 'code', color: 'green', week: '7–9', hours: 20, theory: 4,
    title: ['Создание MVP', 'MVP development', 'Budowa MVP'],
    goal: ['Подготовь PRD и выпусти первую рабочую версию продукта.', 'Write a PRD and release the first working version.', 'Przygotuj PRD i opublikuj pierwszą działającą wersję.'],
    tasks: [
      ['Подготовлен PRD продукта', 'Write the product PRD', 'Przygotuj PRD produktu'],
      ['Разработан и опубликован MVP', 'Develop and publish the MVP', 'Zbuduj i opublikuj MVP'],
    ] },
  { id: 'launch', icon: 'rocket', color: 'violet', week: '10', hours: 10, theory: 2,
    title: ['Запуск и монетизация', 'Launch and monetization', 'Start i monetyzacja'],
    goal: ['Привлеки первых пользователей, измерь удержание и протестируй тариф.', 'Acquire your first users, measure retention and test a pricing plan.', 'Pozyskaj pierwszych użytkowników, zmierz retencję i przetestuj cenę.'],
    tasks: [
      ['Привлечены реальные пользователи', 'Acquire real users', 'Pozyskaj prawdziwych użytkowników'],
      ['Измерено повторное использование', 'Measure repeat usage', 'Zmierz ponowne użycie'],
      ['Рассчитана себестоимость продукта', 'Calculate product costs', 'Oblicz koszty produktu'],
      ['Протестирована монетизация', 'Test monetization', 'Przetestuj monetyzację'],
    ] },
] as const

export type CourseModule = (typeof modules)[number]

export const weeks: { title: string; description: Localized; module: number }[] = [
  { title: 'Problem Discovery', description: ['Дневник поиска работы, формулировка гипотезы', 'Job-search diary and hypothesis', 'Dziennik poszukiwań pracy i hipoteza'], module: 0 },
  { title: 'Customer Discovery', description: ['Поиск респондентов, первые 5 интервью', 'Recruit participants and run the first 5 interviews', 'Znajdź uczestników i przeprowadź 5 wywiadów'], module: 1 },
  { title: 'Customer Development', description: ['Ещё 5–10 интервью, анализ потребностей', 'Run 5–10 more interviews and analyze needs', 'Przeprowadź kolejne 5–10 wywiadów i zbadaj potrzeby'], module: 1 },
  { title: 'Market Research', description: ['Конкурентная матрица, спрос, сегментация', 'Competitor matrix, demand and segmentation', 'Macierz konkurencji, popyt i segmentacja'], module: 2 },
  { title: 'Landing Page & Validation', description: ['Лендинг, форма заявок, привлечение аудитории', 'Landing page, signup form and audience outreach', 'Strona docelowa, formularz i pozyskiwanie odbiorców'], module: 3 },
  { title: 'Concierge MVP', description: ['Ручная услуга, повторные обращения, тест оплаты', 'Manual service, repeat usage and payment test', 'Ręczna obsługa, powroty i test płatności'], module: 3 },
  { title: 'Product Design', description: ['PRD, прототип, архитектура, требования', 'PRD, prototype, architecture and requirements', 'PRD, prototyp, architektura i wymagania'], module: 4 },
  { title: 'Development', description: ['Frontend, backend, AI-интеграция', 'Frontend, backend and AI integration', 'Frontend, backend i integracja AI'], module: 4 },
  { title: 'Beta Launch', description: ['Тестирование и публикация MVP', 'Test and publish the MVP', 'Przetestuj i opublikuj MVP'], module: 4 },
  { title: 'Growth & Monetization', description: ['Первые клиенты, экономика и аналитика', 'First customers, unit economics and analytics', 'Pierwsi klienci, ekonomika i analityka'], module: 5 },
]

export const glossary: [string, Localized][] = [
  ['Micro-SaaS', ['Небольшой самостоятельный программный сервис', 'A small, independent software service', 'Mała, niezależna usługa programowa']],
  ['Founder-Market Fit', ['Соответствие опыта основателя выбранному рынку', 'Alignment between a founder’s experience and their market', 'Dopasowanie doświadczenia założyciela do rynku']],
  ['CustDev', ['Исследование клиентов и их проблем', 'Research into customers and their problems', 'Badanie klientów i ich problemów']],
  ['ICP', ['Портрет идеального клиента', 'Ideal customer profile', 'Profil idealnego klienta']],
  ['JTBD', ['Задача, ради которой человек использует продукт', 'The job a person uses a product to accomplish', 'Zadanie, które użytkownik chce wykonać dzięki produktowi']],
  ['Pain Point', ['Конкретная проблема пользователя', 'A specific user problem', 'Konkretny problem użytkownika']],
  ['Value Proposition', ['Ценность продукта для клиента', 'The benefit a product offers its customers', 'Wartość produktu dla klienta']],
  ['Validation', ['Проверка гипотез реальным поведением пользователей', 'Testing assumptions against real user behavior', 'Sprawdzanie hipotez na podstawie rzeczywistych zachowań']],
  ['Concierge MVP', ['Ручное предоставление услуги до автоматизации', 'Delivering a service manually before automating it', 'Ręczna realizacja usługi przed jej automatyzacją']],
  ['MVP', ['Минимальный работающий продукт', 'Minimum viable product', 'Minimalny działający produkt']],
  ['PRD', ['Документ с требованиями к продукту', 'Product requirements document', 'Dokument wymagań produktowych']],
  ['PMF', ['Соответствие продукта потребностям рынка', 'Product-market fit', 'Dopasowanie produktu do potrzeb rynku']],
  ['GTM', ['Стратегия выхода продукта на рынок', 'Go-to-market strategy', 'Strategia wejścia produktu na rynek']],
  ['Retention', ['Удержание пользователей', 'User retention', 'Utrzymanie użytkowników']],
  ['MRR', ['Ежемесячная регулярная выручка', 'Monthly recurring revenue', 'Miesięczny powtarzalny przychód']],
  ['CAC', ['Стоимость привлечения клиента', 'Customer acquisition cost', 'Koszt pozyskania klienta']],
  ['LTV', ['Доход от клиента за весь период сотрудничества', 'Revenue from a customer over the entire relationship', 'Przychód od klienta przez cały okres współpracy']],
  ['Bootstrapping', ['Развитие бизнеса собственными силами', 'Growing a business with your own resources', 'Rozwijanie firmy własnymi siłami']],
]

export const taskId = (module: CourseModule, index: number) => `${module.id}-${index}`
export const taskIds = modules.flatMap(module => module.tasks.map((_, index) => taskId(module, index)))

