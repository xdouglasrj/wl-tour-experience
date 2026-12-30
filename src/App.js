import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Menu,
  Play,
  X,
} from "lucide-react";
import "./App.css";
import { alignOnArrival, Article, BlogList, blogTexts, formatPostDate } from "./Blog";
import BookingForm from "./BookingForm";
import posts from "./blog/posts.json";
import { detectLanguage, languageUrl, saveLanguage } from "./language";
import { pages } from "./seo";

const mediaFiles = {
  christ: "/img/2.jpeg",
  local: "/img/1.jpeg",
  records: "/img/8.jpeg",
  pilots: "/img/video%206.mp4",
  aerial: "/img/video%202.mp4",
  meetingBikes: "/img/motos-ponto.jpg",
  routeAerial: "/img/video%209.mp4",
  droneRocinha: "/img/drone-rocinha.mp4",
  trailVideo10: "/img/video%2010.mp4",
  trailVideo12: "/img/video%2012.mp4",
  trailVideo11: "/img/video%2011.mp4",
  trailPhoto12: "/img/12.jpeg",
  trailPhoto13: "/img/13.jpeg",
  trailPhoto14: "/img/14.jpeg",

  panoramic: "/img/11.jpeg",
  lookoutGroup: "/img/mirante-grupo.mp4",
  lookoutPhoto: "/img/mirante-foto.jpg",
  capoeiraVideo19: "/img/video%2019.mp4",
  capoeiraVideo21: "/img/video%2021.mp4",
  rooftopVisitors: "/img/laje-visitantes.jpg",
  lajeView: "/img/9.jpeg",
  rooftopCouple: "/img/laje-casal.mp4",
  graffiti6: "/img/6.jpeg",
  graffiti16: "/img/16.jpeg",
  futebolVideo14: "/img/video%2014.mp4",
  futebolVideo15: "/img/video%2015.mp4",
  curvaVideo17: "/img/video%2017.mp4",
  ruaVideo16: "/img/video%2016.mp4",
  ruaPhoto17: "/img/17.jpeg",
  ruaPhoto18: "/img/18.jpeg",
  ruaPhoto19: "/img/19.jpeg",
};

const C = {
  whatsapp: "https://wa.me/5521995550707",
  instagram: "https://www.instagram.com/wlfavelatour/",
  facebook: "https://www.facebook.com/people/WL-Favela-Tour/61595082398196/",
};
const revealDelays = ["60ms", "80ms", "90ms", "120ms", "180ms", "270ms"];
const images = {
  christ: mediaFiles.christ,
};

const benefitMedia = [
  { type: "video", src: mediaFiles.pilots },
  { type: "image", src: mediaFiles.local },
  { type: "image", src: mediaFiles.records },
  { type: "video", src: mediaFiles.aerial },
];

const routeMedia = {
  0: { type: "image", src: mediaFiles.meetingBikes },
  1: {
    type: "gallery",
    items: [
      { type: "image", src: mediaFiles.panoramic },
      { type: "video", src: mediaFiles.lookoutGroup },
      { type: "image", src: mediaFiles.lookoutPhoto },
    ],
  },
  2: {
    type: "gallery",
    items: [
      { type: "video", src: mediaFiles.capoeiraVideo19 },
      { type: "video", src: mediaFiles.capoeiraVideo21 },
    ],
  },
  3: {
    type: "gallery",
    items: [
      { type: "image", src: mediaFiles.rooftopVisitors },
      { type: "image", src: mediaFiles.lajeView },
      { type: "video", src: mediaFiles.rooftopCouple },
    ],
  },
  4: {
    type: "gallery",
    items: [
      { type: "video", src: mediaFiles.droneRocinha },
      { type: "video", src: mediaFiles.routeAerial },
    ],
  },
  5: {
    type: "gallery",
    items: [
      { type: "image", src: mediaFiles.graffiti6 },
      { type: "image", src: mediaFiles.graffiti16 },
    ],
  },
  6: {
    type: "gallery",
    items: [
      { type: "video", src: mediaFiles.futebolVideo14 },
      { type: "video", src: mediaFiles.futebolVideo15 },
    ],
  },
  7: { type: "video", src: mediaFiles.curvaVideo17 },
  8: {
    type: "gallery",
    items: [
      { type: "video", src: mediaFiles.ruaVideo16 },
      { type: "image", src: mediaFiles.ruaPhoto17 },
      { type: "image", src: mediaFiles.ruaPhoto18 },
      { type: "image", src: mediaFiles.ruaPhoto19 },
    ],
  },
};

const trailGallery = {
  type: "gallery",
  items: [
    { type: "video", src: mediaFiles.trailVideo10 },
    { type: "video", src: mediaFiles.trailVideo12 },
    { type: "video", src: mediaFiles.trailVideo11 },
    { type: "image", src: mediaFiles.trailPhoto12 },
    { type: "image", src: mediaFiles.trailPhoto13 },
    { type: "image", src: mediaFiles.trailPhoto14 },
  ],
};

const voiceTestimonials = [
  {
    video: "/img/depoimento-peru.mp4",
    poster: "/img/depoimento-peru.jpg",
    lang: "es",
    quote: "“Todo muy seguro, muy bonito y recomendado.”",
    translation: {
      pt: "Tudo muito seguro, muito bonito e recomendado.",
      en: "Everything very safe, very beautiful and recommended.",
      es: "",
    },
    author: {
      pt: "Visitante do Peru, sobre a subida de moto",
      en: "Visitor from Peru, about the motorcycle ride",
      es: "Visitante de Perú, sobre la subida en moto",
    },
  },
  {
    video: "/img/depoimento-espanha.mp4",
    poster: "/img/depoimento-espanha.jpg",
    lang: "es",
    quote: "“Muy bueno, increíble. Wallace es una máquina.”",
    translation: {
      pt: "Muito bom, incrível. O Wallace é uma máquina.",
      en: "Very good, incredible. Wallace is a machine.",
      es: "",
    },
    author: {
      pt: "Visitante da Espanha, na laje",
      en: "Visitor from Spain, on the rooftop",
      es: "Visitante de España, en la azotea",
    },
  },
];

const testimonials = [
  {
    src: "/img/depoimento%2001.jpeg",
    instagram: "@miguelfreitasjj",
    profile: "https://www.instagram.com/miguelfreitasjj/",
    lang: "pt-BR",
    quote:
      "“Obrigado vc amigo por tudo ❤️ a experiência com vc foi sem dúvida a melhor de toda a viagem”",
    translation: {
      pt: "",
      en: "Thank you for everything, my friend ❤️ the experience with you was without a doubt the best of the whole trip",
      es: "Gracias por todo, amigo ❤️ la experiencia contigo fue sin duda la mejor de todo el viaje",
    },
    author: {
      pt: "Miguel, no Instagram",
      en: "Miguel, on Instagram",
      es: "Miguel, en Instagram",
    },
  },
  {
    src: "/img/depoimento%2002.jpeg",
    instagram: "@hamzasosa",
    profile: "https://www.instagram.com/hamzasosa/",
    lang: "es",
    quote: "“Obrigado por el tour 💯”",
    translation: {
      pt: "Obrigado pelo passeio 💯",
      en: "Thanks for the tour 💯",
      es: "",
    },
    author: {
      pt: "Hamza, no Instagram",
      en: "Hamza, on Instagram",
      es: "Hamza, en Instagram",
    },
  },
  {
    src: "/img/depoimento%2003.jpeg",
    lang: "pt-BR",
    quote:
      "“Foi top ir na Rocinha. Primeira vez, andando de moto, vc me deu muita segurança. Adoreiiii!!!”",
    translation: {
      pt: "",
      en: "It was great to go to Rocinha. My first time on a motorcycle, and you made me feel very safe. I loved it!!!",
      es: "Fue genial ir a la Rocinha. Primera vez en moto y me diste mucha seguridad. ¡¡¡Me encantó!!!",
    },
    author: {
      pt: "Visitante, por mensagem",
      en: "Visitor, by message",
      es: "Visitante, por mensaje",
    },
  },
  {
    src: "/img/depoimento%2004.jpeg",
    lang: "fr",
    quote:
      "“Merci beaucoup Wallace ! Tu as été professionnel et je ne manquerai de te recommander à des personnes que je connais ! Merci encore d'avoir réalisé mon rêve !”",
    translation: {
      pt: "Muito obrigado, Wallace! Você foi profissional e vou te recomendar às pessoas que conheço! Obrigado de novo por ter realizado o meu sonho!",
      en: "Thank you very much, Wallace! You were professional and I will recommend you to people I know! Thank you again for making my dream come true!",
      es: "¡Muchas gracias, Wallace! ¡Fuiste profesional y te voy a recomendar a la gente que conozco! ¡Gracias otra vez por haber cumplido mi sueño!",
    },
    author: {
      pt: "Fredo, no WhatsApp",
      en: "Fredo, on WhatsApp",
      es: "Fredo, por WhatsApp",
    },
  },
];
const copy = {
  pt: {
    nav: ["Início", "Experiência", "Roteiro", "Outros passeios", "Instagram"],
    lang: "PT",
    heroKicker: "RIO DE JANEIRO · ROCINHA",
    heroTitle: "Mais que um tour.\nUma experiência no coração do Rio.",
    heroBody:
      "Conheça a Rocinha por uma perspectiva diferente. Viva uma experiência guiada com moto, cultura local, histórias, vistas incríveis do Rio e registros para guardar essa viagem para sempre.",
    primary: "Quero viver essa experiência",
    ask: "Tirar uma dúvida antes",
    explore: "Explorar o roteiro",
    manifest: "Conheça o Rio por dentro.\nViva a cidade de perto.",
    intro:
      "A WL Favela Tour cria passeios turísticos para quem quer ir além do óbvio. Somos uma empresa de experiências no Rio de Janeiro, com destaque para a Rocinha, São Conrado e a Zona Sul. Os passeios reúnem aventura, cultura local e paisagens que ficam na memória.",
    benefitTitle: "Uma perspectiva que só quem vive aqui pode compartilhar.",
    storyKicker: "NÃO É SÓ UM PASSEIO",
    storyTitle: "É uma história\npara contar.",
    storyBody:
      "O passeio reúne aventura, histórias da Rocinha, cultura local e diferentes vistas do Rio. Ao longo do caminho, você também faz registros para guardar a lembrança da experiência.",
    routeKicker: "O ROTEIRO",
    routeTitle: "O Rio visto\nde dentro.",
    routeBody:
      "Um passeio guiado para conhecer a Rocinha, ouvir histórias locais e ver o Rio de outros pontos.",
    otherKicker: "OUTRAS EXPERIÊNCIAS",
    otherTitle: "Sua experiência no Rio\npode continuar.",
    why: "Por que fazer o tour com a WL?",
    gallery: "Fotos dos nossos passeios pelo Rio.",
    testimonials: "Relatos de quem fez o passeio.",
    follow: "Siga a WL Favela Tour",
    followBody:
      "Quer ver mais experiências, bastidores e registros dos nossos passeios?",
    final: "Pronto para viver\nessa experiência?",
    finalBody:
      "Escolha a data e mande tudo em uma mensagem só. A resposta vem pelo WhatsApp, todos os dias, das 7h às 21h.",
  },
  en: {
    nav: ["Home", "Experience", "Itinerary", "More tours", "Instagram"],
    lang: "EN",
    heroKicker: "RIO DE JANEIRO · ROCINHA",
    heroTitle: "More than a tour.\nAn experience in the heart of Rio.",
    heroBody:
      "Discover Rocinha from a different perspective. Enjoy a guided motorcycle experience with local culture, stories, incredible views and memories to take home.",
    primary: "I want this experience",
    ask: "Ask a question first",
    explore: "Explore the itinerary",
    manifest: "See Rio from the inside.\nExperience the city up close.",
    intro:
      "WL Favela Tour offers tours for people who want to go beyond the usual sights. We focus on Rocinha, São Conrado and Rio's South Zone. Each tour brings together adventure, local culture and memorable views.",
    benefitTitle: "A perspective only someone who lives here can share.",
    storyKicker: "NOT JUST A TOUR",
    storyTitle: "A story\nto tell.",
    storyBody:
      "The tour brings together adventure, stories from Rocinha, local culture and different views of Rio. Along the way, you can also capture memories of the experience.",
    routeKicker: "THE ITINERARY",
    routeTitle: "Rio from\nthe inside.",
    routeBody:
      "A guided tour to explore Rocinha, hear local stories and see Rio from different viewpoints.",
    otherKicker: "MORE EXPERIENCES",
    otherTitle: "Your Rio experience\ncan continue.",
    why: "Why tour with WL?",
    gallery: "Photos from our tours around Rio.",
    testimonials: "Stories from people who took the tour.",
    follow: "Follow WL Favela Tour",
    followBody:
      "Want to see more experiences, behind-the-scenes moments and photos from our tours?",
    final: "Ready to live\nthis experience?",
    finalBody:
      "Pick a date and send everything in a single message. We reply on WhatsApp every day, from 7:00 to 21:00, Rio time.",
  },
  es: {
    nav: ["Inicio", "Experiencia", "Itinerario", "Más paseos", "Instagram"],
    lang: "ES",
    heroKicker: "RÍO DE JANEIRO · ROCINHA",
    heroTitle: "Más que un tour.\nUna experiencia en el corazón de Río.",
    heroBody:
      "Conoce Rocinha desde otra perspectiva. Vive una experiencia guiada en moto con cultura local, historias, vistas increíbles y recuerdos para llevar contigo.",
    primary: "Quiero vivir esta experiencia",
    ask: "Hacer una pregunta antes",
    explore: "Explorar el itinerario",
    manifest: "Conoce Río desde dentro.\nVive la ciudad de cerca.",
    intro:
      "WL Favela Tour ofrece recorridos para quienes quieren conocer algo más que los lugares habituales. Nos enfocamos en Rocinha, São Conrado y la Zona Sur de Río. Cada recorrido reúne aventura, cultura local y paisajes memorables.",
    benefitTitle: "Una perspectiva que solo quien vive aquí puede compartir.",
    storyKicker: "NO ES SOLO UN PASEO",
    storyTitle: "Una historia\npara contar.",
    storyBody:
      "El recorrido reúne aventura, historias de Rocinha, cultura local y diferentes vistas de Río. Durante el camino, también puedes guardar recuerdos de la experiencia.",
    routeKicker: "EL ITINERARIO",
    routeTitle: "Río visto\ndesde dentro.",
    routeBody:
      "Un recorrido guiado para conocer Rocinha, escuchar historias locales y ver Río desde distintos puntos.",
    otherKicker: "MÁS EXPERIENCIAS",
    otherTitle: "Tu experiencia en Río\npuede continuar.",
    why: "¿Por qué hacer el tour con WL?",
    gallery: "Fotos de nuestros recorridos por Río.",
    testimonials: "Historias de quienes hicieron el recorrido.",
    follow: "Sigue a WL Favela Tour",
    followBody:
      "¿Quieres ver más experiencias, momentos detrás de escena y fotos de nuestros paseos?",
    final: "¿Listo para vivir\nesta experiencia?",
    finalBody:
      "Elige la fecha y envía todo en un solo mensaje. Respondemos por WhatsApp todos los días, de 7:00 a 21:00, hora de Río.",
  },
};
const route = [
  "Subida até o topo",
  "Vista panorâmica",
  "Capoeira",
  "Laje com vista",
  "Registro aéreo",
  "Graffiti",
  "Futebol",
  "Curva do S",
  "Rua popular",
  "Outras experiências",
];
const routeEn = [
  "Ride to the top",
  "Panoramic view",
  "Capoeira",
  "Rooftop view",
  "Aerial footage",
  "Street art",
  "Football",
  "Curva do S",
  "Popular street",
  "More experiences",
];
const routeEs = [
  "Subida hasta la cima",
  "Vista panorámica",
  "Capoeira",
  "Vista desde la terraza",
  "Registro aéreo",
  "Graffiti",
  "Fútbol",
  "Curva do S",
  "Calle popular",
  "Más experiencias",
];
const routeBody = [
  "A aventura começa com o deslocamento de moto táxi até o topo da Rocinha.",
  "Parada para contemplar e fotografar referências como o Cristo Redentor, Lagoa, Pão de Açúcar, Ipanema e São Conrado.",
  "Uma importante manifestação cultural brasileira, apresentada por quem mantém essa arte viva.",
  "Um momento para fotos, contemplação e histórias sobre a Rocinha e São Conrado.",
  "Você vive o momento. A gente registra para você lembrar dele. Quando possível.",
  "Visita a um estúdio de graffiti de um morador e artista local.",
  "Passagem pela quadra conhecida da região, com possibilidade de participar quando disponível.",
  "Conheça a Curva do S e ouça histórias e curiosidades sobre a região.",
  "Uma das ruas mais movimentadas e ligadas à vida cultural e aos eventos locais.",
  "Ao final, conheça outras experiências disponíveis pela WL Favela Tour.",
];
const benefits = [
  ["Pilotos experientes", "Experiência acompanhada por quem conhece a região."],
  [
    "Experiência local",
    "Histórias, cultura e lugares através de uma perspectiva local.",
  ],
  [
    "Registros profissionais",
    "Transforme momentos da viagem em lembranças para guardar.",
  ],
  [
    "Vídeo / registro aéreo",
    "Quando possível, registre a experiência também de uma perspectiva aérea.",
  ],
];
const gallery = [
  "/img/laje-visitantes.jpg",
  "/img/11.jpeg",
  "/img/mirante-foto.jpg",
  "/img/3.jpeg",
  "/img/casal-visitantes.jpg",
  "/img/9.jpeg",
  "/img/parede-assinaturas.jpg",
  "/img/13.jpeg",
];
const localized = {
  pt: {
    reserve: "Reservar",
    benefitHead: ["Uma experiência", "com propósito."],
    quote: "“A aventura começa onde o mapa termina.”",
    why: [
      "Experiência local",
      "Cultura",
      "Atendimento personalizado",
      "Roteiro",
      "Registros",
      "Aventura",
    ],
    other: [
      "Veja o Rio despertar em um cenário inesquecível.",
      "Uma experiência noturna ligada à cultura urbana carioca.",
      "Adrenalina, água e paisagens do Rio.",
      "Uma nova perspectiva para contemplar a cidade.",
      "Navegue pelo Rio e aproveite uma experiência especial.",
    ],
    footerLead: ["Mais que um tour.", "Uma experiência."],
    footerNote:
      "Passeios sujeitos a disponibilidade, condições climáticas, operacionais e regras aplicáveis.",
    footerCredit: "Desenvolvido e administrado por xDouglas",
    aria: "Fale com a WL Favela Tour pelo WhatsApp",
    whatsappMessage: "Olá! Quero conhecer a WL Favela Tour e saber mais sobre os passeios.",
    ariaInstagram: "Siga a WL Favela Tour no Instagram",
    scan: "APONTE A CÂMERA PARA ABRIR O INSTAGRAM",
    menuLabel: "Abrir menu",
    openMediaLabel: "Abrir mídia",
    openGalleryLabel: "Abrir galeria",
    watchVideoLabel: "Ver vídeo",
    mediaPopup: {
      view: "Visualização de",
      close: "Fechar mídia",
      previous: "Mídia anterior",
      next: "Próxima mídia",
    },
    christAlt: "Cristo Redentor visto entre as montanhas do Rio de Janeiro",
    qrAlt: "QR Code para seguir a WL Favela Tour no Instagram",
    testimonialAlt: "Print de depoimento de cliente da WL Favela Tour",
    experiences: [
      "Trilha ao amanhecer",
      "Baile funk",
      "Jet ski",
      "Helicóptero",
      "Lancha",
    ],
    gallery: [
      "Wallace com três visitantes numa laje da Rocinha, com o Morro Dois Irmãos ao fundo",
      "Casas da Rocinha subindo o morro, com o Corcovado ao fundo",
      "Visitantes fotografando a vista do mar num mirante",
      "Grupo numa laje da Rocinha, com a Pedra da Gávea ao fundo",
      "Wallace com dois visitantes de camisa do Brasil na entrada do metrô",
      "Visitante numa moto pintada com a bandeira do Brasil, numa laje da Rocinha",
      "Visitante assinando uma parede amarela cheia de nomes de turistas",
      "Lagoa, Ipanema e Pão de Açúcar vistos do alto do Morro Dois Irmãos ao amanhecer",
    ],
    labels: {
      experience: "EXPERIÊNCIA",
      gallery: "GALERIA",
      testimonials: "DEPOIMENTOS",
      contact: "CONTATO",
      contactPage: "CONTATO",
      instagram: "SIGA NO INSTAGRAM",
      motto: "CAMINHO · CULTURA · MEMÓRIA",
      about: "SOBRE",
      privacy: "PRIVACIDADE",
      faq: "PERGUNTAS FREQUENTES",
      tour: "Como funciona o passeio",
      tourHref: "/passeio-na-rocinha",
    },
    benefits,
    faq: [
      {
        q: "Quanto tempo dura o passeio?",
        a: "Aproximadamente 2 horas, do começo ao fim.",
      },
      {
        q: "Onde o passeio começa e termina?",
        a: "Na saída C do metrô São Conrado. O começo e o fim são no mesmo lugar.",
      },
      {
        q: "Em quais dias e horários o passeio acontece?",
        a: "Todos os dias, com saídas das 09:00 às 15:00. O último passeio termina às 17:00.",
      },
      {
        q: "O que está incluído?",
        a: "Deslocamento de moto táxi, espetáculo de capoeira e visita a uma laje para fotos. O vídeo de drone é opcional e pago à parte.",
      },
      {
        q: "O que não está incluído?",
        a: "Bebidas, como caipirinha e cerveja, e o transporte até o ponto de encontro.",
      },
      {
        q: "O passeio é privado ou compartilhado?",
        a: "Existem os dois formatos: privado ou compartilhado.",
      },
      {
        q: "Quem conduz o passeio?",
        a: "Wallace Oliveira, nascido e criado na Rocinha. Wallace é guia de turismo registrado no Cadastur, do Ministério do Turismo, com o número 19.708700.21-2.",
      },
      {
        q: "Em quais idiomas o passeio é conduzido?",
        a: "O Wallace conduz em português e espanhol. O passeio também é conduzido em inglês, mediante agendamento.",
      },
      {
        q: "Como funciona o pagamento?",
        a: "Você paga só no local, antes de o passeio começar. Reservar é grátis e nada é cobrado adiantado.",
      },
      {
        q: "Quais formas de pagamento são aceitas?",
        a: "Real, dólar, euro e cartão de crédito. No cartão há 5% a mais, que é a taxa da maquininha.",
      },
      {
        q: "Quem pode participar?",
        a: "Pessoas sozinhas, casais, famílias, idosos e grupos privados. A idade mínima é 10 anos, porque a subida é de moto táxi e a lei de trânsito não permite levar criança mais nova na moto. Dos 10 aos 17 anos, só com um responsável legal maior de 18 anos.",
      },
      {
        q: "E se chover?",
        a: "Em dia de muita chuva o passeio é remarcado para o próximo dia de tempo estável: andar de moto na chuva é perigoso e o drone não voa. Como o pagamento é só no local, no dia, não há o que devolver. Se você não puder esperar a nova data, é só desmarcar, sem custo.",
      },
      {
        q: "Como faço para reservar?",
        a: "Mande uma mensagem no WhatsApp +55 21 99555-0707 com a data, o horário, o número de pessoas, o idioma, o formato (privado ou compartilhado) e se quer o vídeo de drone. O formulário no fim desta página monta essa mensagem para você. A reserva vale depois da confirmação na conversa.",
      },
      {
        q: "Qual é a melhor forma de chegar?",
        a: "De Uber, com destino à estação São Conrado do metrô, Saída C. Quem está perto de uma estação também pode ir de metrô, pela linha 4. Para voltar, o mais recomendado também é o Uber. Esse transporte é por sua conta.",
      },
      {
        q: "É seguro visitar a Rocinha com guia?",
        a: "No passeio da WL Favela Tour, um guia acompanha o grupo do início ao fim, e o encontro é na saída do metrô, então você já entra na comunidade acompanhado. Wallace nasceu e foi criado na Rocinha e fez cursos de primeiros socorros e de direção defensiva. Como em qualquer lugar do Rio, ninguém pode garantir risco zero.",
      },
    ],
  },
  en: {
    reserve: "Book",
    benefitHead: ["An experience", "with purpose."],
    quote: "“Adventure begins where the map ends.”",
    why: [
      "Local experience",
      "Culture",
      "Personal service",
      "Itinerary",
      "Records",
      "Adventure",
    ],
    other: [
      "Watch Rio wake up in an unforgettable setting.",
      "A night experience connected to Rio's urban culture.",
      "Adrenaline, water and Rio landscapes.",
      "A new perspective to take in the city.",
      "Sail through Rio and enjoy a special experience.",
    ],
    footerLead: ["More than a tour.", "An experience."],
    footerNote:
      "Tours subject to availability, weather, operational conditions and applicable rules.",
    footerCredit: "Desenvolvido e administrado por xDouglas",
    aria: "Talk to WL Favela Tour on WhatsApp",
    whatsappMessage: "Hi! I would like to get to know WL Favela Tour and learn more about the tours.",
    ariaInstagram: "Follow WL Favela Tour on Instagram",
    scan: "SCAN THE QR CODE TO OPEN INSTAGRAM",
    menuLabel: "Open menu",
    openMediaLabel: "Open media",
    openGalleryLabel: "Open gallery",
    watchVideoLabel: "Watch video",
    mediaPopup: {
      view: "Viewing",
      close: "Close media",
      previous: "Previous media",
      next: "Next media",
    },
    christAlt: "Christ the Redeemer seen between the mountains of Rio de Janeiro",
    qrAlt: "QR code to follow WL Favela Tour on Instagram",
    testimonialAlt: "Screenshot of a WL Favela Tour customer testimonial",
    experiences: [
      "Sunrise hike",
      "Baile funk",
      "Jet ski",
      "Helicopter",
      "Speedboat",
    ],
    gallery: [
      "Wallace with three visitors on a rooftop in Rocinha, with the Dois Irmãos hill behind them",
      "Houses of Rocinha climbing the hill, with Corcovado in the background",
      "Visitors taking photos of the sea view from a lookout",
      "Group on a rooftop in Rocinha, with Pedra da Gávea in the background",
      "Wallace with two visitors in Brazil shirts at the metro entrance",
      "Visitor on a motorcycle painted with the Brazilian flag, on a rooftop in Rocinha",
      "Visitor signing a yellow wall covered with tourists' names",
      "Lagoa, Ipanema and Sugarloaf seen from the top of the Dois Irmãos hill at dawn",
    ],
    labels: {
      experience: "EXPERIENCE",
      gallery: "GALLERY",
      testimonials: "TESTIMONIALS",
      contact: "CONTACT",
      contactPage: "CONTACT",
      instagram: "FOLLOW ON INSTAGRAM",
      motto: "ROAD · CULTURE · MEMORY",
      about: "ABOUT",
      privacy: "PRIVACY",
      faq: "FREQUENTLY ASKED QUESTIONS",
      tour: "How the tour works",
      tourHref: "/en/rocinha-favela-tour",
    },
    benefits: [
      [
        "Experienced riders",
        "An experience guided by people who know the area.",
      ],
      [
        "Local experience",
        "Stories, culture and places through a local perspective.",
      ],
      ["Professional photos and videos", "Turn travel moments into memories to keep."],
      [
        "Video / aerial footage",
        "When possible, record the experience from above.",
      ],
    ],
    faq: [
      { q: "How long is the tour?", a: "About 2 hours, from start to finish." },
      {
        q: "Where does the tour start and end?",
        a: "At exit C of the São Conrado metro station. It starts and ends at the same place.",
      },
      {
        q: "Which days and times does the tour run?",
        a: "Every day, with departures from 9:00 to 15:00. The last tour ends at 17:00.",
      },
      {
        q: "What is included?",
        a: "Motorcycle taxi ride, a capoeira performance and a visit to a rooftop for photos. The drone video is optional and charged separately.",
      },
      {
        q: "What is not included?",
        a: "Drinks, such as caipirinha and beer, and transport to the meeting point.",
      },
      {
        q: "Is the tour private or shared?",
        a: "Both formats exist: private or shared.",
      },
      {
        q: "Who guides the tour?",
        a: "Wallace Oliveira, born and raised in Rocinha. Wallace is a registered tour guide in Cadastur, Brazil's Ministry of Tourism registry, number 19.708700.21-2.",
      },
      {
        q: "Which languages is the tour guided in?",
        a: "Wallace guides in Portuguese and Spanish. Tours in English are also available by prior arrangement.",
      },
      {
        q: "How does payment work?",
        a: "You pay only on site, before the tour starts. Booking is free and nothing is charged in advance.",
      },
      {
        q: "Which payment methods are accepted?",
        a: "Brazilian real, US dollar, euro and credit card. Card payments cost 5% extra, which is the card machine fee.",
      },
      {
        q: "Who can join the tour?",
        a: "Solo travellers, couples, families, older people and private groups. The minimum age is 10, because the ride to the top is by motorcycle taxi and Brazilian law does not allow younger children on motorcycles. Anyone aged 10 to 17 must come with a legal guardian over 18.",
      },
      {
        q: "What happens if it rains?",
        a: "On a very rainy day the tour is rescheduled to the next day with stable weather: riding a motorcycle in the rain is dangerous and the drone cannot fly. You only pay on site, on the day, so there is nothing to refund. If you cannot wait for the new date, just cancel, at no cost.",
      },
      {
        q: "How do I book?",
        a: "Send a WhatsApp message to +55 21 99555-0707 with the date, the start time, the number of people, the language, the format (private or shared) and whether you want the drone video. The form at the end of this page builds that message for you. The booking is valid once it is confirmed in the chat.",
      },
      {
        q: "What is the best way to get there?",
        a: "By Uber, with São Conrado metro station, Exit C, as your destination. If you are near a station, you can also take metro Line 4. We recommend an Uber for the way back too. This transport is not included, it is up to you.",
      },
      {
        q: "Is it safe to visit Rocinha with a guide?",
        a: "On the WL Favela Tour a guide stays with the group from start to finish, and you meet at the metro exit, so you enter the community already accompanied. Wallace was born and raised in Rocinha and has taken first aid and defensive driving courses. As anywhere in Rio, nobody can guarantee zero risk.",
      },
    ],
  },
  es: {
    reserve: "Reservar",
    benefitHead: ["Una experiencia", "con propósito."],
    quote: "“La aventura comienza donde termina el mapa.”",
    why: [
      "Experiencia local",
      "Cultura",
      "Atención personalizada",
      "Itinerario",
      "Registros",
      "Aventura",
    ],
    other: [
      "Mira despertar a Río en un escenario inolvidable.",
      "Una experiencia nocturna ligada a la cultura urbana carioca.",
      "Adrenalina, agua y paisajes de Río.",
      "Una nueva perspectiva para contemplar la ciudad.",
      "Navega por Río y disfruta de una experiencia especial.",
    ],
    footerLead: ["Más que un tour.", "Una experiencia."],
    footerNote:
      "Paseos sujetos a disponibilidad, condiciones climáticas, operativas y reglas aplicables.",
    footerCredit: "Desenvolvido e administrado por xDouglas",
    aria: "Habla con WL Favela Tour por WhatsApp",
    whatsappMessage: "¡Hola! Quiero conocer WL Favela Tour y saber más sobre los paseos.",
    ariaInstagram: "Sigue a WL Favela Tour en Instagram",
    scan: "ESCANEA EL CÓDIGO QR PARA ABRIR INSTAGRAM",
    menuLabel: "Abrir menú",
    openMediaLabel: "Abrir contenido",
    openGalleryLabel: "Abrir galería",
    watchVideoLabel: "Ver video",
    mediaPopup: {
      view: "Vista de",
      close: "Cerrar contenido",
      previous: "Contenido anterior",
      next: "Contenido siguiente",
    },
    christAlt: "Cristo Redentor visto entre las montañas de Río de Janeiro",
    qrAlt: "Código QR para seguir a WL Favela Tour en Instagram",
    testimonialAlt: "Captura de un testimonio de cliente de WL Favela Tour",
    experiences: [
      "Caminata al amanecer",
      "Baile funk",
      "Jet ski",
      "Helicóptero",
      "Lancha",
    ],
    gallery: [
      "Wallace con tres visitantes en una azotea de la Rocinha, con el Morro Dois Irmãos al fondo",
      "Casas de la Rocinha subiendo el morro, con el Corcovado al fondo",
      "Visitantes fotografiando la vista del mar en un mirador",
      "Grupo en una azotea de la Rocinha, con la Pedra da Gávea al fondo",
      "Wallace con dos visitantes con camiseta de Brasil en la entrada del metro",
      "Visitante en una moto pintada con la bandera de Brasil, en una azotea de la Rocinha",
      "Visitante firmando una pared amarilla llena de nombres de turistas",
      "Lagoa, Ipanema y Pan de Azúcar vistos desde lo alto del Morro Dois Irmãos al amanecer",
    ],
    labels: {
      experience: "EXPERIENCIA",
      gallery: "GALERÍA",
      testimonials: "TESTIMONIOS",
      contact: "CONTACTO",
      contactPage: "CONTACTO",
      instagram: "SIGUE EN INSTAGRAM",
      motto: "CAMINO · CULTURA · MEMORIA",
      about: "SOBRE",
      privacy: "PRIVACIDAD",
      faq: "PREGUNTAS FRECUENTES",
      tour: "Cómo funciona el tour",
      tourHref: "/es/tour-favela-rocinha",
    },
    benefits: [
      [
        "Pilotos expertos",
        "Una experiencia guiada por quienes conocen la región.",
      ],
      [
        "Experiencia local",
        "Historias, cultura y lugares desde una perspectiva local.",
      ],
      [
        "Fotos y videos profesionales",
        "Convierte momentos del viaje en recuerdos para guardar.",
      ],
      [
        "Video / registro aéreo",
        "Cuando sea posible, registra la experiencia desde el aire.",
      ],
    ],
    faq: [
      {
        q: "¿Cuánto dura el paseo?",
        a: "Aproximadamente 2 horas, de principio a fin.",
      },
      {
        q: "¿Dónde empieza y termina el paseo?",
        a: "En la salida C del metro São Conrado. Empieza y termina en el mismo lugar.",
      },
      {
        q: "¿Qué días y horarios funciona el paseo?",
        a: "Todos los días, con salidas de 09:00 a 15:00. El último tour termina a las 17:00.",
      },
      {
        q: "¿Qué incluye?",
        a: "Traslado en mototaxi, espectáculo de capoeira y visita a una azotea para fotos. El video con dron es opcional y se paga aparte.",
      },
      {
        q: "¿Qué no incluye?",
        a: "Bebidas, como caipiriña y cerveza, ni el transporte hasta el punto de encuentro.",
      },
      {
        q: "¿El paseo es privado o compartido?",
        a: "Existen los dos formatos: privado o compartido.",
      },
      {
        q: "¿Quién guía el paseo?",
        a: "Wallace Oliveira, nacido y criado en la Rocinha. Wallace es guía de turismo registrado en el Cadastur, del Ministerio de Turismo de Brasil, con el número 19.708700.21-2.",
      },
      {
        q: "¿En qué idiomas se guía el paseo?",
        a: "Wallace guía en portugués y español. El paseo también se hace en inglés, con reserva previa.",
      },
      {
        q: "¿Cómo funciona el pago?",
        a: "Pagas solo en el lugar, antes de que empiece el tour. Reservar es gratis y no se cobra nada por adelantado.",
      },
      {
        q: "¿Qué formas de pago se aceptan?",
        a: "Real, dólar, euro y tarjeta de crédito. Con tarjeta hay un 5% más, que es la comisión de la terminal.",
      },
      {
        q: "¿Quién puede participar?",
        a: "Personas solas, parejas, familias, personas mayores y grupos privados. La edad mínima es de 10 años, porque la subida es en mototaxi y la ley brasileña no permite llevar en moto a niños más pequeños. De 10 a 17 años, solo con un responsable legal mayor de 18 años.",
      },
      {
        q: "¿Y si llueve?",
        a: "En día de mucha lluvia el paseo se reprograma para el próximo día de tiempo estable: andar en moto bajo la lluvia es peligroso y el dron no vuela. Como se paga solo en el lugar, ese mismo día, no hay nada que devolver. Si no puedes esperar la nueva fecha, solo cancela, sin costo.",
      },
      {
        q: "¿Cómo hago para reservar?",
        a: "Envía un mensaje por WhatsApp al +55 21 99555-0707 con la fecha, el horario, el número de personas, el idioma, el formato (privado o compartido) y si quieres el video con dron. El formulario al final de esta página arma ese mensaje por ti. La reserva vale cuando se confirma en la conversación.",
      },
      {
        q: "¿Cuál es la mejor forma de llegar?",
        a: "En Uber, con destino a la estación de metro São Conrado, Salida C. Si estás cerca de una estación, también puedes ir en metro, por la línea 4. Para volver, lo más recomendable también es Uber. Ese transporte corre por tu cuenta.",
      },
      {
        q: "¿Es seguro visitar la Rocinha con guía?",
        a: "En el tour de WL Favela Tour, un guía acompaña al grupo de principio a fin, y el encuentro es en la salida del metro, así que entras a la comunidad ya acompañado. Wallace nació y se crió en la Rocinha e hizo cursos de primeros auxilios y de manejo defensivo. Como en cualquier lugar de Río, nadie puede garantizar riesgo cero.",
      },
    ],
  },
};
export const routeByLanguage = { pt: route, en: routeEn, es: routeEs };
export const faqByLanguage = {
  pt: localized.pt.faq,
  en: localized.en.faq,
  es: localized.es.faq,
};
function track(event, label) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, event_category: "engagement", event_label: label });
}
function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.86 9.86 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 1.82c2.16 0 4.19.84 5.72 2.37a8.03 8.03 0 0 1 2.37 5.72c0 4.46-3.63 8.09-8.09 8.09a8.1 8.1 0 0 1-4.12-1.13l-.3-.18-3.06.8.82-2.99-.19-.31a8.03 8.03 0 0 1-1.24-4.28c0-4.46 3.63-8.09 8.09-8.09zM8.6 6.94c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02s.87 2.35.99 2.51c.12.16 1.7 2.6 4.13 3.64.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.46-.28-.24-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.31-.74-1.79-.19-.46-.39-.4-.54-.41h-.46z" />
    </svg>
  );
}
function LinkCTA({ children, href, type = "primary", testid, onClick }) {
  return (
    <a
      data-testid={testid}
      className={`cta cta-${type}`}
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      onClick={onClick}
    >
      {children}
      <ArrowUpRight size={17} strokeWidth={2.5} />
    </a>
  );
}

function MediaPopup({ media, onClose, labels }) {
  const [closeVisible, setCloseVisible] = useState(true);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [autoGallery, setAutoGallery] = useState(true);
  const hideCloseTimer = useRef(null);
  const autoAdvanceLocked = useRef(false);
  const isGallery = media?.type === "gallery";
  const currentMedia = isGallery ? media.items[galleryIndex] : media;
  const currentIsVideo = currentMedia?.type === "video";
  const lastGalleryIndex = isGallery ? media.items.length - 1 : 0;

  const showCloseTemporarily = () => {
    if (!currentIsVideo) return;
    window.clearTimeout(hideCloseTimer.current);
    setCloseVisible(true);
    hideCloseTimer.current = window.setTimeout(
      () => setCloseVisible(false),
      2000,
    );
  };

  useEffect(() => {
    if (!media) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setGalleryIndex(0);
    setAutoGallery(true);
    setCloseVisible(true);

    return () => {
      window.clearTimeout(hideCloseTimer.current);
      document.body.style.overflow = previousOverflow;
    };
  }, [media]);

  useEffect(() => {
    if (!media) return undefined;
    autoAdvanceLocked.current = false;
    window.clearTimeout(hideCloseTimer.current);
    setCloseVisible(true);
    if (currentIsVideo) {
      hideCloseTimer.current = window.setTimeout(
        () => setCloseVisible(false),
        2000,
      );
    }
    return () => window.clearTimeout(hideCloseTimer.current);
  }, [media, galleryIndex, currentIsVideo]);

  useEffect(() => {
    if (
      !isGallery ||
      !autoGallery ||
      currentIsVideo ||
      galleryIndex >= lastGalleryIndex
    ) {
      return undefined;
    }
    const photoTimer = window.setTimeout(
      () => setGalleryIndex((index) => index + 1),
      10000,
    );
    return () => window.clearTimeout(photoTimer);
  }, [autoGallery, currentIsVideo, galleryIndex, isGallery, lastGalleryIndex]);

  useEffect(() => {
    if (!media) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !document.fullscreenElement) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [media, onClose]);

  if (!media) return null;

  const useGalleryArrow = (direction) => {
    setAutoGallery(false);
    setGalleryIndex((index) =>
      Math.min(lastGalleryIndex, Math.max(0, index + direction)),
    );
  };

  const handleVideoTime = (event) => {
    if (!isGallery || !autoGallery || galleryIndex >= lastGalleryIndex) return;
    const video = event.currentTarget;
    if (
      !autoAdvanceLocked.current &&
      Number.isFinite(video.duration) &&
      video.duration - video.currentTime <= 1
    ) {
      autoAdvanceLocked.current = true;
      setGalleryIndex((index) => Math.min(lastGalleryIndex, index + 1));
    }
  };

  return (
    <div
      className="media-popup"
      role="dialog"
      aria-modal="true"
      aria-label={`${labels.view} ${media.title}`}
      data-testid="media-popup"
      onPointerMove={showCloseTemporarily}
    >
      <div
        className="media-popup-frame"
        onPointerDownCapture={currentIsVideo ? showCloseTemporarily : undefined}
      >
        <button
          className={`media-popup-close ${!currentIsVideo || closeVisible ? "is-visible" : ""}`}
          type="button"
          aria-label={labels.close}
          onClick={onClose}
          tabIndex={!currentIsVideo || closeVisible ? 0 : -1}
          data-testid="media-popup-close"
        >
          <X size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
        {currentIsVideo ? (
          <video
            key={currentMedia.src}
            className="media-popup-content"
            src={currentMedia.src}
            autoPlay
            muted={!currentMedia.sound}
            playsInline
            controls
            onTimeUpdate={handleVideoTime}
          />
        ) : (
          <img
            key={currentMedia.src}
            className="media-popup-content"
            src={currentMedia.src}
            alt={media.title}
          />
        )}
        {isGallery && (
          <>
            <button
              className="media-gallery-arrow media-gallery-previous"
              type="button"
              aria-label={labels.previous}
              disabled={galleryIndex === 0}
              onClick={() => useGalleryArrow(-1)}
              data-testid="media-gallery-previous"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              className="media-gallery-arrow media-gallery-next"
              type="button"
              aria-label={labels.next}
              disabled={galleryIndex === lastGalleryIndex}
              onClick={() => useGalleryArrow(1)}
              data-testid="media-gallery-next"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function App({ initialLanguage = "pt", postId, articleHtml }) {
  const [language, setLanguage] = useState(initialLanguage);
  const [menu, setMenu] = useState(false);
  const [activeMedia, setActiveMedia] = useState(null);
  const mediaTriggerRef = useRef(null);
  const post = posts.find((item) => item.id === postId);
  const blog = blogTexts[language];
  const t = copy[language];
  const l = localized[language];
  const whatsappLink = `${C.whatsapp}?text=${encodeURIComponent(l.whatsappMessage)}`;
  const routeLabels =
    language === "en" ? routeEn : language === "es" ? routeEs : route;
  const whatsapp = (label) => {
    track("whatsapp_click", label);
  };
  const openMedia = (media, title, trigger) => {
    mediaTriggerRef.current = trigger;
    setActiveMedia({ ...media, title });
  };
  const closeMedia = () => {
    setActiveMedia(null);
    requestAnimationFrame(() => mediaTriggerRef.current?.focus());
  };
  const chooseLanguage = (language) => {
    setLanguage(language);
    saveLanguage(language);
  };
  const languageHref = (option) => {
    if (post) {
      return post[option].path;
    }
    if (option === "pt") {
      return "/?lang=pt";
    }
    return pages[option].path;
  };
  const handleLanguageClick = (event, nextLanguage) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (post) {
      if (nextLanguage === language) {
        return;
      }
      const url = languageUrl(post[nextLanguage].path);
      const postTop = document
        .getElementById("post")
        ?.getBoundingClientRect().top;
      url.hash =
        postTop !== undefined && postTop < window.innerHeight ? "post" : "";
      location.assign(url);
      return;
    }
    chooseLanguage(nextLanguage);
  };
  useEffect(() => {
    const detected = detectLanguage();
    if (post) {
      if (detected !== initialLanguage) {
        location.replace(languageUrl(post[detected].path));
      }
      return;
    }
    setLanguage(detected);
  }, [initialLanguage, post]);
  useEffect(alignOnArrival, []);
  useEffect(() => {
    if (post) {
      return;
    }
    document.documentElement.lang = pages[language].htmlLang;
    document.title = pages[language].title;
  }, [language, post]);
  useEffect(() => {
    const blocks = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [language]);
  const navIds = ["top", "experience", "route", "other", "instagram"];
  return (
    <div className="site-shell" data-testid="wl-tour-landing-page">
      <header className="header">
        <a className="brand" href="#top" data-testid="brand-home">
          <span className="brand-mark">WL</span>
          <span>
            FAVELA
            <br />
            <b>TOUR</b>
          </span>
        </a>
        <nav className={menu ? "nav nav-open" : "nav"}>
          {t.nav.map((item, i) => (
            <a
              key={item}
              href={`#${navIds[i]}`}
              data-testid={`nav-${navIds[i]}`}
              onClick={() => setMenu(false)}
            >
              {item}
            </a>
          ))}
          <LinkCTA
            href={whatsappLink}
            type="small"
            testid="header-reserve-button"
            onClick={() => whatsapp("header")}
          >
            {l.reserve}
          </LinkCTA>
        </nav>
        <div className="header-actions">
          <div className="languages" data-testid="language-switcher">
            {["pt", "en", "es"].map((option) => (
              <a
                key={option}
                className={language === option ? "active" : ""}
                href={languageHref(option)}
                hrefLang={pages[option].htmlLang}
                aria-current={language === option ? "true" : undefined}
                onClick={(event) => handleLanguageClick(event, option)}
                data-testid={`language-${option}`}
              >
                {option.toUpperCase()}
              </a>
            ))}
          </div>
          <button
            className="menu-button"
            onClick={() => setMenu(!menu)}
            aria-label={l.menuLabel}
            data-testid="mobile-menu-button"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        {/* Efeito cortina (E6): a fotografia da seção principal
            fica presa no topo e continua visível enquanto os textos rolam por
            cima dela. Quando este bloco termina, a fotografia do Cristo na
            seção "É uma história para contar" empurra a primeira para fora e o
            resto da página rola normalmente. */}
        <div className="curtain">
          <div className="curtain-photo">
            <div className="hero-image">
              <div className="hero-photo" />
            </div>
            <div className="hero-grid" />
          </div>
          <section className="hero" id="top" data-testid="hero-section">
            <div className="hero-content">
              <p className="eyebrow reveal">
                {post
                  ? `${blog.label} · ${formatPostDate(post.date, language)}`
                  : t.heroKicker}
              </p>
              <h1
                className={
                  post
                    ? "hero-title hero-title-post reveal delay-1"
                    : "hero-title reveal delay-1"
                }
              >
                {post
                  ? post[language].title
                  : t.heroTitle.split("\n").map((line, i) => (
                      <span key={line}>{line}</span>
                    ))}
              </h1>
              <p className="hero-copy reveal delay-2">
                {post ? blog.heroBody : t.heroBody}
              </p>
              <div className="hero-actions reveal delay-3">
                <LinkCTA
                  href={whatsappLink}
                  testid="hero-whatsapp-button"
                  onClick={() => whatsapp("hero")}
                >
                  {t.primary}
                </LinkCTA>
              </div>
            </div>
            <a
              className="scroll-cue"
              href="#experience"
              data-testid="hero-scroll-link"
            >
              <span>↓</span>
              {t.explore}
            </a>
          </section>
          <section
            className="manifest section-pad"
            id="experience"
            data-testid="positioning-section"
          >
            <div className="section-label">{l.labels.experience}</div>
            <div className="manifest-grid">
              <h2 className="display-title">
                {t.manifest.split("\n").map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </h2>
              <div>
                <p className="lead-copy">{t.intro}</p>
                <div className="rule" />
                <p className="micro">
                  RIO DE JANEIRO · BRASIL
                  <br />
                  ROCINHA / SÃO CONRADO / ZONA SUL
                </p>
              </div>
            </div>
          </section>
          <section className="benefit-wrap section-pad">
            <div className="section-heading">
              <div>
                <div className="section-label">{t.benefitTitle}</div>
                <h2 className="display-title compact">
                  {l.benefitHead[0]}
                  <br />
                  <i>{l.benefitHead[1]}</i>
                </h2>
              </div>
              <span className="corner-note">{l.labels.motto}</span>
            </div>
            <div className="benefit-grid">
              {l.benefits.map(([title, body], i) => (
                <article
                  key={title}
                  className="benefit-card reveal"
                  style={{ transitionDelay: revealDelays[i] }}
                  data-testid={`benefit-card-${String(i + 1).padStart(2, "0")}`}
                >
                  <button
                    className="benefit-media-title"
                    type="button"
                    onClick={(event) =>
                      openMedia(benefitMedia[i], title, event.currentTarget)
                    }
                    aria-label={`${l.openMediaLabel}: ${title}`}
                    data-testid={`benefit-media-${String(i + 1).padStart(2, "0")}`}
                  >
                    <h3>{title}</h3>
                  </button>
                  <p>{body}</p>
                </article>
              ))}
            </div>
            <p className="disclaimer">
              *{" "}
              <span
                data-ve-dynamic="true"
                style={{
                  display: "contents",
                }}
              >
                {language === "pt"
                  ? "Registro aéreo opcional e pago à parte, sujeito às condições climáticas, operacionais e às regras aplicáveis."
                  : language === "en"
                    ? "Aerial recording is optional and charged separately, subject to weather, operational conditions and applicable rules."
                    : "Registro aéreo opcional y con costo aparte, sujeto a condiciones climáticas, operativas y reglas aplicables."}
              </span>
            </p>
          </section>
        </div>
        <section className="story section-pad">
          <div className="story-image reveal">
            <img
              src={images.christ}
              alt={l.christAlt}
              loading="lazy"
            />
          </div>
          <div
            className="story-copy reveal"
            style={{ transitionDelay: "120ms" }}
          >
            <div className="section-label story-kicker">{t.storyKicker}</div>
            <h2 className="display-title">
              {t.storyTitle.split("\n").map((x) => (
                <span key={x}>{x}</span>
              ))}
            </h2>
            <p className="lead-copy">{t.storyBody}</p>
            <p className="quote">{l.quote}</p>
          </div>
        </section>
        <section
          className="route section-pad"
          id="route"
          data-testid="route-section"
        >
          <div className="route-intro reveal">
            <div className="section-label">{t.routeKicker}</div>
            <h2 className="display-title">
              {t.routeTitle.split("\n").map((x) => (
                <span key={x}>{x}</span>
              ))}
            </h2>
            <p className="lead-copy">{t.routeBody}</p>
          </div>
          <div className="timeline">
            {routeLabels.map((name, i) => (
              <article
                key={name}
                className="timeline-item reveal"
                style={{
                  transitionDelay: revealDelays[i % revealDelays.length],
                }}
                data-testid={`route-step-${i + 1}`}
              >
                <div>
                  {routeMedia[i] ? (
                    <button
                      className="media-title-button"
                      type="button"
                      onClick={(event) =>
                        openMedia(routeMedia[i], name, event.currentTarget)
                      }
                      aria-label={`${l.openMediaLabel}: ${name}`}
                      data-testid={`route-media-${i + 1}`}
                    >
                      <h3>{name}</h3>
                    </button>
                  ) : (
                    <h3>{name}</h3>
                  )}
                  <p>
                    {language === "pt"
                      ? routeBody[i]
                      : language === "en"
                        ? [
                            "The adventure starts with a motorcycle taxi ride to the top of Rocinha.",
                            "Stop to take in views of Christ the Redeemer, the Lagoon, Sugarloaf, Ipanema and São Conrado.",
                            "An important Brazilian cultural expression, presented by those who keep it alive.",
                            "A moment for photos, contemplation and stories about Rocinha and São Conrado.",
                            "You live the moment. We record it for you, when possible.",
                            "Visit a studio of a local resident and graffiti artist.",
                            "Pass by the local court, with the possibility to join when available.",
                            "Discover Curva do S and hear stories and curiosities about the area.",
                            "One of the busiest streets, connected to local culture and events.",
                            "At the end, discover other WL Favela Tour experiences.",
                          ][i]
                        : [
                            "La aventura comienza con el traslado en mototaxi hasta la cima de Rocinha.",
                            "Parada para contemplar y fotografiar el Cristo Redentor, la Laguna, el Pan de Azúcar y más.",
                            "Una importante manifestación cultural brasileña, presentada por quienes la mantienen viva.",
                            "Un momento para fotos, contemplación e historias sobre Rocinha y São Conrado.",
                            "Vives el momento. Nosotros lo registramos cuando es posible.",
                            "Visita un estudio de un residente y artista local de graffiti.",
                            "Pasa por la cancha local, con posibilidad de participar cuando esté disponible.",
                            "Conoce la Curva do S y escucha historias y curiosidades de la zona.",
                            "Una calle muy transitada, ligada a la cultura y eventos locales.",
                            "Al final, conoce otras experiencias disponibles de WL Favela Tour.",
                          ][i]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="gallery section-pad">
          <div className="section-heading reveal">
            <div>
              <div className="section-label">{l.labels.gallery}</div>
              <h2 className="display-title compact">{t.gallery}</h2>
            </div>
          </div>
          <div className="gallery-grid">
            {gallery.map((src, i) => (
              <figure
                key={src}
                className={`gallery-item gallery-${i + 1} reveal`}
                style={{ transitionDelay: revealDelays[i % revealDelays.length] }}
              >
                <img src={src} alt={l.gallery[i]} loading="lazy" />
              </figure>
            ))}
          </div>
        </section>
        <section className="why section-pad">
          <div className="section-label reveal">{t.why}</div>
          <div className="why-grid">
            {l.why.map((item, i) => (
              <div
                key={item}
                className="why-item reveal"
                style={{ transitionDelay: revealDelays[i] }}
              >
                <h3>{item}</h3>
              </div>
            ))}
          </div>
        </section>
        <section
          className="other section-pad"
          id="other"
          data-testid="other-experiences-section"
        >
          <div className="reveal">
            <div className="section-label">{t.otherKicker}</div>
            <h2 className="display-title">
              {t.otherTitle.split("\n").map((x) => (
                <span key={x}>{x}</span>
              ))}
            </h2>
          </div>
          <div className="experience-list">
            {l.experiences.map((item, i) => (
              <div
                key={item}
                className="experience-row reveal"
                style={{ transitionDelay: revealDelays[i] }}
              >
                {i === 0 ? (
                  <button
                    className="media-title-button"
                    type="button"
                    onClick={(event) =>
                      openMedia(trailGallery, item, event.currentTarget)
                    }
                    aria-label={`${l.openGalleryLabel}: ${item}`}
                    data-testid="trail-gallery-trigger"
                  >
                    <h3>{item}</h3>
                  </button>
                ) : (
                  <h3>{item}</h3>
                )}
                <p>{l.other[i]}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="social-proof section-pad" id="depoimentos">
          <div className="social-card">
            <div className="section-label">{l.labels.testimonials}</div>
            <h2 className="display-title">{t.testimonials}</h2>
            <div className="voice-grid">
              {voiceTestimonials.map((voice) => (
                <article key={voice.video} className="voice-card">
                  <button
                    type="button"
                    className="voice-open"
                    aria-label={`${l.watchVideoLabel}: ${voice.author[language]}`}
                    onClick={(event) =>
                      openMedia(
                        { type: "video", src: voice.video, sound: true },
                        voice.author[language],
                        event.currentTarget,
                      )
                    }
                  >
                    <img
                      src={voice.poster}
                      alt=""
                      width={540}
                      height={960}
                      loading="lazy"
                    />
                    <span className="voice-play" aria-hidden="true">
                      <Play size={20} />
                    </span>
                  </button>
                  <div>
                    <blockquote className="voice-quote" lang={voice.lang}>
                      {voice.quote}
                    </blockquote>
                    {voice.translation[language] && (
                      <p className="testimonial-translation">
                        {voice.translation[language]}
                      </p>
                    )}
                    <cite className="testimonial-author">
                      {voice.author[language]}
                    </cite>
                  </div>
                </article>
              ))}
            </div>
            <div className="testimonial-grid">
              {testimonials.map((testimonial, index) => (
                <figure key={index} className="testimonial-item">
                  <div className="testimonial-print">
                    <button
                      type="button"
                      className="testimonial-open"
                      onClick={(event) =>
                        openMedia(
                          { type: "image", src: testimonial.src },
                          `${l.testimonialAlt}${testimonial.instagram ? ` ${testimonial.instagram}` : ""}`,
                          event.currentTarget,
                        )
                      }
                    >
                      <img
                        src={testimonial.src}
                        alt={`${l.testimonialAlt}${testimonial.instagram ? ` ${testimonial.instagram}` : ""}`}
                        loading="lazy"
                      />
                    </button>
                    {testimonial.instagram && (
                      <div className="testimonial-handle">
                        <a
                          href={testimonial.profile}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Instagram size={18} />
                          &nbsp;{testimonial.instagram}
                        </a>
                      </div>
                    )}
                  </div>
                  <blockquote
                    className="testimonial-text"
                    lang={testimonial.lang}
                  >
                    {testimonial.quote}
                  </blockquote>
                  {testimonial.translation[language] && (
                    <p className="testimonial-translation">
                      {testimonial.translation[language]}
                    </p>
                  )}
                  <cite className="testimonial-author">
                    {testimonial.author[language]}
                  </cite>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <section
          className="instagram section-pad"
          id="instagram"
          data-testid="instagram-section"
        >
          <div className="instagram-visual">
            <div className="qr-frame">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&color=080907&bgcolor=E8A521&data=https%3A%2F%2Fwww.instagram.com%2Fwlfavelatour%2F"
                alt={l.qrAlt}
                loading="lazy"
              />
              <span>SCAN / FOLLOW</span>
            </div>
            <Instagram size={28} />
          </div>
          <div className="instagram-copy">
            <div className="section-label">{l.labels.instagram}</div>
            <h2 className="display-title">{t.follow}</h2>
            <p className="lead-copy">{t.followBody}</p>
            <a
              className="handle"
              href={C.instagram}
              target="_blank"
              rel="noreferrer"
              data-testid="instagram-handle-link"
              onClick={() => track("instagram_click", "instagram-section")}
            >
              <Instagram size={18} /> @wlfavelatour <ArrowUpRight size={18} />
            </a>
            <p className="micro qr-text">{l.scan}</p>
          </div>
        </section>
        {!post && (
          <section className="faq section-pad" id="faq" data-testid="faq-section">
            <div className="section-label">{l.labels.faq}</div>
            <div className="faq-list">
              {l.faq.map((item, i) => (
                <details
                  key={item.q}
                  className="faq-item reveal"
                  style={{ transitionDelay: revealDelays[i % revealDelays.length] }}
                >
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}
        <section
          className="final-cta section-pad"
          id="contact"
          data-testid="final-cta-section"
        >
          <div className="final-watermark">WL</div>
          <div className="section-label">{l.labels.contact}</div>
          <h2 className="display-title">
            {t.final.split("\n").map((x) => (
              <span key={x}>{x}</span>
            ))}
          </h2>
          <p className="lead-copy">{t.finalBody}</p>
          <BookingForm
            key={language}
            language={language}
            action={C.whatsapp}
            onSend={() => whatsapp("booking")}
          />
          <div className="hero-actions">
            <LinkCTA
              href={whatsappLink}
              type="ghost"
              testid="final-question-button"
              onClick={() => whatsapp("final")}
            >
              {t.ask}
            </LinkCTA>
          </div>
        </section>
        {post && (
          <Article post={post} language={language} html={articleHtml}>
            <LinkCTA
              href={whatsappLink}
              testid="post-whatsapp-button"
              onClick={() => whatsapp("post")}
            >
              {t.primary}
            </LinkCTA>
          </Article>
        )}
        <BlogList language={language} currentId={post?.id} />
      </main>
      {activeMedia && (
        <MediaPopup media={activeMedia} onClose={closeMedia} labels={l.mediaPopup} />
      )}
      <footer className="footer">
        <a className="brand" href="#top" data-testid="footer-brand">
          <span className="brand-mark">WL</span>
          <span>
            FAVELA
            <br />
            <b>TOUR</b>
          </span>
        </a>
        <p>
          {l.footerLead[0]}
          <br />
          {l.footerLead[1]}
        </p>
        <div className="footer-contact">
          <a
            href={C.instagram}
            target="_blank"
            rel="noreferrer"
            data-testid="footer-instagram-link"
            onClick={() => track("instagram_click", "footer")}
          >
            Instagram @wlfavelatour
          </a>
          <a
            href={C.facebook}
            target="_blank"
            rel="noreferrer"
            data-testid="footer-facebook-link"
            onClick={() => track("facebook_click", "footer")}
          >
            Facebook WL Favela Tour
          </a>
          <a
            href={whatsappLink}
            data-testid="footer-whatsapp-link"
            onClick={() => whatsapp("footer")}
          >
            +55 21 99555-0707
          </a>
        </div>
        <div className="footer-note">
          <div className="footer-links">
            <a href={l.labels.tourHref} data-testid="footer-tour-link">{l.labels.tour}</a>
            <a href="/fr/visite-favela-rocinha" hrefLang="fr" lang="fr">Français</a>
            <a href="/de/favela-tour-rocinha" hrefLang="de" lang="de">Deutsch</a>
            <a href="/it/tour-guidato-favela-rocinha" hrefLang="it" lang="it">Italiano</a>
            <a href="/about">{l.labels.about}</a>
            <a href="/contact">{l.labels.contactPage}</a>
            <a href="/privacy">{l.labels.privacy}</a>
          </div>
          {l.footerNote}
          <br />
          <span>© WL FAVELA TOUR · RIO DE JANEIRO, BRASIL</span>
          <br />
          <a
            href="https://www.xdouglas.com.br"
            target="_blank"
            rel="noreferrer"
            className="footer-credit"
            data-testid="footer-credit-link"
          >
            <strong>{l.footerCredit}</strong>
          </a>
        </div>
      </footer>
      <div className="social-float">
        <a
          className="social-float-button social-float-instagram"
          href={C.instagram}
          target="_blank"
          rel="noreferrer"
          aria-label={l.ariaInstagram}
          data-testid="floating-instagram-button"
          onClick={() => track("instagram_click", "floating")}
        >
          <Instagram size={22} strokeWidth={2} />
        </a>
        <a
          className="social-float-button social-float-whatsapp"
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          aria-label={l.aria}
          data-testid="floating-whatsapp-button"
          onClick={() => whatsapp("floating")}
        >
          <WhatsAppIcon />
        </a>
      </div>
    </div>
  );
}

export default App;
