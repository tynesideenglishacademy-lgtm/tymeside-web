export const EXAM_INTEREST = {
  'cambridge-c2-murcia': 'Cambridge C2 Proficiency',
  'aptis-oposiciones': 'Aptis ESOL',
  'languagecert-murcia': 'LanguageCert',
  'ielts-murcia': 'IELTS Academic',
  'examenes-ingles': 'Orientación sobre certificados de inglés',
} as const;

export const examCourses = {
  'cambridge-c2-murcia': {
    title: 'Preparación Cambridge C2 Proficiency en Murcia',
    intro: 'Prepara el C2 en Puente Tocinos. Practica textos complejos, argumentación oral y tareas cronometradas, con correcciones que te ayudan a ganar precisión.',
    format: 'Consulta el grupo de C2, el profesor, el horario y la próxima fecha de simulacro.',
    practice: 'Compare the arguments that public libraries should prioritise quiet study and that they should host more community events. Synthesise both views and explain what you would prioritise.',
    focus: 'Resume ambas posturas con tus propias palabras y justifica tu posición con matices.',
    official: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/proficiency/preparation/',
  },
  'aptis-oposiciones': {
    title: 'Preparación Aptis ESOL en Murcia',
    intro: 'Si necesitas acreditar inglés para una oposición, la universidad o el trabajo, revisamos qué versión de Aptis ESOL acepta la entidad y qué nivel te pide.',
    format: 'Puedes apuntarte a la lista de interés para un intensivo en grupo reducido en Puente Tocinos. Confirmaremos el inicio, las horas y las plazas antes de abrir la matrícula.',
    practice: 'You have joined a local sports club. Describe an activity you enjoy and explain why you would recommend it to a new member.',
    focus: 'Grábate durante 45 segundos. Describe la actividad, da un motivo y añade un ejemplo.',
    official: 'https://www.britishcouncil.es/examenes/aptis',
  },
  'languagecert-murcia': {
    title: 'Preparación LanguageCert en Murcia',
    intro: 'Consulta la preparación individual para tu examen LanguageCert. Revisamos la titulación exacta que te piden y ajustamos la práctica a su formato y a tu nivel.',
    format: 'Solicita disponibilidad para clases individuales. Si varias personas necesitan la misma titulación, nivel y fechas, valoraremos un grupo.',
    practice: 'Write an email to your local community centre. Explain why you cannot attend the workshop you booked, ask about another date and suggest a way to make the workshop more accessible.',
    focus: 'Cubre las tres instrucciones y revisa que el tono sea adecuado para el destinatario.',
    official: 'https://www.languagecert.org/',
  },
  'ielts-murcia': {
    title: 'Preparación IELTS Academic en Murcia y online',
    intro: 'Organiza tu preparación alrededor de la puntuación que te piden. Revisamos el módulo, la banda global y las bandas mínimas por destreza.',
    format: 'Consulta disponibilidad para clases individuales en Puente Tocinos o en directo online. Si te piden General Training o una versión concreta, indícalo en la consulta.',
    practice: 'Some universities should require all students to complete a work placement before graduating. To what extent do you agree or disagree? Support your answer with reasons and examples.',
    focus: 'Esboza tu postura y dos argumentos antes de escribir. Comprueba que cada párrafo responde a la pregunta.',
    official: 'https://ielts.org/take-a-test',
  },
} as const;
