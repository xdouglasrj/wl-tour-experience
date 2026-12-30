export const bookingTexts = {
  pt: {
    label: "Reserva pelo WhatsApp",
    date: "Data do passeio",
    time: "Horário de saída",
    people: "Quantas pessoas",
    spoken: "Idioma do passeio",
    format: "Formato",
    drone: "Vídeo de drone (pago à parte)",
    spokenOptions: [
      "português",
      "espanhol",
      "inglês",
    ],
    spokenDefault: 0,
    formatOptions: ["compartilhado", "privado"],
    droneOptions: ["não", "sim"],
    submit: "Montar minha reserva no WhatsApp",
    notes: [
      "Reservar é grátis. Você paga só no local, antes de o passeio começar.",
      "Avise com 2 dias de antecedência, se puder. O passeio em inglês é só com agendamento.",
      "Idade mínima: 10 anos. Dos 10 aos 17, com um responsável.",
      "A reserva vale depois que a WL Favela Tour confirmar na conversa.",
    ],
  },
  en: {
    label: "WhatsApp booking",
    date: "Tour date",
    time: "Start time",
    people: "How many people",
    spoken: "Tour language",
    format: "Format",
    drone: "Drone video (paid separately)",
    spokenOptions: [
      "Portuguese",
      "Spanish",
      "English",
    ],
    spokenDefault: 2,
    formatOptions: ["shared", "private"],
    droneOptions: ["no", "yes"],
    submit: "Build my booking on WhatsApp",
    notes: [
      "Booking is free. You pay only on site, before the tour starts.",
      "Let us know 2 days in advance, if you can. Tours in English need to be booked ahead.",
      "Minimum age: 10. Ages 10 to 17 with a guardian.",
      "The booking is valid once WL Favela Tour confirms it in the chat.",
    ],
  },
  es: {
    label: "Reserva por WhatsApp",
    date: "Fecha del tour",
    time: "Horario de salida",
    people: "Cuántas personas",
    spoken: "Idioma del tour",
    format: "Formato",
    drone: "Video con dron (se paga aparte)",
    spokenOptions: [
      "portugués",
      "español",
      "inglés",
    ],
    spokenDefault: 1,
    formatOptions: ["compartido", "privado"],
    droneOptions: ["no", "sí"],
    submit: "Armar mi reserva en WhatsApp",
    notes: [
      "Reservar es gratis. Pagas solo en el lugar, antes de que empiece el tour.",
      "Avisa con 2 días de anticipación, si puedes. El tour en inglés es solo con reserva previa.",
      "Edad mínima: 10 años. De 10 a 17, con un responsable.",
      "La reserva vale cuando WL Favela Tour la confirma en la conversación.",
    ],
  },
};

const messageLabels = {
  pt: {
    intro: "Olá! Quero reservar o passeio na Rocinha.",
    date: "Data",
    time: "Horário",
    people: "Pessoas",
    spoken: "Idioma",
    format: "Formato",
    drone: "Vídeo de drone",
  },
  en: {
    intro: "Hi! I would like to book the Rocinha tour.",
    date: "Date",
    time: "Start time",
    people: "People",
    spoken: "Language",
    format: "Format",
    drone: "Drone video",
  },
  es: {
    intro: "¡Hola! Quiero reservar el tour por la Rocinha.",
    date: "Fecha",
    time: "Horario",
    people: "Personas",
    spoken: "Idioma",
    format: "Formato",
    drone: "Video con dron",
  },
};

export function bookingMessage(booking, language) {
  const labels = messageLabels[language];
  const lines = [
    labels.intro,
    `${labels.date}: ${booking.date}`,
    `${labels.time}: ${booking.time}`,
    `${labels.people}: ${booking.people}`,
    `${labels.spoken}: ${booking.spoken}`,
    `${labels.format}: ${booking.format}`,
    `${labels.drone}: ${booking.drone}`,
  ];
  return lines.join("\n");
}
