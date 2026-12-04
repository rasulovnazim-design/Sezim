/* =====================================================================
   SEZIM AIR: CONTENT FILE
   ---------------------------------------------------------------------
   All the words in the game live here: questions, answers, explanations,
   Nazim's notes, the date invitation and every button label.

   HOW TO EDIT SAFELY
   - Change only the text between the quotes "like this".
   - If your text needs a double quote inside it, use «ёлочки» or
     'single quotes' instead, or write \" (backslash + quote).
   - Keep the commas at the end of lines exactly where they are.
   - Every text has a Russian version (ru) and an English version (en).
     Russian is shown by default; English appears when she taps EN.

   QUESTIONS
   - Every flight has exactly 6 questions.
   - Each question has 4 answers. THE CORRECT ANSWER IS ALWAYS FIRST
     in the list. The game shuffles the answers for her, so you never
     need to worry about the order.
   - Keep the Russian and English answers in the same order.
   - "why" is the one-line explanation shown after she answers.

   After editing, open index.html in a browser to check nothing broke.
   If the page stays blank, a comma or quote is probably missing.
   ===================================================================== */

window.SEZIM_CONTENT = {

  /* -------------------------------------------------------------------
     PEOPLE (first names only)
     ------------------------------------------------------------------- */
  her: { ru: "Сезим", en: "Sezim" },
  me:  { ru: "Назим", en: "Nazim" },

  /* -------------------------------------------------------------------
     ★★★ DATE INVITATION ★★★  Edit this ONE line to change the date and plan.
     "date" appears on the boarding pass; "plan" is the invitation text.
     ------------------------------------------------------------------- */
  invitation: { date: { ru: "Февраль 2027", en: "February 2027" }, plan: { ru: "Свидание: вечер вдвоём в Бишкеке. Точный день выберем вместе.", en: "A date: an evening together in Bishkek. We'll choose the exact day together." } },

  /* The home screen counts down to this moment (Bishkek time, UTC+6). */
  countdownTo: "2027-02-01T00:00:00+06:00",

  /* -------------------------------------------------------------------
     ★★★ YOUR TELEGRAM ★★★  Put your Telegram username here, without the @
     (for example "nazim_example"). Then every "Send / Reply on Telegram"
     button opens YOUR chat directly with her message already typed.
     Leave it as "" and she picks the chat herself instead.
     ------------------------------------------------------------------- */
  telegramUsername: "nazimrasulov",

  /* The message pre-filled when she taps "Reply on Telegram" on the boarding pass. */
  replyMessage: { ru: "Да, я поднимаюсь на борт ✈️", en: "Yes, I'm boarding ✈️" },

  /* The message she sends when she answers the question in one of your notes.
     {flight}, {city}, {question} and {answer} are filled in by the game.
     \n means a new line. */
  answerMessage: {
    ru: "✈️ Sezim Air · рейс {flight}, {city}\n\nВопрос: {question}\n\nМой ответ: {answer}",
    en: "✈️ Sezim Air · flight {flight}, {city}\n\nQuestion: {question}\n\nMy answer: {answer}"
  },

  /* How many correct answers out of 6 are needed to land. */
  passMark: 4,

  /* -------------------------------------------------------------------
     CITIES on the route, in order (London first, Bishkek last).
     ------------------------------------------------------------------- */
  cities: [
    { code: "LHR", ru: "Лондон",  en: "London"   },
    { code: "CDG", ru: "Париж",   en: "Paris"    },
    { code: "IST", ru: "Стамбул", en: "Istanbul" },
    { code: "DXB", ru: "Дубай",   en: "Dubai"    },
    { code: "TAS", ru: "Ташкент", en: "Tashkent" },
    { code: "ALA", ru: "Алматы",  en: "Almaty"   },
    { code: "FRU", ru: "Бишкек",  en: "Bishkek"  }
  ],

  /* -------------------------------------------------------------------
     FLIGHTS: six flights, each with a topic, 6 questions and a note.
     Flight 1 flies from city 1 to city 2, flight 2 from city 2 to 3, etc.
     ------------------------------------------------------------------- */
  flights: [

    /* ================================================================
       FLIGHT 1: LONDON → PARIS. Topic: airport and city codes
       ================================================================ */
    {
      number: "101",
      topic: { ru: "Коды аэропортов и городов", en: "Airport and city codes" },
      questions: [
        {
          ru: { q: "Какой город скрывается за кодом аэропорта LHR?",
                a: ["Лондон", "Лиссабон", "Лахор", "Лидс"],
                why: "LHR: лондонский аэропорт Хитроу, самый загруженный в Великобритании." },
          en: { q: "Which city is behind the airport code LHR?",
                a: ["London", "Lisbon", "Lahore", "Leeds"],
                why: "LHR is London Heathrow, the busiest airport in the UK." }
        },
        {
          ru: { q: "CDG: главный аэропорт какого города?",
                a: ["Париж", "Копенгаген", "Кёльн", "Касабланка"],
                why: "CDG: парижский аэропорт имени Шарля де Голля. У Копенгагена код CPH, у Кёльна CGN." },
          en: { q: "CDG is the main airport of which city?",
                a: ["Paris", "Copenhagen", "Cologne", "Casablanca"],
                why: "CDG is Paris Charles de Gaulle. Copenhagen is CPH and Cologne is CGN." }
        },
        {
          ru: { q: "Какой код у аэропорта Дубая?",
                a: ["DXB", "DUB", "DOH", "DBX"],
                why: "DXB: Дубай. DUB: Дублин, DOH: Доха. Их легко перепутать!" },
          en: { q: "Which code belongs to Dubai's airport?",
                a: ["DXB", "DUB", "DOH", "DBX"],
                why: "DXB is Dubai. DUB is Dublin and DOH is Doha: easy to mix up!" }
        },
        {
          ru: { q: "У аэропорта Бишкека «Манас» код FRU. Откуда он взялся?",
                a: ["От Фрунзе, прежнего названия города", "От английского слова fruit", "От французского слова fret", "Это случайные буквы"],
                why: "С 1926 по 1991 год Бишкек назывался Фрунзе, и аэропорт сохранил старый код." },
          en: { q: "Bishkek's Manas airport has the code FRU. Where does it come from?",
                a: ["From Frunze, the city's former name", "From the English word 'fruit'", "From the French word 'fret'", "It's just random letters"],
                why: "From 1926 to 1991 Bishkek was called Frunze, and the airport kept its old code." }
        },
        {
          ru: { q: "Сколько букв в коде аэропорта IATA, например LHR или FRU?",
                a: ["Три", "Две", "Четыре", "Пять"],
                why: "В кодах IATA три буквы. Есть ещё коды ICAO из четырёх: например, EGLL у Хитроу." },
          en: { q: "How many letters are in an IATA airport code like LHR or FRU?",
                a: ["Three", "Two", "Four", "Five"],
                why: "IATA codes have three letters. There are also four-letter ICAO codes, like EGLL for Heathrow." }
        },
        {
          ru: { q: "Какой код у аэропорта Алматы?",
                a: ["ALA", "ALM", "AMT", "ATY"],
                why: "ALA: Алматы. А ташкентский аэропорт обозначается TAS." },
          en: { q: "Which code belongs to Almaty airport?",
                a: ["ALA", "ALM", "AMT", "ATY"],
                why: "ALA is Almaty. Tashkent's airport is TAS." }
        }
      ],
      /* Nazim's note, shown after landing in PARIS */
      note: {
        ru: { text: "Первый рейс позади, а ты уже держишься так, будто летаешь всю жизнь. Париж сейчас весь в огнях: скоро Новый год.",
              question: "какие у тебя планы на Новый год? И что загадаешь под бой курантов?" },
        en: { text: "Your first flight is done, and you already carry yourself like you've been flying all your life. Paris is glowing with lights right now: New Year is almost here.",
              question: "what are your plans for New Year? And what will you wish for as the clock strikes midnight?" }
      }
    },

    /* ================================================================
       FLIGHT 2: PARIS → ISTANBUL. Topic: phonetic alphabet
       ================================================================ */
    {
      number: "102",
      topic: { ru: "Фонетический алфавит", en: "Phonetic alphabet" },
      questions: [
        {
          ru: { q: "Какое слово обозначает букву A в авиационном фонетическом алфавите?",
                a: ["Alfa", "Apple", "Adam", "Arrow"],
                why: "Alfa. Её пишут через f, чтобы люди с любым родным языком произносили её правильно." },
          en: { q: "Which word stands for the letter A in the aviation phonetic alphabet?",
                a: ["Alfa", "Apple", "Adam", "Arrow"],
                why: "Alfa. It's spelled with an 'f' so speakers of every language pronounce it correctly." }
        },
        {
          ru: { q: "Какое слово обозначает букву S?",
                a: ["Sierra", "Sugar", "Samba", "Star"],
                why: "Sierra. Твоё имя по буквам: Sierra, Echo, Zulu, India, Mike." },
          en: { q: "Which word stands for the letter S?",
                a: ["Sierra", "Sugar", "Samba", "Star"],
                why: "Sierra. Your name, spelled out: Sierra, Echo, Zulu, India, Mike." }
        },
        {
          ru: { q: "Как продиктовать по радио код FRU?",
                a: ["Foxtrot, Romeo, Uniform", "Fox, Radio, Union", "Frank, Roger, Uncle", "Foxtrot, Roger, Utah"],
                why: "F: Foxtrot, R: Romeo, U: Uniform." },
          en: { q: "How would you spell the code FRU over the radio?",
                a: ["Foxtrot, Romeo, Uniform", "Fox, Radio, Union", "Frank, Roger, Uncle", "Foxtrot, Roger, Utah"],
                why: "F is Foxtrot, R is Romeo, U is Uniform." }
        },
        {
          ru: { q: "Какой букве соответствует слово Zulu?",
                a: ["Z", "X", "S", "Y"],
                why: "Z. А «время Zulu» в авиации означает UTC, единое мировое время." },
          en: { q: "Which letter is Zulu?",
                a: ["Z", "X", "S", "Y"],
                why: "Z. In aviation, 'Zulu time' means UTC, the single worldwide reference time." }
        },
        {
          ru: { q: "Расшифруй: November, Alfa, Zulu, India, Mike.",
                a: ["NAZIM", "NAZAR", "MAXIM", "NAILA"],
                why: "N, A, Z, I, M: получается NAZIM. Запомни это имя." },
          en: { q: "Decode this: November, Alfa, Zulu, India, Mike.",
                a: ["NAZIM", "NAZAR", "MAXIM", "NAILA"],
                why: "N, A, Z, I, M spells NAZIM. Remember that name." }
        },
        {
          ru: { q: "Как в радиообмене произносят цифру 9?",
                a: ["Niner", "Nine", "Nein", "Novem"],
                why: "Niner, чтобы не спутать с немецким nein, которое значит «нет»." },
          en: { q: "How is the number 9 said over the radio?",
                a: ["Niner", "Nine", "Nein", "Novem"],
                why: "'Niner', so it isn't confused with the German 'nein', which means 'no'." }
        }
      ],
      /* Nazim's note, shown after landing in ISTANBUL */
      note: {
        ru: { text: "Стамбул стоит сразу на двух континентах. Мы с тобой пока тоже далеко друг от друга, но я над этим работаю.",
              question: "чего ты хочешь добиться в новом году? Кроме крыльев, конечно." },
        en: { text: "Istanbul sits on two continents at once. You and I are far apart for now too, but I'm working on that.",
              question: "what do you want to achieve in the new year? Besides your wings, of course." }
      }
    },

    /* ================================================================
       FLIGHT 3: ISTANBUL → DUBAI. Topic: time zones and the 24-hour clock
       ================================================================ */
    {
      number: "103",
      topic: { ru: "Часовые пояса и 24-часовой формат", en: "Time zones and the 24-hour clock" },
      questions: [
        {
          ru: { q: "Сколько будет 21:45 в 12-часовом формате?",
                a: ["9:45 PM", "11:45 PM", "9:45 AM", "8:45 PM"],
                why: "Отнимаем 12 часов: 21:45 это 9:45 вечера, то есть PM." },
          en: { q: "What is 21:45 in 12-hour format?",
                a: ["9:45 PM", "11:45 PM", "9:45 AM", "8:45 PM"],
                why: "Subtract 12 hours: 21:45 is 9:45 in the evening, so PM." }
        },
        {
          ru: { q: "Как записать полночь в 24-часовом формате?",
                a: ["00:00", "12:00", "24:60", "01:00"],
                why: "Сутки начинаются в 00:00. А 12:00 это полдень." },
          en: { q: "How is midnight written in the 24-hour clock?",
                a: ["00:00", "12:00", "24:60", "01:00"],
                why: "The day starts at 00:00. 12:00 is noon." }
        },
        {
          ru: { q: "Что означает UTC?",
                a: ["Всемирное координированное время", "Единые часы для туристов", "Универсальный календарь путешествий", "Лондонское время летом"],
                why: "UTC: всемирное координированное время. В авиации его используют по всему миру, чтобы никто не путался в часовых поясах." },
          en: { q: "What does UTC stand for?",
                a: ["Coordinated Universal Time", "Unified Tourist Clock", "Universal Travel Calendar", "London time in summer"],
                why: "Coordinated Universal Time. Aviation uses it worldwide so nobody gets confused by time zones." }
        },
        {
          ru: { q: "Зимой в Лондоне 12:00 (UTC+0). Сколько времени в Бишкеке (UTC+6)?",
                a: ["18:00", "15:00", "06:00", "17:00"],
                why: "Зимой Бишкек на 6 часов впереди Лондона: 12:00 + 6 = 18:00." },
          en: { q: "It's 12:00 in London in winter (UTC+0). What time is it in Bishkek (UTC+6)?",
                a: ["18:00", "15:00", "06:00", "17:00"],
                why: "In winter Bishkek is 6 hours ahead of London: 12:00 + 6 = 18:00." }
        },
        {
          ru: { q: "Рейс вылетает из Стамбула (UTC+3) в 10:00 по местному времени и летит 4 часа. Во сколько он сядет в Дубае (UTC+4) по местному?",
                a: ["15:00", "14:00", "13:00", "16:00"],
                why: "10:00 + 4 часа полёта = 14:00 по Стамбулу. В Дубае на час больше: 15:00." },
          en: { q: "A flight leaves Istanbul (UTC+3) at 10:00 local time and flies for 4 hours. What's the local time when it lands in Dubai (UTC+4)?",
                a: ["15:00", "14:00", "13:00", "16:00"],
                why: "10:00 + 4 hours = 14:00 Istanbul time. Dubai is one hour ahead: 15:00." }
        },
        {
          ru: { q: "Рейс вылетает в 22:50 и летит 2 часа 25 минут. Во сколько посадка, если часовой пояс тот же?",
                a: ["01:15", "00:15", "01:25", "23:15"],
                why: "22:50 + 2:25 = 25:15. После полуночи счёт начинается заново: 01:15 следующего дня." },
          en: { q: "A flight departs at 22:50 and flies for 2 h 25 min. What time does it land, in the same time zone?",
                a: ["01:15", "00:15", "01:25", "23:15"],
                why: "22:50 + 2:25 = 25:15. After midnight the count restarts: 01:15 the next day." }
        }
      ],
      /* Nazim's note, shown after landing in DUBAI */
      note: {
        ru: { text: "Дубай. Когда-нибудь ты будешь прилетать сюда в форме, и я уже тобой горжусь.",
              question: "когда переберёшься в Дубай, дай знать: прилечу первым же рейсом и приглашу тебя на ужин. Согласна?" },
        en: { text: "Dubai. One day you'll be flying in here in uniform, and I'm already proud of you.",
              question: "when you move to Dubai, let me know: I'll be on the first flight out and take you to dinner. Deal?" }
      }
    },

    /* ================================================================
       FLIGHT 4: DUBAI → TASHKENT. Topic: general cabin safety basics
       (General knowledge only, not any airline's official procedure.)
       ================================================================ */
    {
      number: "104",
      topic: { ru: "Основы безопасности в салоне", en: "Cabin safety basics" },
      questions: [
        {
          ru: { q: "Куда пассажиру убрать ручную кладь на время взлёта и посадки?",
                a: ["На багажную полку или полностью под впереди стоящее кресло", "Держать на коленях", "Поставить в проходе", "Положить у аварийного выхода"],
                why: "Проходы и выходы должны оставаться свободными, чтобы при необходимости все быстро покинули самолёт." },
          en: { q: "Where should a passenger's hand luggage go for take-off and landing?",
                a: ["In the overhead bin or fully under the seat in front", "On their lap", "In the aisle", "Next to the emergency exit"],
                why: "Aisles and exits must stay clear so everyone can leave quickly if needed." }
        },
        {
          ru: { q: "Если выпали кислородные маски, кому надеть маску первым?",
                a: ["Себе, а потом помочь другим", "Сначала ребёнку", "Сначала соседу", "Дождаться бортпроводника"],
                why: "Без кислорода можно быстро потерять сознание. Чтобы помочь другим, сначала позаботься о себе." },
          en: { q: "If the oxygen masks drop, whose mask do you put on first?",
                a: ["Your own, then help others", "The child's first", "Your neighbour's first", "Wait for the cabin crew"],
                why: "Without oxygen you can lose consciousness quickly. To help others, first take care of yourself." }
        },
        {
          ru: { q: "Когда надувают спасательный жилет?",
                a: ["Только после выхода из самолёта", "Сразу, как только надел", "Перед взлётом", "Когда начинается турбулентность"],
                why: "Надутый жилет мешает пробираться к выходу, поэтому его надувают уже снаружи." },
          en: { q: "When should you inflate a life vest?",
                a: ["Only after leaving the aircraft", "As soon as it's on", "Before take-off", "When turbulence starts"],
                why: "An inflated vest makes it hard to move to the exit, so it's inflated only once you're outside." }
        },
        {
          ru: { q: "Что делать с вещами при экстренной эвакуации?",
                a: ["Оставить всё на борту", "Взять все сумки", "Взять самую тяжёлую", "Сначала сбросить сумки на надувной трап"],
                why: "Сумки задерживают людей и могут повредить надувной трап, поэтому их оставляют." },
          en: { q: "What should passengers do with their bags in an emergency evacuation?",
                a: ["Leave everything behind", "Take all their bags", "Take the heaviest one", "Throw the bags down the slide first"],
                why: "Bags slow everyone down and can damage the inflatable slide, so they're left behind." }
        },
        {
          ru: { q: "Зачем на полу вдоль прохода светящиеся полосы?",
                a: ["Показывают путь к выходам в темноте или в дыму", "Для красоты", "Чтобы ночью найти туалет", "Чтобы экипажу было удобнее разносить еду"],
                why: "Это подсветка пути эвакуации: по ней видно дорогу к выходам, даже если в салоне темно или дымно." },
          en: { q: "What are the glowing strips along the aisle floor for?",
                a: ["They show the way to the exits in darkness or smoke", "Decoration", "Finding the toilet at night", "Helping the crew serve meals"],
                why: "It's escape path lighting: it shows the way to the exits even when the cabin is dark or smoky." }
        },
        {
          ru: { q: "Почему на взлёте и посадке часто просят открыть шторки иллюминаторов?",
                a: ["Чтобы видеть, что снаружи, а глаза привыкли к свету", "Чтобы в салоне стало прохладнее", "Чтобы пилотам было лучше видно", "Просто по традиции"],
                why: "Так легче заметить опасность снаружи, а если придётся выходить, глазам не нужно будет привыкать к свету." },
          en: { q: "Why are window blinds often opened for take-off and landing?",
                a: ["So everyone can see outside and eyes adjust to the light", "To cool the cabin", "So the pilots can see better", "Just tradition"],
                why: "It helps spot any hazard outside, and eyes are already used to the light if people need to get out." }
        }
      ],
      /* Nazim's note, shown after landing in TASHKENT */
      note: {
        ru: { text: "Ты всё ближе к дому, а я ловлю себя на том, что думаю о тебе чаще, чем планировал.",
              question: "какая мелочь мгновенно поднимает тебе настроение? Мне нужно это знать." },
        en: { text: "You're getting closer to home, and I keep catching myself thinking about you more often than I planned.",
              question: "what little thing instantly lifts your mood? I need to know." }
      }
    },

    /* ================================================================
       FLIGHT 5: TASHKENT → ALMATY. Topic: service and etiquette
       ================================================================ */
    {
      number: "105",
      topic: { ru: "Сервис и этикет", en: "Service and etiquette" },
      questions: [
        {
          ru: { q: "Пассажир заметно волнуется перед взлётом. Что лучше всего сделать?",
                a: ["Подойти, спокойно поговорить и объяснить, что происходит", "Сделать вид, что не заметила", "Крикнуть «Не волнуйтесь!» с другого конца салона", "Попросить соседа его успокоить"],
                why: "Спокойный голос и немного внимания помогают больше всего." },
          en: { q: "A passenger looks nervous before take-off. What's the best thing to do?",
                a: ["Go over, talk calmly and explain what's happening", "Pretend you didn't notice", "Call out 'Don't worry!' from across the cabin", "Ask their neighbour to calm them down"],
                why: "A calm voice and a little attention help the most." }
        },
        {
          ru: { q: "Какая фраза звучит вежливее всего, когда предлагаешь чай?",
                a: ["Не желаете чаю?", "Чай будете?", "Чай надо?", "Берите чай."],
                why: "Вежливый вопрос, улыбка и взгляд в глаза делают обычный сервис премиальным." },
          en: { q: "Which phrase sounds most polite when offering tea?",
                a: ["Would you like some tea?", "Tea?", "Want tea or not?", "Here, take the tea."],
                why: "A polite question, a smile and eye contact turn ordinary service into premium service." }
        },
        {
          ru: { q: "Пассажир нажал кнопку вызова. Что делать?",
                a: ["Подойти как можно скорее и спросить, чем помочь", "Подождать до конца обслуживания", "Ответить по громкой связи", "Не реагировать, если занята"],
                why: "Кнопку вызова не нажимают просто так: быстрый ответ показывает, что о пассажире заботятся." },
          en: { q: "A passenger presses the call button. What do you do?",
                a: ["Go over as soon as you can and ask how you can help", "Wait until the service is finished", "Answer over the PA", "Ignore it if you're busy"],
                why: "People don't press the call button for nothing: a quick response shows you care." }
        },
        {
          ru: { q: "Что такое галлей на борту самолёта?",
                a: ["Бортовая кухня", "Салон бизнес-класса", "Кабина пилотов", "Багажный отсек"],
                why: "Галлей: место, где экипаж готовит еду и напитки." },
          en: { q: "What is the galley on an aircraft?",
                a: ["The onboard kitchen", "The business class cabin", "The cockpit", "The cargo hold"],
                why: "The galley is where the crew prepares food and drinks." }
        },
        {
          ru: { q: "Пассажир грубит. Как лучше поступить?",
                a: ["Сохранять спокойствие, выслушать и искать решение", "Ответить тем же", "Не обращать внимания", "Пригрозить высадкой"],
                why: "Спокойствие и вежливость обычно гасят конфликт быстрее всего." },
          en: { q: "A passenger is being rude. What's the best approach?",
                a: ["Stay calm, listen and look for a solution", "Be rude back", "Ignore them", "Threaten to offload them"],
                why: "Staying calm and polite usually settles a conflict fastest." }
        },
        {
          ru: { q: "Какой рукой во многих странах Центральной Азии и Ближнего Востока принято подавать вещи?",
                a: ["Правой или двумя руками", "Левой", "Без разницы", "Только в перчатках"],
                why: "Во многих культурах подать что-то правой рукой или двумя руками означает уважение." },
          en: { q: "In many countries of Central Asia and the Middle East, which hand is it polite to pass things with?",
                a: ["The right hand, or both hands", "The left hand", "It doesn't matter", "Only with gloves on"],
                why: "In many cultures, passing something with the right hand or both hands shows respect." }
        }
      ],
      /* Nazim's note, shown after landing in ALMATY */
      note: {
        ru: { text: "Остался один рейс. Чем ближе Бишкек, тем сильнее я жду февраля.",
              question: "как ты себя ведёшь, когда тебе кто-то нравится? Я бы догадался?" },
        en: { text: "One flight to go. The closer we get to Bishkek, the more I'm looking forward to February.",
              question: "how do you act when you like someone? Would I be able to tell?" }
      }
    },

    /* ================================================================
       FLIGHT 6: ALMATY → BISHKEK. Topic: destinations
       (greetings, currencies, landmarks)
       ================================================================ */
    {
      number: "106",
      topic: { ru: "Направления: приветствия, валюты, места", en: "Destinations: greetings, currencies, landmarks" },
      questions: [
        {
          ru: { q: "Какая валюта в Кыргызстане?",
                a: ["Сом", "Тенге", "Сум", "Манат"],
                why: "Кыргызский сом. Тенге в Казахстане, сум в Узбекистане." },
          en: { q: "What is the currency of Kyrgyzstan?",
                a: ["Som", "Tenge", "Sum", "Manat"],
                why: "The Kyrgyz som. Kazakhstan uses the tenge and Uzbekistan the sum." }
        },
        {
          ru: { q: "Как поздороваться по-турецки в Стамбуле?",
                a: ["Merhaba", "Bonjour", "Hola", "Ciao"],
                why: "Merhaba по-турецки значит «здравствуйте»." },
          en: { q: "How do you say hello in Turkish in Istanbul?",
                a: ["Merhaba", "Bonjour", "Hola", "Ciao"],
                why: "Merhaba means hello in Turkish." }
        },
        {
          ru: { q: "Какой валютой платят в Дубае?",
                a: ["Дирхам", "Риал", "Динар", "Лира"],
                why: "Дирхам ОАЭ (AED). А в Стамбуле платят турецкими лирами." },
          en: { q: "What currency do you pay with in Dubai?",
                a: ["Dirham", "Riyal", "Dinar", "Lira"],
                why: "The UAE dirham (AED). In Istanbul you'd pay in Turkish lira." }
        },
        {
          ru: { q: "Название какого города на нашем маршруте связано со словом «яблоко»?",
                a: ["Алматы", "Ташкент", "Бишкек", "Стамбул"],
                why: "«Алма» по-казахски значит «яблоко», а предгорья вокруг Алматы считают родиной диких яблонь." },
          en: { q: "Which city on our route has a name linked to the word 'apple'?",
                a: ["Almaty", "Tashkent", "Bishkek", "Istanbul"],
                why: "'Alma' means 'apple' in Kazakh, and the hills around Almaty are thought to be the home of the wild apple." }
        },
        {
          ru: { q: "В какой стране находится озеро Иссык-Куль?",
                a: ["Кыргызстан", "Казахстан", "Узбекистан", "Турция"],
                why: "Иссык-Куль: одно из крупнейших горных озёр мира. Название переводится как «тёплое озеро», и зимой оно не замерзает." },
          en: { q: "Which country is Lake Issyk-Kul in?",
                a: ["Kyrgyzstan", "Kazakhstan", "Uzbekistan", "Turkey"],
                why: "Issyk-Kul is one of the largest mountain lakes in the world. Its name means 'warm lake', and it doesn't freeze in winter." }
        },
        {
          ru: { q: "Как вежливо сказать «здравствуйте» по-кыргызски?",
                a: ["Саламатсызбы", "Рахмат", "Мерхаба", "Сау болыңыз"],
                why: "Саламатсызбы: вежливое «здравствуйте». А «рахмат» значит «спасибо»." },
          en: { q: "How do you politely say hello in Kyrgyz?",
                a: ["Salamatsyzby", "Rakhmat", "Merhaba", "Sau bolyñyz"],
                why: "Salamatsyzby is a polite hello. 'Rakhmat' means 'thank you'." }
        }
      ],
      /* Nazim's note, shown on the passenger-list reveal in BISHKEK */
      note: {
        ru: { text: "Добро пожаловать домой, Сезим. Пассажир с места 1А — это я. В феврале я прилечу в Бишкек по-настоящему и очень хочу тебя увидеть.",
              question: "я хочу сводить тебя на настоящее свидание. Куда ты хочешь пойти и чем тебе хочется заняться вместе?" },
        en: { text: "Welcome home, Sezim. The passenger in seat 1A is me. In February I'm flying to Bishkek for real, and I really want to see you.",
              question: "I want to take you on a real date. Where would you like to go, and what would you like us to do together?" }
      }
    }
  ],

  /* -------------------------------------------------------------------
     INTERFACE TEXT: buttons and labels. You rarely need to touch this.
     Words in {curly brackets} are filled in by the game.
     ------------------------------------------------------------------- */
  ui: {
    ru: {
      airline: "Sezim Air",
      tagline: "Летаем с чувством",
      langSwitch: "EN",
      langSwitchLabel: "Switch to English",
      settings: "Настройки",
      back: "Назад",
      close: "Закрыть",

      welcome: "Добро пожаловать в экипаж",
      crewId: "Удостоверение экипажа",
      crewShort: "Экипаж",
      roleTrainee: "Бортпроводник · стажёр",
      roleCrew: "Бортпроводник",
      base: "База",
      baseValue: "Бишкек · FRU",
      issued: "Выдано",
      crewNo: "Табельный №",
      flightsDone: "Рейсы",
      startShift: "Начать смену",
      continueShift: "Продолжить смену",
      routeAgain: "Маршрут",
      passport: "Паспорт",
      boardingPass: "Посадочный талон",
      wings: "Крылья",
      countdownTitle: "До февраля в Бишкеке",
      cdDays: "дн", cdHours: "ч", cdMin: "мин", cdSec: "сек",
      countdownDone: "Февраль наступил. Скоро увидимся!",
      openManifest: "Открыть список пассажиров",
      storageWarning: "Этот браузер не сохраняет прогресс (возможно, включён приватный режим). Играть можно, но после закрытия всё начнётся заново.",

      routeTitle: "Маршрут смены",
      routeSub: "Лондон → Бишкек · 6 рейсов",
      briefingTitle: "Брифинг перед сменой",
      briefingText: "Сегодня у тебя шесть рейсов из Лондона в Бишкек. На каждом рейсе шесть вопросов, и для посадки нужно правильно ответить хотя бы на {pass}. За каждую посадку ты получишь печать в паспорт и записку от пассажира с места 1А. В каждой записке есть вопрос для тебя: ответь на него, чтобы лететь дальше.",
      briefingOk: "Понятно, к вылету!",
      flight: "Рейс",
      best: "Лучший результат",
      depart: "Вылет",
      flyAgain: "Пройти снова",
      lockedAfter: "Откроется после рейса {n}",
      seatTaken: "Место 1А: занято",
      seatKnown: "Место 1А: Назим",

      questionOf: "Вопрос {n} из {total}",
      correct: "Верно!",
      wrong: "Не совсем.",
      rightAnswer: "Правильный ответ: {a}",
      next: "Следующий вопрос",
      finish: "Завершить рейс",
      leaveFlight: "Покинуть рейс",
      goAroundTitle: "Уходим на второй круг",
      goAroundText: "Для посадки нужно не меньше {pass} из {total}, а у тебя {score} из {total}. Ничего страшного: даже опытные пилоты иногда уходят на второй круг.",
      tryAgain: "Попробовать снова",
      backToRoute: "К маршруту",

      landed: "Посадка выполнена",
      welcomeTo: "Добро пожаловать в {city}",
      welcomeHome: "Добро пожаловать домой",
      finalTeaser: "Кажется, пассажир с места 1А хочет тебе кое-что сказать.",
      scoreOf: "{score} из {total}",
      newStamp: "Новая печать в паспорте",
      newRecord: "Новый личный рекорд!",
      bestSoFar: "Лучший результат: {score} из {total}",
      noteFrom: "Записка от пассажира с места 1А",
      tapToOpen: "Нажми, чтобы открыть",
      noteAlert: "Тебе записка от пассажира с места 1А",
      noteRequired: "Открой её и ответь на вопрос в ней, чтобы завершить рейс и открыть следующий.",
      noteWaiting: "Записка ждёт: открой её, чтобы завершить рейс",
      answerWaiting: "Ответь на вопрос из записки, чтобы завершить рейс",
      answerBtn: "Ответить",
      openManifestShort: "Список пассажиров",
      openNoteBtn: "Открыть записку",
      questionForYou: "Вопрос для тебя",
      yourAnswer: "Твой ответ",
      answerPlaceholder: "Напиши свой ответ…",
      sendAnswerLabel: "Отправить ответ Назиму:",
      answerHint: "Откроется Telegram: выбери чат с Назимом и нажми «Отправить».",
      answerHintDirect: "Откроется чат с Назимом в Telegram: просто нажми «Отправить».",
      sendTelegram: "Отправить в Telegram",
      answerEmpty: "Сначала напиши ответ 🙂",
      answerSendFirst: "Теперь нажми «Отправить в Telegram» 🙂",
      answerRequired: "Чтобы лететь дальше, напиши ответ и отправь его Назиму.",
      answerRequiredPass: "Чтобы получить посадочный талон, напиши ответ и отправь его Назиму.",
      answerSent: "Готово, можно лететь дальше ✈️ Если сообщение не ушло, нажми ещё раз. Твой ответ сохранён здесь.",
      questionLabel: "Вопрос:",
      signHidden: "пассажир 1А",
      signRevealed: "Назим, 1А",
      nextFlight: "Следующий рейс",
      openPassport: "Открыть паспорт",
      arrival: "ПРИБЫТИЕ",

      manifestTitle: "Список пассажиров",
      manifestSub: "Место 1А · все рейсы твоей смены",
      colFlight: "Рейс", colRoute: "Маршрут", colSeat: "Место", colName: "Пассажир",
      manifestReveal: "На каждом рейсе в кресле 1А летел один и тот же пассажир.",
      getPass: "Получить посадочный талон",

      bpTitle: "Посадочный талон",
      passenger: "Пассажир",
      from: "Откуда", to: "Куда",
      date: "Дата", seat: "Место", seatValue: "1А",
      gate: "Выход", gateValue: "♥",
      cabin: "Класс", cabinValue: "Первый",
      boarding: "Посадка", boardingValue: "Скоро",
      invitationLabel: "Приглашение",
      willYouBoard: "Ты поднимешься на борт?",
      replyTelegram: "Ответить в Telegram",
      replyHint: "Откроется Telegram, а чат ты выберешь сама.",
      replyHintDirect: "Откроется чат с Назимом в Telegram.",
      getWings: "Получить крылья",

      certTitle: "Сертификат бортпроводника",
      certIntro: "Настоящим подтверждается, что",
      certBody: "успешно выполнила шесть рейсов по маршруту Лондон → Бишкек и заслужила свои крылья.",
      certFlights: "рейсов", certStamps: "печатей", certStars: "звёзд",
      certSigner: "Пассажир 1А",
      certDate: "Дата",
      screenshotHint: "Сделай скриншот на память",
      home: "На главную",

      passportTitle: "Паспорт экипажа",
      stampsCount: "Печатей: {n} из {total}",
      stillAhead: "Ещё впереди",
      tapStamp: "Нажми на печать, чтобы перечитать записку.",

      sound: "Звук",
      on: "Вкл", off: "Выкл",
      language: "Язык",
      reset: "Сбросить прогресс",
      resetConfirm: "Сбросить весь прогресс? Печати, результаты и записки снова закроются.",
      resetYes: "Да, сбросить",
      cancel: "Отмена",
      resetDone: "Прогресс сброшен",
      about: "Sezim Air: вымышленная авиакомпания. Вопросы основаны на общих знаниях об авиации и не являются официальными процедурами какой-либо авиакомпании.",

      months: ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"]
    },

    en: {
      airline: "Sezim Air",
      tagline: "Flying with feeling",
      langSwitch: "RU",
      langSwitchLabel: "Переключить на русский",
      settings: "Settings",
      back: "Back",
      close: "Close",

      welcome: "Welcome to the crew",
      crewId: "Crew ID",
      crewShort: "Crew",
      roleTrainee: "Cabin crew · trainee",
      roleCrew: "Cabin crew",
      base: "Base",
      baseValue: "Bishkek · FRU",
      issued: "Issued",
      crewNo: "Crew no.",
      flightsDone: "Flights",
      startShift: "Start shift",
      continueShift: "Continue shift",
      routeAgain: "Route",
      passport: "Passport",
      boardingPass: "Boarding pass",
      wings: "Wings",
      countdownTitle: "Until February in Bishkek",
      cdDays: "days", cdHours: "hrs", cdMin: "min", cdSec: "sec",
      countdownDone: "February is here. See you very soon!",
      openManifest: "Open the passenger manifest",
      storageWarning: "This browser isn't saving progress (private mode may be on). You can still play, but it will start over when closed.",

      routeTitle: "Your shift",
      routeSub: "London → Bishkek · 6 flights",
      briefingTitle: "Pre-shift briefing",
      briefingText: "Today you're working six flights from London to Bishkek. Each flight has six questions, and you need at least {pass} right to land. Every landing earns a passport stamp and a note from the passenger in seat 1A. Each note has a question for you: answer it to fly on.",
      briefingOk: "Got it, let's fly!",
      flight: "Flight",
      best: "Best",
      depart: "Depart",
      flyAgain: "Fly again",
      lockedAfter: "Opens after flight {n}",
      seatTaken: "Seat 1A: occupied",
      seatKnown: "Seat 1A: Nazim",

      questionOf: "Question {n} of {total}",
      correct: "Correct!",
      wrong: "Not quite.",
      rightAnswer: "The answer: {a}",
      next: "Next question",
      finish: "Finish flight",
      leaveFlight: "Leave flight",
      goAroundTitle: "Going around",
      goAroundText: "You need at least {pass} of {total} to land, and you got {score} of {total}. No problem: even experienced pilots go around sometimes.",
      tryAgain: "Try again",
      backToRoute: "Back to route",

      landed: "Landed",
      welcomeTo: "Welcome to {city}",
      welcomeHome: "Welcome home",
      finalTeaser: "It looks like the passenger in seat 1A has something to tell you.",
      scoreOf: "{score} of {total}",
      newStamp: "New passport stamp",
      newRecord: "New personal best!",
      bestSoFar: "Best so far: {score} of {total}",
      noteFrom: "A note from the passenger in seat 1A",
      tapToOpen: "Tap to open",
      noteAlert: "You have a note from the passenger in seat 1A",
      noteRequired: "Open it and answer its question to finish this flight and unlock the next one.",
      noteWaiting: "A note is waiting: open it to finish the flight",
      answerWaiting: "Answer the question in the note to finish the flight",
      answerBtn: "Answer",
      openManifestShort: "Passenger list",
      openNoteBtn: "Open the note",
      questionForYou: "A question for you",
      yourAnswer: "Your answer",
      answerPlaceholder: "Write your answer…",
      sendAnswerLabel: "Send your answer to Nazim:",
      answerHint: "Telegram opens: choose your chat with Nazim and tap Send.",
      answerHintDirect: "Your chat with Nazim opens in Telegram: just tap Send.",
      sendTelegram: "Send on Telegram",
      answerEmpty: "Write your answer first 🙂",
      answerSendFirst: "Now tap 'Send on Telegram' 🙂",
      answerRequired: "To fly on, write your answer and send it to Nazim.",
      answerRequiredPass: "To get your boarding pass, write your answer and send it to Nazim.",
      answerSent: "Done, you can fly on ✈️ If it didn't send, tap again. Your answer is saved here.",
      questionLabel: "Question:",
      signHidden: "passenger 1A",
      signRevealed: "Nazim, 1A",
      nextFlight: "Next flight",
      openPassport: "Open passport",
      arrival: "ARRIVAL",

      manifestTitle: "Passenger manifest",
      manifestSub: "Seat 1A · every flight of your shift",
      colFlight: "Flight", colRoute: "Route", colSeat: "Seat", colName: "Passenger",
      manifestReveal: "The same passenger sat in seat 1A on every flight.",
      getPass: "Get your boarding pass",

      bpTitle: "Boarding pass",
      passenger: "Passenger",
      from: "From", to: "To",
      date: "Date", seat: "Seat", seatValue: "1A",
      gate: "Gate", gateValue: "♥",
      cabin: "Class", cabinValue: "First",
      boarding: "Boarding", boardingValue: "Soon",
      invitationLabel: "Invitation",
      willYouBoard: "Will you come aboard?",
      replyTelegram: "Reply on Telegram",
      replyHint: "Telegram opens and you choose the chat yourself.",
      replyHintDirect: "Your chat with Nazim opens in Telegram.",
      getWings: "Collect your wings",

      certTitle: "Cabin Crew Certificate",
      certIntro: "This certifies that",
      certBody: "has successfully completed six flights from London to Bishkek and has earned her wings.",
      certFlights: "flights", certStamps: "stamps", certStars: "stars",
      certSigner: "Passenger 1A",
      certDate: "Date",
      screenshotHint: "Take a screenshot to keep it",
      home: "Home",

      passportTitle: "Crew passport",
      stampsCount: "Stamps: {n} of {total}",
      stillAhead: "Still ahead",
      tapStamp: "Tap a stamp to reread its note.",

      sound: "Sound",
      on: "On", off: "Off",
      language: "Language",
      reset: "Reset progress",
      resetConfirm: "Reset all progress? Stamps, scores and notes will be locked again.",
      resetYes: "Yes, reset",
      cancel: "Cancel",
      resetDone: "Progress reset",
      about: "Sezim Air is a fictional airline. The questions are general aviation knowledge, not any airline's official procedures.",

      months: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    }
  }
};
