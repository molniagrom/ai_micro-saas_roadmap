import type { Localized } from '@/shared/i18n'

export const trainingProject = 'phychology.flow'
export const modules = [
  { id: 'auth', icon: 'checkSquare',
    title: ["Регистрация и вход психолога","Psychologist registration and sign-in","Rejestracja i logowanie psychologa"],
    goal: ["Сделай регистрацию, вход и выход для аккаунта психолога.","Build registration, sign-in and sign-out for psychologists.","Zbuduj rejestrację, logowanie i wylogowanie psychologa."],
    tasks: [
      ["Психолог может зарегистрироваться, войти и выйти","Verify psychologist registration, sign-in and sign-out","Sprawdź rejestrację, logowanie i wylogowanie psychologa"],
    ] },
  { id: 'idea', icon: 'light',
    title: ["Разбор задания Т‑0","Understand the T‑0 worksheet","Analiza arkusza T‑0"],
    goal: ["Разбери таблицу, несколько тестов за встречу и график динамики.","Break down the table, multiple tests per session, and the trend chart.","Przeanalizuj tabelę, wyniki kilku testów na sesję i wykres."],
    tasks: [
      ["Описаны поля бланка Т‑0 и логика графика","Document the T‑0 fields and chart logic","Opisz pola T‑0 i logikę wykresu"],
    ] },
  { id: 'foundation', icon: 'layers',
    title: ["Бэкенд: данные и API Т‑0","Backend: T‑0 data and API","Backend: dane i API T‑0"],
    goal: ["Подготовь схему встреч и измерений, валидацию и REST-контракт.","Design session and measurement storage, validation, and the REST contract.","Zaprojektuj dane sesji i pomiarów, walidację oraz kontrakt REST."],
    tasks: [
      ["Подготовлены миграции и тестовые измерения","Prepare migrations and synthetic measurements","Przygotuj migracje i pomiary syntetyczne"],
      ["Реализованы валидация и операции с записями","Implement validation and record operations","Zaimplementuj walidację i operacje na zapisach"],
    ] },
  { id: 'practice', icon: 'people',
    title: ["Фронтенд: экран психолога","Frontend: psychologist workspace","Frontend: panel psychologa"],
    goal: ["Добавь выбор карточки, таблицу и редактор встречи.","Connect client selection, a table and a session editor.","Połącz wybór klienta, tabelę i edytor sesji."],
    tasks: [
      ["Рабочий экран психолога подключён к API","Connect the psychologist workspace to the API","Połącz panel psychologa z API"],
    ] },
  { id: 'mvp', icon: 'code',
    title: ["Таблица и график Т‑0","T‑0 table and chart","Tabela i wykres T‑0"],
    goal: ["Построй график из баллов отдельных тестов с учётом пропусков.","Plot scores separately for each test and show missing measurements.","Pokaż wyniki osobno dla testów i uwzględnij braki."],
    tasks: [
      ["График строится по отдельным сериям тестов","Plot an independent series for each test","Rysuj niezależną serię dla każdego testu"],
    ] },
  { id: 'validation', icon: 'flask',
    title: ["Доступ клиента к Т‑0","Client access to T‑0","Dostęp klienta do T‑0"],
    goal: ["Психолог выдаёт и отзывает ссылку, клиент видит выбранные записи.","The psychologist grants and revokes a link to selected records.","Psycholog udostępnia wybrane wpisy linkiem i może cofnąć dostęp."],
    tasks: [
      ["Проверены клиентская ссылка и отзыв доступа","Verify the client link and access revocation","Sprawdź link klienta i cofnięcie dostępu"],
    ] },
  { id: 'quality', icon: 'target',
    title: ["Проверка сквозного сценария","Verify the end-to-end workflow","Weryfikacja całego scenariusza"],
    goal: ["Проверь несколько тестов за встречу, изоляцию данных и мобильный просмотр.","Verify multi-test sessions, data isolation, and mobile viewing.","Sprawdź kilka testów na sesję, izolację danych i widok mobilny."],
    tasks: [
      ["Пройдены интеграционные проверки и сквозной сценарий Т‑0","Pass integration checks and the T‑0 scenario","Zalicz testy integracyjne i scenariusz T‑0"],
    ] },
  { id: 'launch', icon: 'rocket',
    title: ["Демонстрация Т‑0 психологу","Demonstrate T‑0 to the psychologist","Demonstracja T‑0 dla psychologa"],
    goal: ["Покажи полный цикл на вымышленных данных и собери замечания по Т‑0.","Demonstrate the full workflow with synthetic data and gather feedback.","Pokaż cały proces na danych syntetycznych i zbierz uwagi."],
    tasks: [
      ["Проведено демо и записаны замечания по Т‑0","Run the demo and capture T‑0 feedback","Przeprowadź demo i zapisz uwagi dotyczące T‑0"],
    ] },
  { id: 'interviews', icon: 'people',
    title: ["Сценарий психолога и клиента","Psychologist and client workflow","Scenariusz psychologa i klienta"],
    goal: ["Уточни, кто вносит баллы, когда их обсуждают и что видит клиент.","Confirm who records scores, when they are reviewed, and what clients see.","Ustal, kto wpisuje wyniki, kiedy są omawiane i co widzi klient."],
    tasks: [
      ["С психологом уточнены ввод, просмотр и условия показа","Clarify entry, review and sharing with a psychologist","Uzgodnij wpisywanie, przegląd i udostępnianie z psychologiem"],
    ] },
  { id: 'market', icon: 'chart',
    title: ["Доработка трёх экранов","Refine the three screens","Dopracowanie trzech ekranów"],
    goal: ["Уточни интерфейс после демо, сохраняя основной сценарий.","Refine the interface after the demo while preserving the main workflow.","Dopracuj interfejs po demo, zachowując główny proces."],
    tasks: [
      ["Пройден прототип на вымышленных результатах","Walk through a prototype with synthetic scores","Przejdź prototyp na syntetycznych wynikach"],
    ] },
] as const

export type CourseModule = (typeof modules)[number]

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
  ['Workspace', ['Рабочее пространство с отдельными участниками и данными', 'A workspace with its own members and data', 'Przestrzeń robocza z własnymi uczestnikami i danymi']],
  ['RBAC', ['Управление доступом на основе ролей', 'Role-based access control', 'Kontrola dostępu oparta na rolach']],
  ['MFA', ['Подтверждение входа несколькими факторами', 'Multi-factor authentication', 'Uwierzytelnianie wieloskładnikowe']],
  ['ADR', ['Краткая запись архитектурного решения и его причин', 'Architecture decision record', 'Zapis decyzji architektonicznej i jej uzasadnienia']],
  ['C4', ['Модель описания архитектуры от контекста до компонентов', 'A model for describing architecture from context to components', 'Model opisu architektury od kontekstu po komponenty']],
  ['ERD', ['Диаграмма сущностей и их связей в модели данных', 'An entity-relationship diagram for a data model', 'Diagram encji i ich powiązań w modelu danych']],
  ['RLS', ['Ограничение доступа к строкам базы данных по политикам', 'Row-level database access policies', 'Polityki dostępu do poszczególnych wierszy bazy danych']],
]

export const taskId = (module: CourseModule, index: number) => `${module.id}-${index}`
export const taskIds = modules.flatMap(module => module.tasks.map((_, index) => taskId(module, index)))
