import type { ShelvedGame } from '@melee/protocol/game'
import type { Locale } from '@melee/protocol/locale'

/**
 * A page served as its own document, one per language. Rooms are not here and
 * never will be: both are served `noindex`, they last one evening, and
 * there is no copy to write for a URL nobody reaches from outside the room.
 */
export type IndexedPage =
  | 'assistant'
  | 'credits'
  | 'home'
  | 'legal'
  | ShelvedGame

export type PageHead = {
  /**
   * The search snippet, and the line a link unfurls with in a group chat. At
   * most 155 characters: a search result cuts the rest.
   */
  description: string
  /** The browser tab, the search result, the unfurl. At most 60 characters, for the same reason. */
  title: string
}

/**
 * The one place a user-visible string lives outside the dictionary, and the
 * exception `.claude/rules/i18n.md` already carved for the document head: this
 * copy is read by somebody with no room in front of them, so it says what the
 * product is where the screen says what to do next. On the home page the screen
 * says `Mêlée` and `A shelf of games for the whole evening.`, and neither is a search result.
 *
 * Read twice. Each page renders its title as `<title>`, which the build-time
 * prerender lifts into the head of every document beside the description it
 * writes itself, and React keeps in the tab after an in-app navigation. Typed over
 * `ShelvedGame`, so putting a game on the shelf stops compiling here until every
 * language can introduce it to a stranger.
 */
export const PAGE_HEADS: Record<Locale, Record<IndexedPage, PageHead>> = {
  en: {
    assistant: {
      description:
        'Connect Claude or another AI assistant to Mêlée in three steps, describe your table in your own words and open the line-up it builds, ready to play.',
      title: 'Plan with an assistant — Mêlée'
    },
    atlas: {
      description:
        'A map game for the whole table: drop a pin on the map from your own screen, or name the place it lights up. Paid by the kilometre. No install, no account.',
      title: 'Atlas — Mêlée'
    },
    blacksquare: {
      description:
        'A theme hides up to nine answers, the less obvious paying more, and one black word costs you the round. Scan the QR code and play, no install, no account.',
      title: 'Black square — Mêlée'
    },
    blindtest: {
      description:
        'A blind test for the whole table: one screen plays the track, everyone buzzes from their own. First to name title and artist wins. No install, no account.',
      title: 'Blind test — Mêlée'
    },
    buzzer: {
      description:
        'An online buzzer for the whole table: bring the charade or the paper quiz, and the server stamps every buzz to say who was first. No install, no account.',
      title: 'Buzzer — Mêlée'
    },
    challenge: {
      description:
        'Challenges played at the table, away from the screens: the big screen shows the challenge, the host names the top three, and the points join the standings.',
      title: 'Challenge — Mêlée'
    },
    credits: {
      description:
        "Where Mêlée's question banks come from, what was changed to bundle them, and the licence the assembled bank is shared under.",
      title: 'Credits — Mêlée'
    },
    estimate: {
      description:
        'A number-guessing party game: how many people live in Japan, how high is Mont Blanc? Everyone types a guess, the closest score. No install, no account.',
      title: 'Close enough — Mêlée'
    },
    fiveclues: {
      description:
        'Guess the country from five clues, vaguest first: its size, region, outline, cities, then flag and capital. The sooner you find it, the more it pays.',
      title: 'Five clues — Mêlée'
    },
    higherlower: {
      description:
        'Higher or lower: two cities, two rivers, two mountains, which is bigger? Five pairs on your screen, every number at the reveal. No install, no account.',
      title: 'Higher or lower — Mêlée'
    },
    home: {
      description:
        'Party games for the whole table: blind test, quiz, categories, map, timeline and more. One screen hosts, everyone joins by QR code. No install, no account.',
      title: 'Mêlée — party games for one screen and the whole table'
    },
    innerclock: {
      description:
        'Count the seconds in your head: the big screen gives a number, every screen goes still, you press once. Closest to the count wins. No install, no account.',
      title: 'Inner clock — Mêlée'
    },
    legal: {
      description:
        'Who publishes Mêlée, what it keeps about the people who play and for how long, which services receive what, and how to refuse audience measurement.',
      title: 'Legal notice and privacy — Mêlée'
    },
    lights: {
      description:
        'A reflex game: nine lights on your screen, one lit at a time. Hit as many as you can in twenty seconds and mind the trap. No install, no account.',
      title: 'Lights — Mêlée'
    },
    longestword: {
      description:
        'A word game: nine letters, one clock, and everyone makes the longest word they can. The table sees each length, never the word. No install, no account.',
      title: 'Longest word — Mêlée'
    },
    makenumber: {
      description:
        'A numbers game: six tiles and a target. Add, subtract, multiply and divide your way as close as you can, and the reveal shows the shortest solution.',
      title: 'Make the number — Mêlée'
    },
    matchsticks: {
      description:
        'Matchstick puzzles: move one match to fix a false equation or make the biggest number, right on your own screen. Every puzzle has an answer.',
      title: 'Matchsticks — Mêlée'
    },
    mostlikely: {
      description:
        'Who is most likely to talk to their plants? A line goes up, everyone votes for someone at the table, and the reveal shows who voted for whom. No install.',
      title: 'Most likely — Mêlée'
    },
    mysteryword: {
      description:
        'Find the hidden word in six tries from its first letter and length, each try marked letter by letter. The table sees the colours, never the letters.',
      title: 'Mystery word — Mêlée'
    },
    pairsbrawl: {
      description:
        'A memory game for the whole table: one board of cards, everyone turning them over at once. Two matching cards win the pair. No install, no account.',
      title: 'Pairs — Mêlée'
    },
    petitbac: {
      description:
        'Categories, the party game: a letter comes up and everyone fills the same sheet, a country, an animal, a name. A word nobody else wrote pays double.',
      title: 'Categories — Mêlée'
    },
    puzzles: {
      description:
        'Three puzzles a round on your own screen, easy to hard: slide, turn, fit. One minute to get as far as you can. Scan the QR code, no account.',
      title: 'Puzzles — Mêlée'
    },
    quiz: {
      description:
        'A party quiz for the whole table: thousands of questions across nine subjects, answered at once on every screen. Scan the QR code, no install, no account.',
      title: 'Quiz — Mêlée'
    },
    reflex: {
      description:
        'A reaction game: the screen changes colour, first to press wins. Each device times the flip itself, so Wi-Fi lag never counts. Going early costs the round.',
      title: 'Reflex — Mêlée'
    },
    rush: {
      description:
        'A nerve game: the pot climbs on every screen, take it before it bursts, and do not be the last one in. Scan the QR code and play, no account.',
      title: 'The rush — Mêlée'
    },
    scale: {
      description:
        'Give a drawing its true size beside another one, with a finger on your own screen. The closer you get, the more you score. No install, no account.',
      title: 'To scale — Mêlée'
    },
    slate: {
      description:
        'Numbered things to guess and a private answer sheet on every screen, so nobody copies the loudest voice. The host marks each answer on the big screen.',
      title: 'Slate — Mêlée'
    },
    swatch: {
      description:
        'A colour memory game: a colour shows for a few seconds, then everyone rebuilds it on their own screen. The closer, the more it pays. No install.',
      title: 'Shades — Mêlée'
    },
    thinkalike: {
      description:
        'A prompt like “a red fruit” goes up and everyone writes one word. Each answer scores for every other player who wrote the same. No install, no account.',
      title: 'Great minds — Mêlée'
    },
    timeline: {
      description:
        'A timeline game: five events, from the Moon landing to the first iPhone, to put in order on your own screen. The years come out at the reveal. No install.',
      title: 'Before & after — Mêlée'
    },
    trails: {
      description:
        'Steer your line across one shared board and touch nothing: the last one on the track wins. Two buttons on your own screen. No install, no account.',
      title: 'Trails — Mêlée'
    }
  },
  fr: {
    assistant: {
      description:
        'Branchez Claude ou un autre assistant IA sur Mêlée en trois étapes, décrivez la table avec vos mots et ouvrez la partie qu’il compose, prête à jouer.',
      title: 'Préparer avec un assistant — Mêlée'
    },
    atlas: {
      description:
        'Un jeu de géographie : posez votre pion sur la carte depuis votre écran, ou nommez le lieu qui s’allume. Chaque kilomètre d’écart coûte. Sans compte.',
      title: 'Atlas — Mêlée'
    },
    blacksquare: {
      description:
        'Un thème cache jusqu’à neuf réponses, les moins évidentes rapportent le plus, et un mot noir fait perdre la manche. Sans installation ni compte.',
      title: 'Case noire — Mêlée'
    },
    blindtest: {
      description:
        'Un blind test pour toute la table : un écran joue le morceau, chacun buzze depuis le sien. Le premier à trouver titre et artiste marque. Sans compte.',
      title: 'Blind test — Mêlée'
    },
    buzzer: {
      description:
        'Un buzzer en ligne pour toute la table : apportez la charade ou le quiz sur papier, le serveur horodate chaque buzz et désigne le premier. Sans compte.',
      title: 'Buzzer — Mêlée'
    },
    challenge: {
      description:
        'Des défis joués à table, loin des écrans : le grand écran affiche le défi, l’hôte désigne les trois premiers et les points rejoignent le classement.',
      title: 'Défi — Mêlée'
    },
    credits: {
      description:
        "D'où viennent les banques de questions de Mêlée, ce qui a été modifié pour les embarquer, et sous quelle licence la banque assemblée est partagée.",
      title: 'Crédits — Mêlée'
    },
    estimate: {
      description:
        'Un jeu d’estimation : combien d’habitants au Japon, quelle altitude pour le mont Blanc ? Chacun tape son chiffre, les plus proches marquent. Sans compte.',
      title: 'Le juste chiffre — Mêlée'
    },
    fiveclues: {
      description:
        'Devinez le pays en cinq indices, du plus vague au plus évident : taille, région, silhouette, villes, puis drapeau. Plus vous trouvez tôt, plus ça rapporte.',
      title: 'Cinq indices — Mêlée'
    },
    higherlower: {
      description:
        'Plus ou moins : deux villes, deux fleuves, deux sommets, lequel l’emporte ? Cinq paires sur votre écran, tous les chiffres au dévoilement. Sans compte.',
      title: 'Plus ou moins — Mêlée'
    },
    home: {
      description:
        'Jeux de soirée à plusieurs : blind test, quiz, Petit Bac, carte, frise et bien d’autres. Un écran mène le jeu, chacun rejoint par QR code. Sans compte.',
      title: 'Mêlée — des jeux à plusieurs pour un écran et toute la table'
    },
    innerclock: {
      description:
        'Comptez les secondes dans votre tête : le grand écran donne un nombre, les écrans se figent, chacun appuie une fois. Le plus proche gagne. Sans compte.',
      title: 'Horloge interne — Mêlée'
    },
    legal: {
      description:
        'Qui publie Mêlée, ce qui est gardé sur les joueurs et pour combien de temps, quels services reçoivent quoi, et comment refuser la mesure d’audience.',
      title: 'Mentions légales et confidentialité — Mêlée'
    },
    lights: {
      description:
        'Un jeu de réflexes : neuf lumières sur votre écran, une seule allumée à la fois. Touchez-en le plus possible en vingt secondes, gare au piège. Sans compte.',
      title: 'Lumières — Mêlée'
    },
    longestword: {
      description:
        'Le mot le plus long : neuf lettres, un sablier, et chacun forme le plus long mot possible. La table voit les longueurs, jamais les mots. Sans compte.',
      title: 'Mot le plus long — Mêlée'
    },
    makenumber: {
      description:
        'Le compte est bon : six plaques, un nombre à atteindre et les quatre opérations pour s’en approcher. Le dévoilement montre la solution la plus courte.',
      title: 'Le compte est bon — Mêlée'
    },
    matchsticks: {
      description:
        'Des énigmes d’allumettes : déplacez une seule allumette pour corriger une égalité fausse ou obtenir le plus grand nombre. Chaque énigme a sa solution.',
      title: 'Allumettes — Mêlée'
    },
    mostlikely: {
      description:
        'Qui a le plus de chances de parler à ses plantes ? Une phrase s’affiche, chacun vote pour quelqu’un de la table, le dévoilement montre qui a voté pour qui.',
      title: 'Qui de nous ? — Mêlée'
    },
    mysteryword: {
      description:
        'Trouvez le mot caché en six essais, avec sa première lettre et sa longueur. La table voit les grilles en couleurs, jamais les lettres. Sans compte.',
      title: 'Mot mystère — Mêlée'
    },
    pairsbrawl: {
      description:
        'Un jeu de mémoire pour toute la table : un seul plateau de cartes, tout le monde retourne en même temps. Deux pareilles, la paire est à vous. Sans compte.',
      title: 'Paires — Mêlée'
    },
    petitbac: {
      description:
        'Le Petit Bac en ligne : une lettre tombe, chacun remplit la grille sur son écran, la table vote, et un mot que personne d’autre n’a écrit rapporte double.',
      title: 'Petit Bac — Mêlée'
    },
    puzzles: {
      description:
        'Trois casse-tête par manche sur votre écran, du plus simple au plus dur : glisser, tourner, caser. Une minute pour aller le plus loin. Sans compte.',
      title: 'Casse-tête — Mêlée'
    },
    quiz: {
      description:
        'Un quiz pour toute la table : des milliers de questions sur neuf thèmes, chacun répond depuis son écran. Scannez le QR code, sans installation ni compte.',
      title: 'Quiz — Mêlée'
    },
    reflex: {
      description:
        'Un jeu de réflexes : l’écran change de couleur, le plus rapide gagne. Chaque appareil chronomètre seul, le Wi-Fi ne compte pas. Trop tôt, c’est perdu.',
      title: 'Réflexe — Mêlée'
    },
    rush: {
      description:
        'Un jeu de nerfs : la cagnotte monte sur tous les écrans, prenez-la avant qu’elle éclate, et ne soyez pas le dernier dedans. Sans compte.',
      title: 'La ruée — Mêlée'
    },
    scale: {
      description:
        'Redonnez à un dessin sa vraie taille à côté d’un autre, du doigt sur votre écran. Plus vous êtes près, plus vous gagnez. Sans installation, sans compte.',
      title: 'À l’échelle — Mêlée'
    },
    slate: {
      description:
        'Des choses numérotées à deviner et une feuille de réponses privée sur chaque écran : personne ne copie. L’hôte corrige chaque numéro sur le grand écran.',
      title: "L'Ardoise — Mêlée"
    },
    swatch: {
      description:
        'Un jeu de couleurs : une teinte s’affiche quelques secondes, puis chacun la refait de mémoire. Plus c’est proche, plus ça rapporte. Sans compte.',
      title: 'Nuancier — Mêlée'
    },
    thinkalike: {
      description:
        'Une consigne, un fruit rouge par exemple, et chacun écrit un mot. Chaque réponse rapporte autant que d’autres l’ont écrite aussi. Sans compte.',
      title: 'Pense comme la table — Mêlée'
    },
    timeline: {
      description:
        'Une frise chronologique à remettre dans l’ordre : cinq événements, des premiers pas sur la Lune au premier iPhone. Les années tombent au dévoilement.',
      title: 'Frise chronologique — Mêlée'
    },
    trails: {
      description:
        'Dirigez votre ligne sur un plateau commun sans rien toucher : le dernier en piste gagne. Deux boutons sur votre écran. Sans installation, sans compte.',
      title: 'Sillages — Mêlée'
    }
  },
  pt: {
    assistant: {
      description:
        'Liga o Claude ou outro assistente de IA ao Mêlée em três passos, descreve a mesa por palavras tuas e abre a partida que ele monta, pronta a jogar.',
      title: 'Preparar com um assistente — Mêlée'
    },
    atlas: {
      description:
        'Um jogo de geografia: põe o teu peão no mapa, no teu ecrã, ou diz que lugar se acende. Cada quilómetro de erro custa pontos. Sem instalar nada, sem conta.',
      title: 'Atlas — Mêlée'
    },
    blacksquare: {
      description:
        'Um tema esconde até nove respostas, as menos óbvias valem mais, e uma palavra negra faz perder a ronda. Lê o código QR, sem instalar nada, sem conta.',
      title: 'Casa negra — Mêlée'
    },
    blindtest: {
      description:
        'Adivinha a música com a mesa inteira: um ecrã toca a canção e cada um carrega na campainha no seu. Quem disser título e artista primeiro pontua. Sem conta.',
      title: 'Adivinha a música — Mêlée'
    },
    buzzer: {
      description:
        'Uma campainha online para a mesa inteira: traz a charada ou o quiz em papel, e o servidor marca cada toque para decidir quem foi primeiro. Sem conta.',
      title: 'Campainha — Mêlée'
    },
    challenge: {
      description:
        'Desafios jogados à mesa, longe dos ecrãs: o ecrã grande mostra o desafio, o anfitrião escolhe os três primeiros e os pontos entram na classificação.',
      title: 'Desafio — Mêlée'
    },
    credits: {
      description:
        'De onde vêm os bancos de perguntas do Mêlée, o que foi alterado para os incluir e a licença sob a qual o banco reunido é partilhado.',
      title: 'Créditos — Mêlée'
    },
    estimate: {
      description:
        'Um jogo de estimativas: quantas pessoas vivem no Japão, que altura tem o Monte Branco? Cada um escreve um número e os mais próximos pontuam. Sem conta.',
      title: 'O número certo — Mêlée'
    },
    fiveclues: {
      description:
        'Adivinha o país em cinco pistas, da mais vaga à mais óbvia: tamanho, região, silhueta, cidades, depois a bandeira e a capital. Quanto mais cedo, mais vale.',
      title: 'Cinco pistas — Mêlée'
    },
    higherlower: {
      description:
        'Mais ou menos: duas cidades, dois rios, duas montanhas, qual ganha? Cinco pares no teu ecrã e todos os números na revelação. Sem instalar nada, sem conta.',
      title: 'Mais ou menos — Mêlée'
    },
    home: {
      description:
        'Jogos de grupo para a mesa inteira: adivinha a música, quiz, Stop, mapa, linha do tempo e muito mais. Um ecrã conduz o jogo, todos entram pelo código QR.',
      title: 'Mêlée — jogos de grupo para um ecrã e a mesa inteira'
    },
    innerclock: {
      description:
        'Conta os segundos de cabeça: o ecrã grande dá um número, todos os ecrãs ficam parados e cada um carrega uma vez. Quem ficar mais perto ganha. Sem conta.',
      title: 'Relógio interno — Mêlée'
    },
    legal: {
      description:
        'Quem publica o Mêlée, o que guarda sobre quem joga e durante quanto tempo, que serviços recebem o quê e como recusar a medição de audiência.',
      title: 'Aviso legal e privacidade — Mêlée'
    },
    lights: {
      description:
        'Um jogo de reflexos: nove luzes no teu ecrã, só uma acesa de cada vez. Toca em quantas conseguires em vinte segundos e foge da armadilha. Sem conta.',
      title: 'Luzes — Mêlée'
    },
    longestword: {
      description:
        'Palavra mais longa: nove letras, um relógio, e cada um forma a palavra mais longa que conseguir. A mesa vê os tamanhos, nunca as palavras. Sem conta.',
      title: 'Palavra mais longa — Mêlée'
    },
    makenumber: {
      description:
        'Conta certa: seis números, um alvo e as quatro operações para lá chegar o mais perto possível. A revelação mostra a solução mais curta. Sem instalar nada.',
      title: 'Conta certa — Mêlée'
    },
    matchsticks: {
      description:
        'Enigmas de fósforos: mexe um só fósforo para corrigir uma igualdade falsa ou formar o maior número, no teu ecrã. Todos os enigmas têm resposta.',
      title: 'Fósforos — Mêlée'
    },
    mostlikely: {
      description:
        'Quem é mais capaz de falar com as plantas? Aparece uma frase, cada um vota numa pessoa da mesa e a revelação mostra quem votou em quem. Sem instalar nada.',
      title: 'Quem de nós? — Mêlée'
    },
    mysteryword: {
      description:
        'Descobre a palavra escondida em seis tentativas, a partir da primeira letra e do tamanho. A mesa vê as grelhas a cores, nunca as letras. Sem instalar nada.',
      title: 'Palavra mistério — Mêlée'
    },
    pairsbrawl: {
      description:
        'Um jogo de memória para toda a mesa: um só tabuleiro de cartas, todos a virá-las ao mesmo tempo. Duas iguais, o par é teu. Sem instalação, sem conta.',
      title: 'Pares — Mêlée'
    },
    petitbac: {
      description:
        'Stop, o jogo das categorias: sai uma letra, cada um preenche a folha no seu ecrã, a mesa vota, e uma palavra que mais ninguém escreveu vale o dobro.',
      title: 'Stop — Mêlée'
    },
    puzzles: {
      description:
        'Três quebra-cabeças por ronda no teu ecrã, do mais fácil ao mais difícil: deslizar, rodar, encaixar. Um minuto para ir o mais longe. Sem conta.',
      title: 'Quebra-cabeças — Mêlée'
    },
    quiz: {
      description:
        'Um quiz para a mesa inteira: milhares de perguntas sobre nove temas, cada um responde no seu ecrã. Lê o código QR e joga, sem instalar nada, sem conta.',
      title: 'Quiz — Mêlée'
    },
    reflex: {
      description:
        'Um jogo de reflexos: o ecrã muda de cor e o primeiro a carregar ganha. Cada aparelho cronometra sozinho, o Wi-Fi não conta. Quem parte antes perde a ronda.',
      title: 'Reflexo — Mêlée'
    },
    rush: {
      description:
        'Um jogo de nervos: o pote sobe em todos os ecrãs, leva-o antes que rebente, e não sejas o último lá dentro. Lê o código QR e joga, sem conta.',
      title: 'A corrida — Mêlée'
    },
    scale: {
      description:
        'Devolve a um desenho o seu verdadeiro tamanho ao lado de outro, com o dedo no teu ecrã. Quanto mais perto, mais ganhas. Sem instalação, sem conta.',
      title: 'À escala — Mêlée'
    },
    slate: {
      description:
        'Coisas numeradas para adivinhar e uma folha de respostas privada em cada ecrã: ninguém copia. O anfitrião corrige número a número no ecrã grande.',
      title: 'A Ardósia — Mêlée'
    },
    swatch: {
      description:
        'Um jogo de memória de cores: uma cor aparece uns segundos e cada um refá-la no seu ecrã. Quanto mais perto, mais pontos. Lê o código QR, sem instalar nada.',
      title: 'Tons — Mêlée'
    },
    thinkalike: {
      description:
        'Aparece um tema, uma fruta vermelha por exemplo, e cada um escreve uma palavra. Quantos mais escreverem o mesmo, mais vale. Sem instalar nada, sem conta.',
      title: 'Pensa como a mesa — Mêlée'
    },
    timeline: {
      description:
        'Cinco acontecimentos para pôr por ordem no teu ecrã, da chegada à Lua ao primeiro iPhone. Os anos só saem na revelação. Lê o código QR, sem instalar nada.',
      title: 'Linha do tempo — Mêlée'
    },
    trails: {
      description:
        'Conduz a tua linha num tabuleiro comum sem tocar em nada: o último em pista ganha. Dois botões no teu ecrã. Sem instalação, sem conta.',
      title: 'Rastos — Mêlée'
    }
  }
}

/**
 * One share image serves every language: it carries the mark and each game's
 * glyph and no words, because the link preview already prints the page's
 * title and description beside it in the page's language.
 */
export const SHARE_IMAGE_PATH = '/og.png'

export const IMAGE_ALTS: Record<Locale, string> = {
  en: 'The Mêlée logo beside the icon of every game it plays, each in its own colour.',
  fr: 'Le logo Mêlée à côté de l’icône de chacun de ses jeux, chacun dans sa couleur.',
  pt: 'O logótipo Mêlée ao lado do ícone de cada um dos seus jogos, cada um na sua cor.'
}

/**
 * `og:locale` is specified as a POSIX-style tag with an underscore, not the
 * BCP-47 one `I18nProvider` hands react-aria. A crawler reading `en-US` here
 * treats the property as absent.
 */
export const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  pt: 'pt_PT'
}
