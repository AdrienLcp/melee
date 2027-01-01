import { defineDictionary, defineTranslation } from '@adrienlcp/i18n'

import { COUNTRY_NAMES_FR } from '@melee/core/countries/country-names-fr'

/**
 * French typography puts a non-breaking space before `?`, `!` and `:`. Writing
 * it as \u00a0 keeps it visible to whoever edits this file, and survives an
 * editor that strips invisible characters.
 *
 * French counts 0 as singular. Every `one` form below therefore covers both 0
 * and 1, which is the whole reason these keys carry plural forms rather than a
 * word chosen at the call site.
 */
export const FR_DICTIONARY = defineDictionary({
  /** The back office at `/admin`: live rooms and error reports, read by the site's owner alone. */
  admin: {
    ago: {
      days: defineTranslation('{when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'day' } }
      }),
      hours: defineTranslation('{when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'hour' } }
      }),
      minutes: defineTranslation('{when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'minute' } }
      })
    },
    banks: {
      left: defineTranslation('{left:plural}', {
        plural: {
          left: {
            one: '{?} restante sur {size:number}',
            other: '{?} restantes sur {size:number}'
          }
        }
      }),
      tip: defineTranslation(
        '{rubric} : {served:plural} sur la période, sur {size:number} dans la banque.',
        {
          plural: {
            served: {
              one: '{?} question servie',
              other: '{?} questions servies'
            }
          }
        }
      ),
      title: 'Banques',
      titleTip:
        'Questions de chaque rubrique servies sur la période, contre ce que la banque en contient.'
    },
    days: {
      before: 'Les {period} d’avant',
      now: 'Ces {period}',
      tip: defineTranslation(
        '{day} · {rounds:plural} · {tables:plural} · {before:plural} le {beforeDay}',
        {
          plural: {
            before: { one: '{?} manche', other: '{?} manches' },
            rounds: { one: '{?} manche', other: '{?} manches' },
            tables: { one: '{?} table', other: '{?} tables' }
          }
        }
      ),
      tipByMonth: defineTranslation(
        '{month} · {rounds:plural} · {tables:plural} · {before:plural} un an plus tôt',
        {
          plural: {
            before: { one: '{?} manche', other: '{?} manches' },
            rounds: { one: '{?} manche', other: '{?} manches' },
            tables: { one: '{?} table', other: '{?} tables' }
          }
        }
      ),
      title: 'Manches par jour',
      titleByMonth: 'Manches par mois'
    },
    detail: {
      close: 'Retour à la liste',
      context: 'Contexte',
      copyCommand: 'Copier la commande',
      delete: 'Supprimer',
      deleteFailed: 'La suppression n’est pas passée.',
      failed: 'Impossible de charger ce rapport.',
      frames: 'Derniers messages',
      groups: {
        device: 'Appareil',
        other: 'Le reste',
        versions: 'Versions',
        where: 'Où'
      },
      noFrames: 'Aucun message gardé',
      noStack: 'Aucune pile',
      received: 'Reçu',
      sent: 'Envoyé',
      stack: 'Pile'
    },
    dropped: {
      empty: 'Aucun jeu lâché plus d’une fois sur sept.',
      tip: 'Les jeux qui perdent au moins une manche sur sept avant sa révélation.',
      title: 'Les plus lâchés'
    },
    flagged: {
      clear: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Supprimer', other: 'Supprimer les {?}' }
        }
      }),
      clearFailed: 'Ces signalements n’ont pas été supprimés.',
      empty: 'Aucune question signalée.',
      open: 'Voir la manche du {day} à {time}',
      rounds: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} passage', other: '{?} passages' } }
      }),
      stillOpen: 'Le détail de la manche s’ouvre une fois la table fermée.',
      success: '{share} de réussite',
      title: 'À revoir',
      votes: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} × à revoir', other: '{?} × à revoir' } }
      }),
      votesTip:
        'Joueurs et consoles qui ont touché « Question à revoir » sur sa révélation, toutes manches cumulées.'
    },
    games: {
      dropped: 'Lâchées',
      droppedCell: defineTranslation('{dropped:plural} sur {started:plural}', {
        plural: {
          dropped: { one: '{?} manche lâchée', other: '{?} manches lâchées' },
          started: { one: '{?} commencée', other: '{?} commencées' }
        }
      }),
      droppedTip:
        'Part des manches commencées puis abandonnées avant leur révélation.',
      fewer: 'Moins de jeux',
      game: 'Jeu',
      more: defineTranslation('{count:plural}', {
        plural: { count: { one: 'L’autre jeu', other: 'Les {?} autres jeux' } }
      }),
      rounds: 'Manches',
      roundsCell: defineTranslation(
        '{game} : {rounds:plural}, {before:number} les {period} d’avant',
        {
          plural: {
            rounds: { one: '{?} manche révélée', other: '{?} manches révélées' }
          }
        }
      ),
      roundsTip:
        'Manches révélées sur la période ; le contour en pointillés, les {period} d’avant.',
      success: 'Réussite',
      successCell: defineTranslation('{correct:plural}', {
        plural: {
          correct: {
            one: '{?} bonne réponse sur {answers:number}',
            other: '{?} bonnes réponses sur {answers:number}'
          }
        }
      }),
      successTip: 'Bonnes réponses sur toutes les réponses données.',
      tables: 'Tables',
      tablesCell: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} table a joué ce jeu',
            other: '{?} tables ont joué ce jeu'
          }
        }
      }),
      tablesTip: 'Tables qui ont joué au moins une manche de ce jeu.',
      time: 'Temps',
      timeTip:
        'Temps de réponse : la moyenne du temps médian de chaque manche.',
      title: 'Jeux les plus joués'
    },
    key: {
      label: 'Clé d’administration',
      refused: 'Cette clé n’ouvre rien ici.',
      submit: 'Ouvrir',
      unreachable: 'Le serveur ne répond pas.'
    },
    live: {
      title: 'En direct'
    },
    nav: {
      activity: 'Activité',
      contents: 'Contenus',
      label: 'Vues',
      reports: 'Rapports',
      reportsCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} rapport ces dernières 24 heures',
            other: '{?} rapports ces dernières 24 heures'
          }
        }
      }),
      sessions: 'Sessions'
    },
    ownDevice: {
      label: 'Cet appareil est le mien'
    },
    past: {
      ending: 'Fin',
      endings: {
        abandoned: 'Vidée',
        closed: 'Fermée',
        idle: 'Inactive'
      },
      games: 'Jeux',
      length: 'Durée',
      lengthTip: 'De la première manche à la dernière.',
      rounds: 'Manches',
      seats: 'Places',
      seatsTip: 'Places occupées au plus fort de la table.',
      wall: 'Grand écran',
      yes: 'Oui'
    },
    period: {
      label: 'Période',
      month: '30 jours',
      week: '7 jours',
      year: '12 mois'
    },
    picks: {
      decoy: 'Leurre {n:number}',
      empty: 'Aucune question en QCM jouée sur la période.',
      overTip:
        '{label} : choisie {count:number} fois, plus souvent que la bonne réponse.',
      right: 'Bonne réponse',
      tip: '{label} : choisie {count:number} fois',
      title: 'Propositions'
    },
    reports: {
      any: 'Tous',
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} rapport', other: '{?} rapports' }
        }
      }),
      empty: 'Aucun rapport',
      emptyDetail: 'Élargis la période ou retire un filtre.',
      erase: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Supprimer', other: 'Supprimer les {?}' }
        }
      }),
      eraseFailed: 'Ces rapports n’ont pas été supprimés.',
      filters: {
        browser: 'Navigateur',
        build: 'Version',
        game: 'Jeu',
        kind: 'Type',
        room: 'Code de la table',
        since: 'Depuis'
      },
      more: 'Rapports plus anciens',
      noMessage: 'Aucun message',
      silentClip: 'Extrait muet',
      tables: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} table', other: '{?} tables' }
        }
      }),
      windows: {
        day: '24 heures',
        hour: '1 heure',
        month: '30 jours',
        week: '7 jours'
      }
    },
    rooms: {
      active: 'active {when}',
      closed: 'Fermée',
      empty: 'Aucune table ouverte',
      emptyDetail: 'Cette liste se met à jour toutes les dix secondes.',
      lineUp: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Partie de {?} jeu', other: 'Partie de {?} jeux' }
        }
      }),
      noGame: 'Aucun jeu choisi',
      opened: 'ouverte {when}',
      phases: {
        buzzed: 'Buzz',
        countdown: 'Décompte',
        finished: 'Terminée',
        lobby: 'Salon',
        playing: 'En jeu',
        revealed: 'Réponse'
      },
      round: 'Manche {n:number}',
      roundOf: 'Manche {n:number} sur {total:number}',
      seats: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} place', other: '{?} places' } }
      }),
      walls: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} grand écran', other: '{?} grands écrans' }
        }
      })
    },
    round: {
      answeredTip: 'Places qui ont donné une réponse avant la révélation.',
      choice: 'Proposition {n:number}',
      contentId: 'Contenu',
      correctTip: 'Bonnes réponses, et leur part des réponses données.',
      details: 'Détails',
      dropped: 'Lâchée avant la révélation',
      elsewhere: 'Ailleurs',
      elsewhereCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'justes sur {?} autre table',
            other: 'justes sur {?} autres tables'
          }
        }
      }),
      elsewhereTip:
        'Le même contenu aux autres tables de la période : bonnes réponses sur les réponses.',
      endedAt: 'Révélée à',
      flags: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} signalement',
            other: '{?} signalements'
          }
        }
      }),
      gone: 'Cette manche n’est plus dans la période.',
      medianTip: 'Le temps médian des réponses.',
      noFlags: 'Aucun signalement',
      noLabel: 'Rien de tiré',
      noStakes: 'Pas gardées pour cette manche',
      pay: {
        after: 'Délai',
        cases: 'Cases',
        catchUp: 'rattrapage',
        clockOff: 'sans chrono',
        clockOn: 'chrono payé',
        none: 'Pas de réponse',
        note: 'Chaque siège est reconnu à son pion, jamais à son nom. Points\u00a0: la réponse, puis la part du chrono\u00a0; ★ la marche du haut.',
        paid: 'Points',
        points: 'Aux points',
        seat: 'Siège',
        team: 'Équipe',
        title: 'Paie par siège',
        track: 'Sur plateau',
        verdict: 'Verdict'
      },
      picks: 'Ce que la table a choisi',
      picksNote:
        'Le choix de chacun n’est jamais gardé, seulement combien sur chaque proposition.',
      players: 'Joueurs',
      playersTip: 'Places sur lesquelles la manche s’est ouverte.',
      position: 'Manche {n:number} sur {count:number}, {time}',
      stakeCounts: {
        cash: '{count:number} en cash',
        duo: '{count:number} avec 2 propositions',
        square: '{count:number} avec 4 propositions'
      },
      stakeNames: {
        cash: 'Cash',
        duo: '2 propositions',
        square: '4 propositions'
      },
      stakes: 'Mises',
      steps: 'Manches de cette table',
      table: 'Table de {time}'
    },
    rubrics: {
      cellTip: defineTranslation(
        '{rubric}, {tier} : {share} de bonnes réponses ({answers:plural} sur {rounds:plural}).',
        {
          plural: {
            answers: { one: '{?} réponse', other: '{?} réponses' },
            rounds: { one: '{?} manche', other: '{?} manches' }
          }
        }
      ),
      empty: 'Aucune manche de ce jeu sur la période.',
      game: 'Jeu',
      rubric: 'Rubrique',
      thinTip: defineTranslation(
        '{rubric}, {tier} : {count:plural}, il en faut {min:number} pour un taux fiable.',
        {
          plural: {
            count: {
              one: '{?} manche seulement',
              other: '{?} manches seulement'
            }
          }
        }
      ),
      title: 'Réussite par rubrique'
    },
    search: {
      empty: 'Aucun résultat',
      groups: {
        contents: 'Contenus',
        games: 'Jeux',
        reports: 'Rapports'
      },
      label: 'Chercher',
      placeholder: 'Contenu, jeu, rapport…',
      rounds: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} manche', other: '{?} manches' } }
      })
    },
    sessions: {
      browsers: {
        chrome: 'Chrome',
        edge: 'Edge',
        firefox: 'Firefox',
        opera: 'Opera',
        other: 'Autre navigateur',
        safari: 'Safari',
        'samsung-internet': 'Samsung Internet'
      },
      cityTip:
        'Estimée par Cloudflare d’après la connexion, donc approximative. Effacée 30 jours après la fin de la table.',
      consoles: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} appareil',
            other: '{?} appareils'
          }
        }
      }),
      consoleTip:
        'Numéroté dans l’ordre de sa première table sur la période. Identifiant anonyme {id}, tiré par l’appareil lui-même et gardé 13 mois au plus.',
      device: '{browser} · {system}',
      empty: 'Aucune table jouée sur la période.',
      emptyTables: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} table ouverte sans manche jouée, pas listée.',
            other: '{?} tables ouvertes sans manche jouée, pas listées.'
          }
        }
      }),
      gameTip: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{game}\u00a0: {?} manche',
            other: '{game}\u00a0: {?} manches'
          }
        }
      }),
      mine: 'Mon appareil',
      moreGames: '+{count:number}',
      number: 'Appareil {number:number}',
      open: 'Ouvrir la table de {time}',
      opened: 'Ouverte',
      rounds: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} manche',
            other: '{?} manches'
          }
        }
      }),
      seats: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} joueur au plus',
            other: '{?} joueurs au plus'
          }
        }
      }),
      span: '{from} → {to}',
      statement: {
        games: 'Jeux',
        gamesTip: 'Jeux joués au moins une fois.',
        roundsTip: 'Manches jouées par les tables listées.',
        seats: 'Joueurs au plus',
        seatsTip: 'Le plus de places tenues par une table.',
        sessions: 'Sessions',
        sessionsTip:
          'Les tables d’un même appareil jouées à moins d’une heure d’écart.',
        tablesTip:
          'Tables terminées sur la période avec au moins une manche jouée.'
      },
      systems: {
        android: 'Android',
        chromeos: 'ChromeOS',
        ios: 'iOS',
        linux: 'Linux',
        macos: 'macOS',
        other: 'autre système',
        tizen: 'Tizen',
        webos: 'webOS',
        windows: 'Windows'
      },
      tables: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} table',
            other: '{?} tables'
          }
        }
      }),
      title: 'Qui a joué, et quand',
      unknown: 'Appareil inconnu',
      unknownTip:
        'Ouverte avant que les appareils soient nommés, ou par un appareil qui refuse la mesure d’audience.'
    },
    statement: {
      before: '{value} avant',
      deltaTip: 'Écart avec les {period} d’avant.',
      dropped: {
        label: 'Manches lâchées',
        of: '{part:number} sur {whole:number}',
        tip: 'Manches commencées puis abandonnées avant leur révélation : la table a changé de jeu, fermé ou s’est vidée.'
      },
      length: {
        hours: '{h:number} h {m}',
        hoursFlat: '{h:number} h',
        label: 'Durée d’une table',
        minutes: '{n:number} min',
        tip: 'Durée médiane, de la première manche d’une table à la dernière.'
      },
      rounds: {
        label: 'Manches',
        tip: 'Manches révélées, plus celles abandonnées avant leur révélation, sur la période.'
      },
      seats: {
        label: 'Joueurs par table',
        range: 'médiane · {min:number} à {max:number}',
        tip: 'Places occupées au plus fort de chaque table : la médiane, puis la plus petite et la plus grande table.'
      },
      tables: {
        label: 'Tables',
        tip: 'Tables terminées sur la période avec au moins une manche jouée jusqu’à sa révélation. Les autres sont comptées à part.',
        unplayed: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} ouverte sans jouer',
              other: '{?} ouvertes sans jouer'
            }
          }
        })
      }
    },
    table: {
      answered: 'Ont répondu',
      answeredCell: '{answers:number} / {players:number}',
      answeredColumn: 'Répondu',
      answeredTip: 'Réponses données sur les places de chaque manche.',
      byGame: 'Par jeu',
      clock: 'Minute par minute',
      closedAt: 'terminée à {time}',
      content: 'Contenu',
      correct: 'Justes',
      doors: {
        game: 'Ouverte depuis un jeu',
        lineUp: 'Une partie composée',
        lobby: 'Ouverte depuis l’accueil',
        readyMade: 'Une partie toute prête'
      },
      dropped: 'Lâchée',
      droppedCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} lâchée',
            other: '{?} lâchées'
          }
        }
      }),
      fewer: 'Moins de manches',
      median: 'Médiane',
      mode: 'Mode',
      more: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Une manche de plus',
            other: '{?} manches de plus'
          }
        }
      }),
      noRounds: 'Aucune manche jouée.',
      noWall: 'Sans grand écran',
      openRound: 'Ouvrir la manche de {time}',
      pause: 'pause {length}',
      readyMadeChanged: '{name}, modifiée',
      rounds: 'Les manches',
      settings: {
        added: 'Ajouté',
        changed: 'Changé par l’hôte',
        dropped: 'Remplacé',
        no: 'Non',
        removed: 'Retiré',
        title: 'Réglages'
      },
      tail: 'Plus aucune manche après {time}\u00a0: la table est restée ouverte jusqu’à {end}.',
      time: 'Heure',
      title: 'Table de {time}, {day}',
      trail: 'Où tu es',
      wall: 'Avec grand écran'
    },
    tier: {
      easy: 'Facile',
      hard: 'Difficile',
      medium: 'Moyen',
      none: 'Sans niveau'
    },
    title: 'Coulisses',
    unreachable: {
      detail: 'Vérifie la connexion, puis réessaie.',
      retry: 'Réessayer',
      retrying: 'Nouvel essai toutes les dix secondes.',
      title: 'Serveur injoignable'
    },
    views: {
      reports: 'Rapports',
      rooms: 'Tables en cours'
    },
    withoutOwn: {
      hidden: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} manche écartée', other: '{?} manches écartées' }
        }
      }),
      label: 'Sans mes tables',
      tip: defineTranslation(
        'Tables ouvertes depuis un appareil marqué comme le tien, ou pilotées par un programme : {rounds:plural} et {tables:plural} écartées de tous les chiffres.',
        {
          plural: {
            rounds: { one: '{?} manche', other: '{?} manches' },
            tables: { one: '{?} table', other: '{?} tables' }
          }
        }
      )
    }
  },
  assistant: {
    address: {
      copy: 'Copier l’adresse',
      heading: 'Copie l’adresse',
      note: 'Ni compte ni clé : l’adresse suffit.'
    },
    ask: {
      copy: 'Copier l’exemple',
      example:
        'Prépare deux heures de jeux pour une famille avec de jeunes enfants, sans rien que l’hôte doive juger.',
      heading: 'Demande avec tes mots',
      note: 'Dis qui est à table, pour combien de temps, et ce qu’il faut laisser de côté.',
      ownQuiz: {
        copy: 'Copier le quiz de famille',
        example:
          'Écris un quiz de dix questions sur notre famille — je vais te parler de nous — et fais-le jouer en premier, dans une heure de jeux.',
        note: 'Son lien contient toutes les réponses : ouvre-le toi-même plutôt que de l’envoyer à la table.'
      }
    },
    connect: {
      claude: {
        name: 'Claude',
        steps:
          'Paramètres → Connecteurs → Ajouter un connecteur personnalisé, puis colle l’adresse.'
      },
      claudeCode: {
        command: 'claude mcp add --transport http melee {url}',
        copy: 'Copier la commande',
        name: 'Claude Code'
      },
      heading: 'Ajoute-la à ton assistant',
      other: {
        name: 'Un autre assistant',
        steps:
          'Tout assistant qui accepte un serveur MCP distant : donne-lui l’adresse, en Streamable HTTP.'
      }
    },
    intro:
      'Un assistant IA comme Claude peut composer la partie pour toi : il connaît tous les jeux de l’étagère, et te rend un lien qui l’ouvre prête à jouer.',
    outcome:
      'Il répond par un lien. Ouvre-le sur l’écran qui tiendra la table : la partie y est posée, prête à ouvrir une table ou à garder parmi les tiennes.',
    title: 'Préparer avec un assistant'
  },
  atlas: {
    answer: {
      cancel: 'Annuler',
      confirm: 'Je le pose ici',
      sent: 'Ton pion est posé. On attend les autres.'
    },
    asks: {
      name: 'Nommer {places} sur la carte',
      place: 'Trouver {places}',
      places: {
        countries: 'un pays',
        frenchCities: 'une ville de France',
        portugueseCities: 'une ville du Portugal',
        worldCapitals: 'une capitale'
      }
    },
    country: COUNTRY_NAMES_FR,
    direction: {
      label: 'La manche demande',
      name: 'Nommer le lieu allumé sur la carte',
      place: 'Placer sur la carte le lieu nommé'
    },
    home: {
      description:
        'Un pays, une capitale ou une ville de France ou du Portugal s’affiche, et chacun pose son pion sur une carte qu’il peut zoomer : dessus, c’est le plein de points ; à côté, ça se paie au kilomètre. Au dévoilement, chaque pion tire son trait jusqu’au lieu. Ou dans l’autre sens : la carte allume un lieu, et la table le nomme.',
      rules: {
        first:
          'Un lieu s’affiche sur chaque écran\u00a0: un pays, une capitale, ou une ville de France ou du Portugal.',
        points:
          'Un pion dans le lieu rapporte les 100 points. À côté, il est payé au kilomètre jusqu’à la frontière, de moins en moins, si bien qu’un pion tout près marque encore. Le plus proche gagne toujours plus, et la vitesse ne départage que les réponses parfaites.',
        second:
          'Chacun pose son pion sur une carte qu’il peut zoomer, là où il pense que se trouve le lieu.',
        third:
          'À la réponse, chaque pion trace sa ligne jusqu’au vrai lieu, et toute la table voit qui était le plus près. Dans l’autre sens, la carte allume un lieu et tout le monde le nomme.'
      }
    },
    howTo: {
      name: 'Trouve le nom du lieu allumé.',
      place: 'Pose ton pion là où se trouve le lieu.'
    },
    map: {
      hint: 'Zoome, puis pose ton pion dessus',
      label: 'Carte du monde',
      labelFrance: 'Carte de France',
      labelPortugal: 'Carte du Portugal',
      loading: 'On déplie la carte…',
      moveHint: 'Choisis un autre endroit pour le déplacer',
      whole: 'Le monde entier',
      wholeFrance: 'Toute la France',
      wholePortugal: 'Tout le Portugal',
      zoomIn: 'Zoomer',
      zoomOut: 'Dézoomer'
    },
    name: 'Atlas',
    naming: {
      capital: 'Quelle est cette capitale ?',
      city: 'Quelle est cette ville ?',
      country: 'Quel est ce pays ?'
    },
    places: {
      countries: 'Pays du monde',
      frenchCities: 'Villes de France',
      label: { name: 'À nommer', place: 'À placer' },
      portugueseCities: 'Villes du Portugal',
      worldCapitals: 'Capitales du monde'
    },
    play: 'Jouer à Atlas',
    prompt: 'Place {place}',
    reveal: {
      away: 'à {distance} km',
      capitalOf: '{capital}, {country}',
      capitalTitle: 'La capitale :',
      cityTitle: 'La ville :',
      inside: 'Dedans',
      km: '{distance} km',
      onTheSpot: 'Dans le mille',
      title: 'Le pays :'
    },
    roundDuration: 'Temps par manche',
    scoring:
      'Tout le monde pose son pion en même temps. Dans le pays, ça rapporte 100 points, puis de moins en moins jusqu’à rien à 1 500 km de sa frontière — plus c’est près, plus ça paie.',
    scoringCapitals:
      'Tout le monde pose son pion en même temps. À moins de 100 km de la capitale, ça rapporte 100 points, puis de moins en moins jusqu’à rien à 1 000 km.',
    scoringCities:
      'Tout le monde pose son pion en même temps, sur la carte de France. À moins de 25 km de la ville, ça rapporte 100 points, puis de moins en moins jusqu’à rien à 150 km.',
    scoringMixed:
      'Tout le monde pose son pion en même temps — un pays, une capitale ou une ville, selon la manche. Plus ton pion est près, plus il rapporte, jusqu’à 100 points.',
    scoringName: {
      choice:
        'La carte montre un lieu et propose quatre noms, à tout le monde en même temps. Le bon rapporte 100 points, et chacun peut changer jusqu’à la fin du temps.',
      staked:
        'La carte montre un lieu et chacun choisit comment il répond : deux noms, quatre noms, ou il tape. Le bon rapporte 40, 60 ou 100 points. Un nom choisi peut changer jusqu’à la fin du temps ; ce qu’on tape part une seule fois.',
      typed:
        'La carte montre un lieu et chacun tape son nom en même temps. Le bon nom rapporte 100 points.'
    },
    scoringPortugueseCities:
      'Tout le monde pose son pion en même temps, sur la carte du Portugal. À moins de 12 km de la ville, ça rapporte 100 points, puis de moins en moins jusqu’à rien à 75 km.',
    tagline: 'Un lieu. Pose ton pion dessus, ou nomme-le.'
  },
  blacksquare: {
    answer: {
      found: '« {line} » : trouvée',
      label: 'Une réponse',
      miss: '« {line} » : rien',
      retry: 'Autant que tu veux. L’une d’elles est le mot noir.'
    },
    answerCount: {
      label: 'Réponses à trouver',
      summary: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} réponse', other: '{?} réponses' } }
      })
    },
    blackWord: {
      ends: 'Ta manche s’arrête là. Elle ne rapporte rien.',
      givenBy: 'Donné par',
      nobodyGave: 'Personne ne l’a donné',
      stamp: 'Mot noir'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} thème maison', other: '{?} thèmes maison' }
        }
      }),
      spent: 'Thèmes maison épuisés'
    },
    domains: {
      culture: 'Culture',
      food: 'Cuisine',
      home: 'Maison et quotidien',
      label: 'Thèmes',
      leisure: 'Loisirs et sport',
      nature: 'Nature et animaux',
      world: 'Monde'
    },
    duration: 'Temps par manche',
    found: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} sur {total:number} trouvée par la table',
          other: '{?} sur {total:number} trouvées par la table'
        }
      }
    }),
    grid: 'Les réponses',
    home: {
      description:
        'Un thème tombe — les films de Quentin Tarantino, les pays qui bordent la France — et quatre réponses se cachent derrière — jusqu’à neuf si tu veux —, les moins évidentes rapportant le plus. Chacun tire ses réponses depuis son écran, autant qu’il veut. Caché parmi elles, un mot noir : une réponse qui sonne juste et ne l’est pas, et qui tombe dessus perd sa manche.',
      rules: {
        first:
          'Un thème s’affiche, comme les films de Quentin Tarantino ou les pays qui bordent la France. Derrière lui se cachent quatre réponses, ou de trois à neuf, et un mot noir.',
        points:
          'Une grille complète vaut 100 points. Une réponse rare pèse trois fois une évidente, et une réponse que personne d’autre n’a trouvée compte double. Tomber sur le mot noir ne rapporte rien pour la manche.',
        second:
          'Chacun envoie des réponses depuis son écran, autant qu’il veut. Le mot noir a l’air juste et ne l’est pas\u00a0: tombe dessus et tu perds la manche.',
        third:
          'La réponse retourne chaque case cachée, et le mot noir avec. En équipes, on peut aussi jouer à voix haute\u00a0: une équipe parle, un joueur d’une autre coche les réponses.'
      }
    },
    howTo: 'Trouve les réponses cachées et évite le mot noir.',
    lone: {
      doubled: '×2',
      hint: 'Une réponse trouvée par un seul joueur rapporte double.',
      label: 'Personne d’autre ne l’a trouvée',
      said: 'Personne d’autre ne l’a trouvée : points doublés'
    },
    name: 'Case noire',
    nobody: 'Personne',
    othersLooking: 'Les autres cherchent encore.',
    play: 'Jouer à Case noire',
    scoring:
      'Des réponses sont cachées, et la grille vaut 100 points partagés entre elles : une évidente compte une part, une moins connue deux, une rare trois. Tombe sur le mot noir et ta manche ne vaut plus rien.',
    scoringLoneFinds:
      'Des réponses sont cachées, et la grille vaut 100 points partagés entre elles : une évidente compte une part, une moins connue deux, une rare trois, et une réponse que personne d’autre ne trouve compte double — la grille plafonne toujours à 100. Tombe sur le mot noir et ta manche ne vaut plus rien.',
    scoringSpoken:
      'Une équipe dit ses réponses à voix haute et quelqu’un d’une autre équipe les coche. La grille vaut 100 points partagés entre ses réponses : une évidente compte une part, une moins connue deux, une rare trois. Le mot noir prononcé, la manche de l’équipe ne vaut plus rien.',
    spoken: {
      blackWord: {
        ask: 'Ils l’ont dit ? Leur manche s’arrête et ne vaut plus rien.',
        confirm: 'Ils l’ont dit',
        keep: 'Pas dit'
      },
      guessing: 'À voix haute : <name>{team}</name>',
      hidden: 'Cachée : tu peux montrer l’écran sans rien dévoiler.',
      hide: 'Cacher la liste',
      keep: 'Tu tiens la liste pour <name>{team}</name>. Coche chaque réponse entendue.',
      keeper: '<name>{nickname}</name> tient la liste',
      show: 'Voir la liste',
      yourTeam:
        'Dites vos réponses à voix haute. <name>{nickname}</name> les coche.'
    },
    tagline: 'Des réponses cachées. Un mot noir.',
    tierOf: 'Palier {tier:number} sur {most:number}',
    yours: 'Trouvée par toi'
  },
  blindtest: {
    answer: {
      anyOrder:
        'Le titre, l’artiste, ou les deux — autant d’essais que tu veux.',
      anyOrderFilm:
        'Le film, le compositeur, ou les deux — autant d’essais que tu veux.',
      artistFound: 'Artiste ✓',
      bothFound: 'Tu as les deux. Tranquille.',
      composerFound: 'Compositeur ✓',
      filmFound: 'Film ✓',
      titleFound: 'Titre ✓'
    },
    audio: {
      fault: {
        stalled:
          'La musique reste bloquée au chargement ici. Vérifie la connexion de cet écran.',
        unreachable:
          'La musique ne charge pas ici. Un bloqueur de pub, la protection contre le pistage du navigateur ou un filtre réseau la bloque souvent : autorise ce site, ou révèle ce morceau et passe au suivant.'
      },
      onWall: {
        blocked:
          'Le grand écran reste muet tant que personne n’y appuie sur Lancer le son.',
        stalled:
          'La musique reste bloquée au chargement sur le grand écran. Révèle ce morceau et passe au suivant, ou vérifie la connexion de cet écran.',
        unreachable:
          'Le grand écran n’arrive pas à charger la musique. Un bloqueur de pub, la protection contre le pistage du navigateur ou un filtre réseau la bloque souvent : autorise ce site sur cet écran, ou révèle ce morceau et passe au suivant.'
      },
      pause: 'Pause',
      playing: 'La musique joue ici.',
      refused: {
        blocked:
          'Le navigateur a refusé le son. Autorise-le pour ce site, ou tiens la table depuis un autre écran.',
        broken:
          'Ça a cassé de notre côté. Réessaie, ou tiens la table depuis un autre écran.',
        unsupported:
          'Cet écran ne sait pas lire l’extrait. Tiens la table depuis un autre écran.'
      },
      replay: 'Depuis le début',
      resume: 'Reprendre',
      silent: 'Le son ne sort pas d’ici.',
      start: 'Lancer le son'
    },
    clip: 'Durée de la manche',
    decade: {
      '1970s': 'Années 70',
      '1980s': 'Années 80',
      '1990s': 'Années 90',
      '2000s': 'Années 2000',
      '2010s': 'Années 2010',
      '2020s': 'Années 2020',
      label: 'Quelles années'
    },
    deezerCredit: 'Musique : Deezer',
    flash: 'Flash',
    genre: {
      '52': 'Chanson française',
      '106': 'Électro',
      '113': 'Dance',
      '116': 'Rap et hip-hop',
      '129': 'Jazz',
      '132': 'Pop',
      '144': 'Reggae',
      '152': 'Rock',
      '165': 'R&B',
      '169': 'Soul et funk',
      '197': 'Latino',
      '464': 'Metal',
      label: 'Quelle musique'
    },
    hearing: {
      flashOf: 'Flash de {seconds:number} s',
      label: 'Ce qu’on entend',
      whole: 'Tout'
    },
    home: {
      description:
        'Trois notes suffisent parfois, et toute la table cherche déjà. Titre, artiste, ou les deux : le plus rapide à savoir rafle la manche.',
      rules: {
        first:
          'Un extrait de 30 secondes passe sur l’écran qui porte le son de la table. L’hôte choisit d’où vient la musique\u00a0: les classements, les décennies, les musiques de film, les grands classiques ou n’importe quelle playlist Deezer.',
        points:
          'Le titre ou l’artiste seul rapporte 40 points, les deux ensemble les 100 de la manche. La bonne réponse passe d’abord\u00a0: la vitesse ne paie que le dernier dixième, juste de quoi départager deux joueurs qui savaient tous les deux. L’hôte peut couper la vitesse pour une table d’enfants et de grands-parents.',
        second:
          'Chacun répond sur son écran\u00a0: tape le titre et l’artiste, choisis parmi quatre propositions, ou buzze et dis-le à voix haute, et l’hôte tranche. Pour une musique de film, c’est le film qu’il faut trouver.',
        third:
          'Puis la réponse s’affiche avec la pochette, le titre et l’artiste, et le classement avance. En flash, le morceau ne passe qu’une seconde ou deux, et tu réponds dans le silence.'
      }
    },
    howTo: {
      buzzer: 'Buzze dès que tu sais, puis réponds à voix haute.',
      choice: 'Écoute, puis choisis le bon titre.',
      staked: 'Choisis entre deux ou quatre réponses, ou écris la tienne.',
      typed: 'Écris le titre et l’artiste.',
      typedFilm: 'Écris le film et le compositeur.',
      typedMixed: 'Écris le titre ou le film, et l’artiste.'
    },
    listening: 'À l’écoute…',
    mixing: {
      crossed: 'Croisés',
      crossedHint: 'Seulement les titres {genres} des {decades}.',
      crossedHintEvery:
        'Seulement les titres {genres}, de toutes les décennies.',
      label: 'Genres et décennies',
      mixed: 'Mélangés',
      mixedHint:
        'Un titre {genres} du moment, ou n’importe quel titre des {decades}.',
      mixedHintEvery:
        'Un titre {genres} du moment, ou n’importe quel titre de n’importe quelle décennie.'
    },
    name: 'Blind test',
    oneHearing: 'Une seule écoute',
    play: 'Jouer au Blind test',
    reveal: {
      title: 'C’était'
    },
    scoring: {
      buzzer:
        'Le premier qui buzze répond à voix haute. L’hôte juge le titre et l’artiste, 40 points chacun et 100 pour les deux — une mauvaise réponse te met hors-jeu pour le reste de la manche.',
      choice:
        'Quatre propositions sur le même extrait, et tout le monde répond. La bonne rapporte 100 points, et chacun peut changer jusqu’à la fin du temps.',
      staked:
        'Chacun choisit comment il répond sur le même extrait : deux propositions, quatre propositions, ou il tape. La bonne rapporte 40, 60 ou 100 points ; en tapant, titre ou artiste seul en rapporte 40. Une proposition choisie peut changer jusqu’à la fin du temps ; ce qu’on tape part une seule fois.',
      typed:
        'Tout le monde tape, sur le même extrait. Titre ou artiste seul rapporte 40 points, les deux ensemble 100.'
    },
    scoringFilm: {
      buzzer:
        'Le premier qui buzze répond à voix haute. L’hôte juge le film et le compositeur, 40 points chacun et 100 pour les deux — une mauvaise réponse te met hors-jeu pour le reste de la manche.',
      typed:
        'Tout le monde tape, sur le même extrait. Film ou compositeur seul rapporte 40 points, les deux ensemble 100.'
    },
    scoringMixed: {
      buzzer:
        'Le premier qui buzze répond à voix haute : le titre et l’artiste, ou le film et le compositeur quand c’est une musique de film. L’hôte juge chacun, 40 points pièce et 100 pour les deux — une mauvaise réponse te met hors-jeu pour le reste de la manche.',
      typed:
        'Tout le monde tape, sur le même extrait : le titre et l’artiste, ou le film et le compositeur quand c’est une musique de film. L’un des deux seul rapporte 40 points, les deux ensemble 100.'
    },
    source: {
      catalogue: 'Le catalogue',
      chart: 'Le top du moment',
      children: 'Chansons pour enfants',
      childrenHint: 'Disney, dessins animés et comptines.',
      classics: 'Les classiques',
      decades: 'Les décennies',
      film: 'Musiques de films',
      label: 'D’où viennent les titres',
      noneInPlaylist:
        'Rien de jouable dans cette playlist. Vérifie l’identifiant.',
      noneInSearch:
        'Rien d’assez connu ne correspond. Essaie une autre recherche.',
      playlist: 'Une playlist Deezer',
      playlistId: 'Identifiant de playlist',
      playlistIdHint: 'Le nombre à la fin de l’adresse Deezer de la playlist.',
      preview: 'Voir ce que ça donne',
      query: 'Rechercher',
      queryHint: 'Ta recherche part chez Deezer, qui trouve les morceaux.',
      ready: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} titre prêt', other: '{?} titres prêts' } }
      }),
      search: 'Une recherche',
      strands: 'Ce qu’on y pioche',
      wholeCatalogue: 'Tout le catalogue'
    },
    tagline: 'Trouve le titre avant tout le monde.',
    verdict: {
      artistOnly: 'Artiste seulement',
      both: 'Titre + artiste',
      bothFilm: 'Film + compositeur',
      composerOnly: 'Compositeur seulement',
      filmOnly: 'Film seulement',
      miss: 'Raté',
      titleOnly: 'Titre seulement'
    }
  },
  board: {
    at: 'Case {case:number}',
    back: 'Reculer {team} d’une case',
    case: 'Case {case:number} sur {length:number}',
    finish: 'Arrivée',
    fix: 'Corriger les cases',
    forward: 'Avancer {team} d’une case',
    lead: {
      ahead: defineTranslation('En tête de {gap:plural}', {
        plural: { gap: { one: '{?} case', other: '{?} cases' } }
      }),
      behind: defineTranslation(
        '<name>{leader}</name> en tête, {gap:plural} devant',
        {
          plural: { gap: { one: '{?} case', other: '{?} cases' } }
        }
      ),
      level: 'À égalité en tête'
    },
    more: '+{count:number}',
    points: 'Aux points',
    recentre: 'Recentrer',
    rule: {
      answer:
        'Une bonne réponse avance de 3 cases, une réponse en partie de moins.',
      noClock: 'La vitesse ne compte pas.',
      quickest:
        'Quand plusieurs ont bon, le plus rapide avance d’une case de plus s’il a répondu au moins 0,3 s avant le suivant.'
    },
    setting: {
      catchUp: {
        hint: 'Loin derrière le premier, on avance d’une case de plus sur une manche où l’on marque.',
        label: 'Coup de pouce aux derniers'
      },
      hint: {
        points: 'Des points sur chaque écran : le plus gros total gagne.',
        seats:
          'Pas de points : un pion par joueur sur un plateau, qui avance à chaque manche.',
        teams:
          'Pas de points : un pion par équipe sur un plateau, qui avance à chaque manche.'
      },
      label: 'On joue',
      points: 'Aux points',
      unit: 'cases'
    },
    standing: '{team} : case {case:number} sur {length:number}',
    start: 'Départ',
    summary: 'plateau de {length:number} cases',
    walked: '+{count:number}',
    walkedSquares: defineTranslation('{count:plural}', {
      plural: { count: { one: '+{?} case', other: '+{?} cases' } }
    }),
    walkedUnit: defineTranslation('{count:plural}', {
      plural: { count: { one: 'case', other: 'cases' } }
    })
  },
  buzz: {
    action: 'Buzz',
    blocked: {
      host_away: 'L’hôte a décroché. Tout est en pause.',
      round_not_running: 'En attente de l’hôte',
      someone_else_buzzed: 'Quelqu’un a été plus rapide',
      you_already_missed: 'Tu es hors-jeu pour cette manche',
      your_answer_is_pending: 'Donne ta réponse à voix haute'
    },
    sendFailed: 'Ce buzz n’est pas parti. Réappuie.',
    theyBuzzed: '<name>{nickname}</name> a buzzé',
    won: 'C’est à toi. Annonce\u00a0!'
  },
  buzzer: {
    clearLockouts: 'Remettre tout le monde en jeu',
    home: {
      description:
        'Les questions, c’est toi qui les apportes — une charade, un quiz sur une feuille, une leçon, ce que la table veut. Ici on ne tranche qu’une chose : qui a été le plus rapide. Et là-dessus, jamais de discussion.',
      rules: {
        first:
          'L’hôte apporte le contenu\u00a0: une charade, un quiz sur papier, un cours, un jeu à lui. Ici, il n’y a que le buzzer.',
        points:
          'Une bonne réponse prend les 100 points de la manche. La manche n’a pas de chrono, c’est l’hôte qui donne le rythme, et le classement tient les scores de tout le monde.',
        second:
          'L’écran de chacun devient un buzzer. Qui a buzzé le premier se tranche à l’instant où les appuis arrivent\u00a0: pas de contestation possible.',
        third:
          'Celui qui a la main répond à voix haute, et l’hôte dit juste ou faux. L’hôte décide si une mauvaise réponse sort pour le reste de la manche, et peut relancer la course.'
      }
    },
    howTo: 'Buzze dès que tu as la réponse.',
    lockout: 'Une mauvaise réponse met hors-jeu',
    name: 'Buzzer',
    play: 'Jouer au Buzzer',
    running: 'Pose ta question',
    scoring:
      'Le plus rapide répond à voix haute, et l’hôte dit si c’est bon. 100 points si c’est juste — et une mauvaise réponse te met hors-jeu jusqu’à ce qu’il te remette en jeu.',
    tagline: 'Tes questions, et une course au buzz.'
  },
  challenge: {
    atTheTable: 'Ça se joue à table — l’hôte annonce le classement.',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} défi maison', other: '{?} défis maison' } }
      }),
      spent: 'Défis maison épuisés'
    },
    hand: {
      aloud: 'Je l’annonce à voix haute',
      own: 'Ton défi',
      spent: 'La banque est épuisée : écris le défi, ou annonce-le.',
      write: 'Écrire le mien',
      writePlaceholder: 'Ou écris le tien…'
    },
    home: {
      description:
        'Couper un légume en deux moitiés du même poids, empiler le plus de pommes de terre à raclette : le défi se joue à table, loin des écrans. L’hôte l’affiche sur le grand écran, dit qui finit premier, deuxième et troisième, et les points arrivent au classement comme ceux de n’importe quelle manche.',
      rules: {
        first:
          'L’hôte affiche un défi sur le grand écran, tapé ou tiré d’une liste\u00a0: couper un légume en deux moitiés du même poids, empiler le plus de pommes de terre à raclette.',
        points:
          'Le premier prend 100 points, le deuxième les deux tiers, le troisième un tiers. En équipes, l’hôte classe les équipes. Un défi se glisse dans une partie entre n’importe quels autres jeux.',
        second:
          'La table le joue pour de vrai, loin des écrans. Tout le monde regarde, encourage et conteste.',
        third:
          'L’hôte désigne le premier, le deuxième et le troisième, et les points arrivent au classement comme pour n’importe quelle manche.'
      }
    },
    howTo: 'Lis le défi et joue-le à table.',
    line: {
      aloud: 'Vide, tu l’annonces à voix haute.',
      description:
        'Vide, c’est le défi affiché qui se joue — ou écris le tien.',
      label: 'Le défi',
      redeal: 'Tirer un autre défi'
    },
    name: 'Défi',
    own: {
      add: 'Ajouter',
      description:
        'Joués avant la banque, dans cet ordre, même sur une manche qui se lance seule. Gardés sur cet appareil.',
      field: 'Défi {index:number}',
      new: 'Un nouveau défi',
      newPlaceholder: 'Écris un défi…',
      played: 'Joué',
      remove: 'Retirer le défi {index:number}',
      summary: '{count:number} à venir',
      title: 'Tes défis'
    },
    places: {
      confirm: 'Valider le classement',
      first: '1er',
      label: 'Classement',
      nobody: 'Personne ne gagne',
      none: '—',
      second: '2e',
      third: '3e'
    },
    play: 'Jouer au Défi',
    scoring:
      'Ça se joue à table. L’hôte classe les trois premiers : 100 points au premier, 67 au deuxième, 33 au troisième — une égalité partage la place.',
    tagline: 'Joué à table, compté au classement.',
    untitled: 'Défi à table'
  },
  chat: {
    allows: {
      emotes: 'Emojis',
      everything: 'Textes et emojis',
      label: 'Tchat',
      nothing: 'Coupé'
    },
    emote: {
      clap: 'Bravo',
      cool: 'Trop classe',
      cry: 'En larmes',
      fire: 'En feu',
      heart: 'Cœur',
      laugh: 'Mort de rire',
      scream: 'Effrayé',
      think: 'Je réfléchis'
    },
    field: 'Ton message',
    label: 'Tchat',
    opens: {
      always: 'Tout le temps',
      alwaysHint: 'Quelqu’un peut souffler la réponse pendant une manche.',
      betweenRounds: 'Entre les manches',
      label: 'Quand'
    },
    send: 'Envoyer'
  },
  compose: {
    addGame: 'Ajouter un jeu',
    count: defineTranslation('{games:plural} · {rounds:plural}', {
      plural: {
        games: { one: '{?} jeu', other: '{?} jeux' },
        rounds: { one: '{?} manche', other: '{?} manches' }
      }
    }),
    entry: {
      drag: 'Déplacer {name}',
      duplicate: 'Dupliquer {name}',
      remove: 'Supprimer {name}'
    },
    lid: {
      caption: 'Composer',
      name: 'Ta partie'
    },
    name: {
      label: 'Nom de la partie',
      placeholder: 'Ma partie'
    },
    or: 'ou',
    order: 'Jeux, dans l’ordre',
    play: 'Jouer',
    save: 'Enregistrer',
    saved: 'Enregistrée',
    shelf: {
      done: 'OK',
      removeOne: 'Retirer un {name}',
      title: 'Ajouter'
    },
    startFrom: 'Partir de',
    table: 'Règles',
    templateName: '{name} à ma façon'
  },
  connection: {
    closed: 'Reconnexion…',
    connecting: 'Connexion…',
    latency: '· {milliseconds:number} ms',
    open: 'Connecté',
    refused: 'Déconnecté',
    updating: 'Mise à jour…'
  },
  credits: {
    enable:
      'Ses mots de deux à neuf lettres ont été gardés, écrits en capitales : ce sont tous les mots qu’un joueur peut proposer en anglais.',
    flagIcons:
      'Chaque drapeau est dessiné tel qu’il est livré, renommé d’après son propre dessin plutôt que son pays, et le code du pays écrit dans chaque fichier a été remplacé, pour que le fichier envoyé à un écran ne dise rien de la réponse. Sept drapeaux dessinés exactement comme celui d’un autre pays ont été écartés.',
    frequencyWords:
      'Ses comptes de mots portugais, tirés de sous-titres de films, classent les mots à trouver en trois niveaux et choisissent les mots longs qu’une table reconnaîtrait à la révélation ; aucun mot n’en est tiré.',
    lexique:
      'Chaque forme a été écrite dans les capitales de A à Z — accents retirés, Œ et Æ écrits en deux lettres — et celles qui portaient un trait d’union, une apostrophe ou une espace ont été écartées, comme celles de moins de deux lettres ou de plus de neuf. Les mots à trouver sont tirés de ses noms, adjectifs et infinitifs de cinq à huit lettres, classés selon la fréquence à laquelle les films les disent, sans les mots grossiers ni quelques autres qu’une relecture a jugés déplacés.',
    licences: {
      publicDomain: 'Domaine public',
      scowl: 'Licence SCOWL'
    },
    mintaka:
      'Elle fournit des questions et aucune mauvaise réponse : les trois propositions posées à côté de la bonne ont été construites ici, à partir d’entités que Wikidata range dans la même famille que la réponse et qu’on lit à peu près autant en français. Cinq de ses huit rubriques ont été retenues et rattachées aux sujets utilisés ici, ainsi que quatre de ses neuf formes de question — les autres nomment leurs propres propositions dans l’énoncé, acceptent plus de réponses qu’elles n’en enregistrent, ou demandent deux détours. Les questions qui nomment le présent ont été écartées, le corpus étant arrêté à octobre 2021. Parmi ce qui restait, seules celles dont la réponse et le sujet ont un article de Wikipédia en français réellement lu ont été gardées, et aucune réponse ne revient plus de cinq fois dans un même sujet. Une partie de ses questions a été traduite en portugais européen, sans celles que seul un pays connaît.',
    mmmlu:
      'Une traduction professionnelle en français de MMLU, un banc d’essai plutôt qu’un quiz, filtrée pour n’en garder que la culture générale : seuls les sujets qu’une tablée peut jouer ont été retenus, et parmi eux seules les questions qu’une relecture a jugées à sa portée. Certaines questions ont été reformulées ou corrigées, et certaines mauvaises réponses remplacées.',
    natura:
      'Chaque radical a été déplié par ses règles d’affixes en toutes les formes qu’il accepte, dans l’orthographe de l’accord de 1990, et chaque forme écrite dans les capitales de A à Z — accents et cédille retirés. Les noms propres, les abréviations et les formes à trait d’union ont été écartés, comme celles de moins de deux lettres ou de plus de neuf. Les mots à trouver sont tirés de ses noms communs, adjectifs et infinitifs de cinq à huit lettres, classés selon la fréquence où les films les disent, moins les mots crus et quelques-uns qu’une relecture a jugés déplacés.',
    openquizzdb:
      'Ses rubriques ont été rattachées aux sujets utilisés ici, ses anecdotes conservées comme la ligne affichée une fois la réponse dévoilée, et ses questions classées adulte signalées pour que l’hôte puisse les laisser de côté. Les questions qui ne portaient pas exactement trois mauvaises réponses ont été écartées, comme celles dont une mauvaise réponse ne se distingue plus de la bonne une fois écrite. Une réponse mal orthographiée par rapport à sa propre anecdote a été corrigée. Une partie de ses questions a été traduite en portugais européen, sans celles que seul un pays connaît.',
    opentdb:
      'Son texte arrive encodé en HTML et a été décodé, ses catégories ont été rattachées aux sujets utilisés ici, et les questions qui ne portaient pas exactement trois mauvaises réponses ont été écartées, comme celles dont une mauvaise réponse ne se distingue plus de la bonne une fois écrite. Une partie de ses questions a été traduite en portugais européen, sans celles que seul un pays connaît.',
    others: {
      ai: 'Une bonne part de ce que Mêlée écrit lui-même — les questions et les énigmes qu’aucune source ci-dessus ne signe, les thèmes, les phrases et les indices de ses jeux, et toute la traduction en portugais européen — a été écrite avec un modèle d’IA, Claude, conçu par Anthropic. Tout a été vérifié avant d’être publié ; le portugais par le modèle seul, l’éditeur de Mêlée ne lisant pas le portugais.',
      deezer:
        'Les extraits, les pochettes et les titres du blind test viennent de <deezer>Deezer</deezer>, joués et montrés tels que Deezer les sert.',
      heading: 'Polices, icônes, carte, musique et écriture',
      notices:
        'Le texte complet des licences tient dans deux fichiers : <libraries>les bibliothèques libres</libraries> avec lesquelles Mêlée est construite, et <data>les drapeaux, les questions et les mots</data> qu’elle embarque.'
    },
    photographs: 'Photographies',
    photographsChanges:
      'Chaque photographie est réduite à 640 pixels sur son plus grand côté et enregistrée en WebP ; rien d’autre n’est modifié.',
    polyfact:
      'Elle est bâtie sur Wikidata en quatorze formes de question, dont sept ont été retenues et rattachées aux sujets utilisés ici — les autres portent sur des hameaux dont personne n’a entendu parler, ou donnent la réponse dans l’énoncé. Parmi ce qui restait, seules les questions dont le sujet et les quatre propositions ont tous un article de Wikipédia en français réellement lu ont été gardées. Une mauvaise réponse sur laquelle la source revenait bien trop souvent a été remplacée par une qu’elle n’utilisait presque pas, et les questions dont une mauvaise réponse ne se distingue plus de la bonne une fois écrite ont été écartées.',
    scowl:
      'Ses trois plus petites tailles donnent les mots à trouver en anglais : ceux de cinq à huit lettres, en minuscules et présents dans ENABLE, jamais une forme fléchie, sans ses propres listes d’insultes et de grossièretés ni quelques autres qu’une relecture a jugés déplacés. La taille d’où vient un mot dit sa difficulté.',
    shareAlike:
      'La banque de questions assemblée et les banques de mots anglaise et française sont diffusées sous CC BY-SA 4.0, la banque de mots portugaise sous LGPL 2.1, et le code qui les assemble est ouvert.',
    title: 'Crédits',
    vikidia:
      'Ses quiz sont écrits en wikitexte et ont été relus ligne à ligne pour en tirer un énoncé, une réponse et trois mauvaises réponses. Chacune de ses pages a été rattachée à la main à l’un des sujets utilisés ici, puisqu’elle n’a pas de rubriques ; celles qui parlent du wiki lui-même ont été laissées de côté. Les questions qui ne portaient pas au moins quatre propositions, celles à plusieurs bonnes réponses et celles dont l’énoncé tient dans une formule mathématique, du code ou une image ont été écartées. Les modèles qui portaient une unité ou une citation ont été remplacés par ce qu’ils affichent. Chaque question retenue a été relue : les fausses ont été retirées, celles dont l’énoncé ne nommait plus son sujet ont été complétées, et celles qu’on ne peut gagner qu’en choisissant ont été signalées. Une partie de ses questions a été traduite en portugais européen, sans celles que seul un pays connaît.',
    whatChanged: 'Ce qu’on a changé'
  },
  error: {
    already_buzzed: 'Quelqu’un a été plus rapide.',
    api: {
      rate_limited:
        'Ça fait beaucoup de tables. Attends une minute et réessaie.',
      rejected: 'Ça n’est pas passé. Réessaie.',
      unexpected_response: 'On n’a pas su quoi en faire. Réessaie.',
      unreachable: 'On n’arrive pas à joindre Mêlée. Réessaie dans un instant.'
    },
    chat_too_fast: 'Attends un instant avant d’en envoyer un autre.',
    colour_still_shown:
      'Attends que la couleur disparaisse avant d’envoyer la tienne.',
    colour_taken:
      'Quelqu’un vient de prendre cette pièce — choisis-en une autre.',
    false_start: 'Trop tôt. Attends que ça change.',
    host_already_connected: 'Quelqu’un tient déjà cette table.',
    host_away: 'L’hôte a décroché. La manche attend son retour.',
    host_only_action: 'Seul l’hôte peut faire ça.',
    host_reconnecting:
      'Cette table vient de perdre son hôte, et l’attend encore.',
    illegal_move:
      'Ce déplacement n’est pas possible : ton plateau a été remis à jour.',
    internal_error: 'Ça a cassé de notre côté. Réessaie.',
    invalid_calculation:
      'Ces plaques ne donnent pas ça : une plaque prise deux fois, une soustraction sous un ou une division qui ne tombe pas juste.',
    invalid_message: 'On n’a pas compris. Réessaie.',
    joined_mid_round: 'Tu joues à partir de la prochaine manche.',
    judging_round: 'Tu juges cette manche, tu rejoues à la suivante.',
    letter_not_in_draw:
      'Ce mot prend une lettre absente du tirage, ou plus de fois qu’elle n’y est.',
    music_source_unavailable:
      'Deezer, d’où vient la musique, ne répond plus. Ce ne sont pas tes enceintes : réessaie dans un instant.',
    nickname_kept_for_guests: 'Ce pseudo est réservé aux invités.',
    nickname_of_away_seat:
      'Une place à ce nom attend son joueur, son écran s’est éteint.',
    nickname_taken: 'Ce pseudo est déjà pris.',
    no_content_available: 'Il ne reste rien à jouer. Change les réglages.',
    no_game_chosen: 'Choisis d’abord un jeu.',
    not_in_dictionary: 'Pas dans le dictionnaire.',
    not_one_word: 'Un seul mot, que des lettres.',
    not_your_turn: 'Cette manche est un duel entre deux autres joueurs.',
    opened_elsewhere: 'Ta place est maintenant ouverte sur un autre écran.',
    pairing_not_found:
      'Ce code d’écran a expiré. Rouvre l’écran pour en avoir un nouveau.',
    player_locked_out: 'Tu es hors-jeu pour cette manche.',
    pot_not_climbing:
      'La cagnotte ne monte pas encore. Attends qu’elle démarre.',
    protocol_version_mismatch: 'Cette page n’est plus à jour. Recharge-la.',
    rate_limited: 'Ça fait beaucoup d’un coup. Attends un instant et réessaie.',
    removed_by_host: 'L’hôte t’a retiré de la table.',
    room_closed: 'L’hôte a fermé la table.',
    room_full: 'Cette table est complète.',
    room_not_found: 'Aucune table sous ce code.',
    room_paused: 'La partie est en pause. Attendez l’hôte.',
    room_plays_aloud:
      'Cette table joue à voix haute, sans écran pour rejoindre.',
    screen: {
      build: 'version {build}',
      description:
        'Le jeu est tombé sur quelque chose dont il ne sait pas repartir. Recharger suffit presque toujours — et si le site a été mis à jour pendant que cet onglet était ouvert, toujours.',
      reload: 'Recharger la page',
      report: 'On a déjà reçu le rapport :',
      title: 'Quelque chose a cassé'
    },
    sheet_not_full:
      'Il faut un mot sur la lettre à chaque ligne avant de crier stop.',
    spoken_needs_two_teams:
      'Équipe par équipe, il faut deux équipes avec quelqu’un dans chacune.',
    stale_round: 'Cette manche est déjà terminée.',
    teams_locked: 'Les équipes ne peuvent plus changer comme ça.',
    vote_finished: 'Tu as dit « J’ai fini » : ton vote est arrêté.',
    wall_dismissed: 'L’hôte a libéré cet écran.',
    wall_not_paired:
      'Cet écran n’est pas appairé. Appaire-le depuis l’appareil qui tient la table.',
    wrong_first_letter: 'Le mot commence par la lettre affichée.',
    wrong_length: 'Pas le bon nombre de lettres.',
    wrong_phase: 'Trop tard, la partie est passée à autre chose.'
  },
  estimate: {
    answer: {
      label: 'Ton estimation',
      send: 'Envoyer',
      sent: 'Estimation envoyée. On attend les autres.'
    },
    asks: {
      area: {
        city: 'Quelle superficie pour cette commune ?',
        country: 'Quelle superficie pour ce pays ?',
        department: 'Quelle superficie pour ce département ?',
        region: 'Quelle superficie pour cette région ?'
      },
      elevation: { mountain: 'Quelle altitude pour ce sommet ?' },
      height: { building: 'Quelle hauteur pour cet édifice ?' },
      length: { river: 'Quelle longueur pour ce cours d’eau ?' },
      population: {
        city: 'Combien d’habitants dans cette ville ?',
        country: 'Combien d’habitants dans ce pays ?',
        department: 'Combien d’habitants dans ce département ?',
        region: 'Combien d’habitants dans cette région ?'
      },
      price: { item: 'Combien ça coûte ?' }
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} chiffre maison', other: '{?} chiffres maison' }
        }
      }),
      spent: 'Chiffres maison épuisés'
    },
    format: {
      estimate: 'Estimer',
      higherlower: 'Plus ou moins',
      label: 'Formule'
    },
    home: {
      description:
        'Une question dont la réponse est un nombre — combien d’habitants au Japon, quelle altitude pour le mont Blanc, combien coûtait une PlayStation 5 à sa sortie — et chacun tape son estimation. Personne n’a besoin de savoir : plus on tombe près, plus ça paie, et le dévoilement aligne chaque essai face à la vraie valeur. Ou bien deux à la fois — deux villes, deux fleuves — et il suffit de dire lequel l’emporte.',
      rules: {
        first:
          'Une question dont la réponse est un nombre s’affiche\u00a0: combien d’habitants au Japon, quelle hauteur pour le mont Blanc, combien coûtait une PlayStation 5 à sa sortie.',
        points:
          'Le chiffre exact rapporte 100 points, et plus on s’éloigne, moins ça paie, en proportion\u00a0: se tromper de moitié pèse pareil sur une population que sur une hauteur. Trois fois trop ou trois fois trop peu ne rapporte rien. À Plus ou moins, chaque bon choix marque.',
        second: 'Chacun tape une estimation. Personne n’est obligé de savoir.',
        third:
          'La réponse aligne chaque estimation face au vrai chiffre. Plus ou moins se joue depuis la même boîte\u00a0: deux villes, deux fleuves, et il suffit de dire lequel est le plus grand.'
      }
    },
    howTo: 'Écris un nombre. Le plus proche marque le plus.',
    line: {
      divided: '÷{factor}',
      times: '×{factor}'
    },
    name: 'Le juste chiffre',
    ownUnit: '{value} {unit}',
    play: 'Jouer au Juste chiffre',
    reveal: {
      over: 'Trop haut · ×{factor}',
      spotOn: 'Dans le mille',
      under: 'Trop bas · ÷{factor}',
      yours: 'Tu as dit {guess}'
    },
    roundDuration: 'Temps pour estimer',
    scoring:
      'Une question dont la réponse est un nombre, et chacun tape son estimation. Pile juste, ça rapporte 100 points, puis de moins en moins jusqu’à rien à trois fois d’écart, dans un sens comme dans l’autre — plus c’est près, plus ça paie. Pas de bonus de vitesse.',
    tagline: 'Personne ne sait. Qui tombe le plus près ?',
    topics: {
      area: 'Superficies',
      height: 'Hauteurs',
      label: 'Questions sur',
      length: 'Longueurs',
      population: 'Populations',
      price: 'Prix'
    },
    unitNames: {
      euros: '€',
      kilometres: 'km',
      metres: 'm',
      people: 'habitants',
      squareKilometres: 'km²'
    },
    units: {
      euros: '{value}\u00a0€',
      kilometres: '{value}\u00a0km',
      metres: '{value}\u00a0m',
      people: '{value} habitants',
      squareKilometres: '{value}\u00a0km²'
    }
  },
  eveningLink: {
    documentTitle: '{name} — Mêlée',
    open: 'Ouvrir une table',
    save: 'Enregistrer',
    saved: 'Enregistrée',
    savedWhere: 'Elle t’attend sur l’accueil, dans « Tes parties ».',
    unreadable: {
      description:
        'Le lien a sans doute été coupé en route. Redemande-le en entier.',
      documentTitle: 'Lien coupé — Mêlée',
      title: 'Cette partie ne s’ouvre pas'
    }
  },
  fiveclues: {
    answer: {
      animal: 'Un animal',
      character: 'Un personnage',
      country: 'Un pays',
      film: 'Un film',
      landmark: 'Un monument',
      person: 'Une personnalité'
    },
    climbing: '{count:number} encore en course',
    clue: {
      area: 'superficie',
      capital: 'Capitale',
      inhabitants: 'habitants',
      reference: 'Repère'
    },
    clueDuration: 'Temps par indice',
    home: {
      description:
        'Un pays, une personnalité, un film, un personnage, un animal ou un monument se cache derrière cinq indices, du plus difficile au plus évident. Toute la table grimpe l’échelle un indice à la fois, une réponse par indice. Le trouver dès le premier rapporte le plus, attendre le dernier le moins.',
      rules: {
        first:
          'Quelque chose se cache\u00a0: un pays, une personne, un personnage, un film, un animal ou un monument.',
        points:
          'Trouvé au premier indice, il rapporte 100 points, puis 80, 60, 40 et 20. Ceux qui trouvent sur le même indice sont départagés par la vitesse, mais le plus lent sur un indice bat toujours le plus rapide sur le suivant.',
        second:
          'Cinq indices s’ouvrent l’un après l’autre sur chaque écran, du plus difficile au plus évident. Une réponse par indice.',
        third:
          'Quand tu choisis parmi quatre propositions, tu peux changer d’avis jusqu’au prochain indice, mais une erreur t’élimine pour la manche. Quand tu écris ou que tu buzzes, tu retentes à l’indice suivant.'
      }
    },
    howTo: 'Lis les indices et trouve la réponse le plus tôt possible.',
    kind: {
      cities: 'Villes',
      comparison: 'Taille comparée',
      flag: 'Drapeau et capitale',
      image: 'Image',
      outline: 'Silhouette',
      text: 'Indice'
    },
    name: 'Cinq indices',
    outCount: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} éliminé', other: '{?} éliminés' } }
    }),
    play: 'Jouer à Cinq indices',
    rung: 'Indice {index:number}, {worth:number} points',
    scoring:
      'Plus tôt tu trouves, plus tu marques : 100 points sur le premier indice, puis 80, 60, 40 et 20 sur le dernier.',
    subjects: {
      animal: 'Animaux',
      character: 'Personnages',
      country: 'Pays',
      film: 'Films',
      label: 'À trouver',
      landmark: 'Monuments',
      person: 'Personnalités'
    },
    tagline: 'Trouve-le avant les autres.',
    you: {
      found: 'Trouvé à l’indice {index:number}',
      held: 'Une réponse par indice. Prochain essai à l’indice {index:number}',
      heldLast: 'Une réponse par indice, et c’était le dernier',
      kept: 'Réponse gardée jusqu’au prochain indice. Appuie encore dessus pour l’annuler.',
      keptLast:
        'Réponse gardée jusqu’à la fin du temps. Appuie encore dessus pour l’annuler.',
      lockedLast: 'Raté, et il ne reste plus d’indice',
      lockedUntil: 'Raté. Tu rebuzzes à l’indice {index:number}',
      out: 'Éliminé : mauvais choix'
    }
  },
  gamePage: {
    howToPlay: 'Comment jouer',
    needs: 'Ce qu’il faut',
    needsText:
      'Un grand écran affiche le jeu et son QR code\u00a0: une télé, un ordinateur portable ou un vidéoprojecteur. Les autres rejoignent la table avec ce qu’ils ont sous la main, téléphone, tablette ou ordinateur, en scannant le QR code ou en tapant le code à quatre caractères. Rien à installer, aucun compte à créer. Jusqu’à 24 joueurs, seuls ou en équipes, et l’hôte peut aussi prendre une place et jouer.',
    otherGames: 'Les autres jeux',
    points: 'Les points',
    round: 'Une manche, pas à pas'
  },
  higherlower: {
    answer: {
      counter: 'Paire {index:number} sur {count:number}',
      sent: 'Ton choix est parti. On attend les autres.'
    },
    asks: {
      area: {
        city: 'Quelle commune est la plus étendue ?',
        country: 'Quel pays est le plus vaste ?',
        department: 'Quel département est le plus vaste ?',
        region: 'Quelle région est la plus vaste ?'
      },
      elevation: { mountain: 'Quel sommet est le plus haut ?' },
      height: { building: 'Quel édifice est le plus haut ?' },
      length: { river: 'Quel cours d’eau est le plus long ?' },
      population: {
        city: 'Quelle ville a le plus d’habitants ?',
        country: 'Quel pays a le plus d’habitants ?',
        department: 'Quel département a le plus d’habitants ?',
        region: 'Quelle région a le plus d’habitants ?'
      },
      price: { item: 'Lequel coûte le plus cher ?' }
    },
    dealt: 'Deux noms. Lequel est le plus grand ?',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} paire maison', other: '{?} paires maison' }
        }
      }),
      spent: 'Paires maison épuisées'
    },
    home: {
      description:
        'Deux villes, deux fleuves, deux sommets : lequel compte le plus d’habitants, lequel est le plus long, lequel est le plus haut ? Une paire par manche, un choix, et le dévoilement affiche les deux chiffres.'
    },
    howTo: 'Lis la question et choisis l’une des deux réponses.',
    name: 'Plus ou moins',
    play: 'Jouer à Plus ou moins',
    reveal: {
      higher: 'le plus grand',
      score: '{right:number} sur {count:number}',
      yourPick: 'ton choix'
    },
    roundDuration: 'Temps pour choisir',
    scoring:
      'Deux choses du même genre — deux villes, deux fleuves, deux sommets — et tu choisis la plus grande. Le bon choix rapporte 100 points.',
    tagline: 'Deux noms. Lequel est le plus grand ?'
  },
  home: {
    allOfFamily: 'Tout',
    families: {
      culture: 'Culture',
      instinct: 'Instinct',
      logic: 'Logique',
      table: 'Entre vous',
      words: 'Mots'
    },
    hostTools: 'Tu apportes les questions',
    opening: 'Ouverture de la table…',
    openWith: defineTranslation('Ouvrir une table · {count:plural}', {
      plural: {
        count: { one: '{?} jeu', other: '{?} jeux', zero: 'aucun jeu' }
      }
    }),
    played: {
      days: defineTranslation('Jouée {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'day' } }
      }),
      months: defineTranslation('Jouée {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'month' } }
      }),
      weeks: defineTranslation('Jouée {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'week' } }
      })
    },
    promise: 'Gratuit · Sans compte · Rien à installer',
    resume: 'Reprendre la table',
    /** The press that asks again for a table the room service refused. */
    retryOpening: 'Réessayer',
    rules: 'Règles',
    rulesOf: 'Règles du jeu {game}',
    saveLineUp: 'Enregistrer « {name} »',
    shelf: 'Ou tes jeux à toi',
    statement: 'Des jeux à jouer ensemble, chacun sur son écran.',
    tickAll: 'Tout cocher',
    tickFamily: 'Tout cocher : {family}',
    title: 'Mêlée',
    untickAll: 'Tout décocher',
    yourLineUps: {
      copyLink: 'Copier le lien de « {name} »',
      edit: 'Modifier « {name} »',
      editTip: 'Modifier',
      forget: 'Oublier « {name} »',
      forgetTip: 'Oublier',
      gamesAndMore: defineTranslation('{games} et {count:plural}', {
        plural: { count: { one: '{?} autre', other: '{?} autres' } }
      }),
      played: 'Jouées récemment',
      putBack: 'La remettre',
      remove: 'Retirer « {name} »',
      removed: '« {name} » retirée',
      removeTip: 'Retirer',
      saveTip: 'Enregistrer',
      title: 'Tes parties'
    }
  },
  host: {
    answered: defineTranslation('{count:plural} sur {total:number}', {
      plural: { count: { one: '{?} réponse', other: '{?} réponses' } }
    }),
    answerMode: {
      buzzer: 'Le premier qui buzze',
      calculation: 'On fait le compte',
      choice: 'Quatre propositions',
      colour: 'On refait la couleur',
      flip: 'On retourne des cartes',
      label: 'Comment on répond',
      letters: 'On fait le mot le plus long',
      match: 'On pense comme la table',
      move: 'On déplace l’allumette',
      number: 'On tape un nombre',
      order: 'Dans l’ordre',
      pairs: 'On choisit le plus grand',
      point: 'On pointe sur la carte',
      size: 'On remet à l’échelle',
      solve: 'On résout les casse-tête',
      spoken: 'Équipe par équipe',
      staked: 'Au choix',
      tap: 'Attraper les carrés',
      typed: 'On tape',
      vote: 'On vote pour quelqu’un',
      word: 'On trouve le mot'
    },
    answerWindow: {
      label: 'Temps pour répondre après un buzz'
    },
    arrival: '<name>{nickname}</name> arrive',
    autoAdvance: 'Temps avant la manche suivante',
    backToRoom: 'Retour à la table',
    changeGame: {
      confirm: 'Changer',
      label: 'Changer de jeu',
      warning: 'Tout le monde garde sa place, et les scores repartent de zéro.'
    },
    closeRoom: {
      confirm: 'Fermer',
      label: 'Fermer la table',
      warning: 'Tout le monde sort, et le code cesse de fonctionner.'
    },
    countdown: 'Décompte',
    difficulty: {
      easy: 'Facile',
      evening: 'Niveau de tous les jeux',
      hard: 'Difficile',
      label: 'Niveau',
      mixed: 'Mélangé'
    },
    endGame: {
      confirm: 'Terminer',
      label: 'Terminer la partie',
      warning: 'On passe au classement final.'
    },
    evening: {
      actions: 'Options de {name}',
      add: 'Ajouter un jeu',
      addHint: 'Un autre jeu, ou le même réglé autrement',
      challengeLine:
        'Son défi se choisit quand sa manche arrive, parmi trois : tes défis d’abord, puis la banque.',
      chance: {
        among: defineTranslation('parmi {count:plural}', {
          plural: { count: { one: '{?} jeu', other: '{?} jeux' } }
        }),
        drawn: '{count:number} au hasard',
        endless: 'Puis au hasard',
        over: defineTranslation('{total:plural}', {
          plural: {
            total: {
              one: 'de trop pour {?} manche',
              other: 'de trop pour {?} manches'
            }
          }
        }),
        overHint:
          'Chaque jeu prévu se joue une fois : la partie doit s’allonger.',
        race: 'Puis au hasard, jusqu’au premier arrivé',
        raise: 'Passer à {count:number}'
      },
      detail: {
        allSubjects: 'Tous les sujets',
        drawnCategories: '{count:number} catégories tirées',
        everyDecade: 'Toutes les décennies',
        loneFinds: 'Une réponse unique compte double',
        oneGo: 'Un essai chacun',
        openField: 'Essais illimités',
        playlist: 'Playlist Deezer {id}',
        search: '«\u00a0{query}\u00a0»',
        swatch:
          'Montrée {shown:number}\u00a0s, {rebuild:number}\u00a0s pour la refaire',
        without: 'Sans {letters}'
      },
      drag: 'Déplacer la manche {number:number}, {name}',
      draw: {
        add: 'Ajouter un jeu au tirage',
        addHint: 'Tiré au sort seulement, sans manche prévue',
        brought:
          'Un jeu dont tu apportes le contenu se joue une fois : il n’est jamais tiré.',
        empty: 'Aucun jeu au tirage : n’importe quel jeu prévu peut sortir.',
        heading: 'Au hasard',
        inDraw: 'Au tirage',
        inDrawNamed: '{name} au tirage',
        onlyDrawn: 'Tirage seulement',
        said: 'Chaque manche après les jeux prévus est tirée parmi ces jeux.',
        takeOut: 'Retirer {name} du tirage'
      },
      duplicate: 'Dupliquer',
      earlier: 'Plus tôt',
      fills: 'Remplit la partie',
      fixed: 'Déjà jouée : elle ne change plus.',
      fold: {
        fewer: 'Replier',
        more: defineTranslation('{count:plural}', {
          plural: {
            count: { one: 'Voir la suivante', other: 'Voir les {?} suivantes' }
          }
        })
      },
      later: 'Plus tard',
      next: 'La suite',
      once: 'Se joue une fois',
      order: {
        balanced: 'Équilibré',
        hint: {
          balanced: 'Les jeux s’alternent, jamais deux fois le même d’affilée.',
          random: 'Chaque manche tire un jeu au sort, le même peut revenir.'
        },
        label: 'Ordre',
        random: 'Au hasard'
      },
      pastThePlan: {
        draw: 'Tirage',
        hint: {
          draw: 'La liste jouée, chaque manche tire un jeu au sort.',
          repeat: 'La liste jouée, on la rejoue dans le même ordre.'
        },
        label: 'Après la liste',
        repeat: 'On recommence'
      },
      pick: 'Ajouter un jeu',
      pickHint:
        'Un jeu dont tu apportes le contenu se joue une fois. Les autres remplissent les manches que tu n’as pas préparées.',
      planned: defineTranslation('{count:plural}', {
        plural: { count: { one: 'Prévu', other: 'Prévu {?}×' } }
      }),
      rounds: 'Les jeux prévus',
      settings: 'Régler',
      span: {
        all: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} manche',
              other: '{?} manches'
            }
          }
        }),
        endless: 'jusqu’à ce que tu arrêtes',
        from: 'dès la manche {from:number}',
        last: 'manche {number:number}',
        race: 'jusqu’au premier arrivé',
        rest: 'manches {from:number} à {to:number}'
      },
      stamp: {
        beyond: 'Hors programme',
        count: '{count:number}×',
        first: 'En premier',
        next: 'Ensuite',
        now: 'En cours',
        once: 'Une fois',
        played: 'Jouée'
      },
      takenOut: 'Retiré de la partie : {name}',
      undo: 'Annuler'
    },
    eveningEnd: {
      finish: 'Arrivée',
      finishSummary: 'Premier arrivé',
      hint: {
        countOnTrack:
          'Arriver au bout ne l’arrête pas : on y attend la dernière manche.',
        finish: 'La partie s’arrête dès que quelqu’un atteint la dernière case.'
      },
      label: 'Fin de partie'
    },
    familyFriendly: {
      hint: {
        off: 'Le quiz peut tomber sur des questions réservées aux adultes.',
        on: 'Aucune question réservée aux adultes.'
      },
      label: 'Tout public',
      summaryOff: 'questions pour adultes comprises'
    },
    final: {
      nobody: 'Personne n’a marqué'
    },
    game: {
      label: 'À quoi on joue',
      prompt:
        'Choisis un jeu pour le prévoir. Tu pourras en ajouter d’autres pour les enchaîner.'
    },
    holdReveal: 'Attendre',
    homeContent: {
      music: {
        FRA: {
          beside: 'Mélangée',
          hint: {
            beside: 'De la musique française parmi le reste.',
            none: 'Pas de playlist française.',
            only: 'Que de la musique française, tant qu’il y en a.'
          },
          label: 'Musique française',
          none: 'Aucune',
          only: 'Seulement'
        },
        PRT: {
          beside: 'Mélangée',
          hint: {
            beside: 'De la musique portugaise parmi le reste.',
            none: 'Pas de playlist portugaise.',
            only: 'Que de la musique portugaise, tant qu’il y en a.'
          },
          label: 'Musique portugaise',
          none: 'Aucune',
          only: 'Seulement'
        }
      },
      questions: {
        FRA: {
          beside: 'Mélangées',
          hint: {
            beside: 'Des questions sur la France parmi les autres.',
            none: 'Aucune question propre à la France.',
            only: 'Que des questions sur la France, tant qu’il y en a.'
          },
          label: 'Questions sur la France',
          none: 'Aucune',
          only: 'Seulement'
        },
        PRT: {
          beside: 'Mélangées',
          hint: {
            beside: 'Des questions sur le Portugal parmi les autres.',
            none: 'Aucune question propre au Portugal.',
            only: 'Que des questions sur le Portugal, tant qu’il y en a.'
          },
          label: 'Questions sur le Portugal',
          none: 'Aucune',
          only: 'Seulement'
        }
      }
    },
    hostDecides: 'Tu décides',
    inPlay: defineTranslation('{count:plural} sur {total:number} en jeu', {
      plural: { count: { other: '{?}' } }
    }),
    /** Over the games the host judges however they are answered, last in the list to pick from. */
    judgedGames: 'Ces jeux, c’est toi qui les juges : tu ne joues pas.',
    judgedMark: {
      host: 'L’hôte juge',
      you: 'Tu juges sans jouer'
    },
    judgesGames:
      'Tu juges {games} toi-même : si tu joues aussi, tu passes ces manches.',
    keepPlaying: 'Continuer la partie',
    lineUp: {
      takeOut: 'Retirer'
    },
    needsGame: 'Choisis à quoi la table joue',
    needsPlayer: 'Il faut au moins quelqu’un à table',
    nextDuel: 'En duel',
    nextRound: 'Manche suivante',
    onTrial: 'En essai',
    panel: {
      close: 'Fermer le panneau',
      fold: 'Replier le panneau',
      label: 'Réglages',
      settled: 'Fixé pour la partie',
      tabs: {
        game: 'Jeu',
        players: 'Joueurs',
        room: 'Salle',
        stage: 'Partie',
        table: 'Règles'
      },
      unfold: 'Garder le panneau à côté'
    },
    playAgain: 'Rejouer',
    players: {
      count: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} joueur', other: '{?} joueurs' } }
      }),
      remove: 'Retirer de la table',
      removeNamed: 'Retirer <name>{nickname}</name>'
    },
    podium: {
      actions: '{nickname}, {standing} : changer ou retirer',
      change: '{nickname}, {standing}\u00a0: changer',
      empty:
        'Personne pour l’instant. Lis {code} à voix haute, ou montre le QR du grand écran.',
      more: '+{count:number}',
      roster: 'Joueurs',
      settings: 'Réglages',
      tied: 'à égalité'
    },
    points: {
      add: 'Ajouter',
      amount: 'Combien',
      erase: 'Effacer',
      give: 'Un point de plus pour {name}',
      label: 'Points',
      oneLess: '−1',
      oneMore: '+1',
      remove: 'Enlever',
      take: 'Un point de moins pour {name}',
      unit: 'points'
    },
    ready: {
      everyone: 'Tout le monde est prêt',
      hostAlone: {
        hint: {
          off: 'Dès que toute la table est prête, la partie se lance, enchaîne ses manches, montre les résultats et rejoue d’elle-même.',
          on: 'Personne n’a à dire qu’il est prêt : la partie, chaque manche, les résultats et la revanche partent quand tu les lances.'
        },
        label: 'Tu lances tout toi-même'
      }
    },
    recovery: {
      action: 'Tenir la table d’ici',
      description: 'Il est dans l’onglet Salle de la console, sous Cet écran.',
      field: 'Code de reprise',
      hint: 'À saisir ailleurs pour reprendre la table depuis là-bas.',
      invalid: 'Ce n’est pas un code de reprise.',
      refused: 'Ce code ne va pas avec cette table.',
      retry: 'Réessayer',
      reveal: 'Afficher le code de reprise'
    },
    reveal: 'Donner la réponse',
    roomScene: {
      here: {
        mark: 'Ici',
        name: 'Cet écran',
        playsToo: 'Et tu y joues.',
        runs: 'C’est cet écran qui tient la table.',
        showsGame: 'Il montre la partie et joue le son.',
        state: 'tu mènes'
      },
      label: 'La table vue de dessus',
      seat: {
        betweenRounds: 'Tu pourras prendre une place entre deux manches.',
        free: 'libre',
        launchSeats:
          'Personne ne s’est encore assis : lancer la partie te donne une place.',
        lines:
          'Tu mènes sans jouer. Prends une place pour répondre depuis cet écran, comme les autres depuis le leur.',
        name: 'Ta place',
        title: 'Jouer aussi',
        titleTaken: 'Ta place à table'
      },
      sound: {
        everywhere: 'Tous les écrans',
        here: 'Ici',
        identify: 'Montrer quel écran est lequel',
        playsOn: 'Joué sur',
        title: 'Le son',
        wall: 'Le grand écran',
        wallNumbered: 'Écran {number:number}'
      },
      table: {
        count: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} joueur',
              other: '{?} joueurs'
            }
          }
        }),
        empty: 'Personne à table pour l’instant',
        emptyButYou: 'Personne d’autre à table pour l’instant'
      },
      wall: {
        anotherLines:
          'Il montre la partie aussi. Ouvre Mêlée dessus, choisis « Devenir le grand écran », puis tape ici le code qu’il affiche.',
        anotherTitle: 'Un écran de plus',
        dismiss: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'Libérer le grand écran',
              other: 'Libérer les grands écrans'
            }
          }
        }),
        linesOff:
          'Pour l’instant, cet écran montre la partie et joue le son. Rien d’autre n’est nécessaire : on joue très bien comme ça.',
        linesOn: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'Il montre la partie. Cet écran-ci garde les commandes.',
              other: 'Ils montrent la partie. Cet écran-ci garde les commandes.'
            }
          }
        }),
        name: 'Le grand écran',
        off: 'aucun pour l’instant',
        on: defineTranslation('{count:plural}', {
          plural: { count: { one: 'branché', other: '{?} branchés' } }
        }),
        pairLines:
          'Ouvre Mêlée dessus et choisis « Devenir le grand écran », puis tape ici le code qu’il affiche.',
        pairTitle: 'Un écran à côté',
        tabTitle: 'Ou un onglet de celui-ci',
        titleOff: 'Mettre la partie sur un autre écran',
        titleOn: 'Le grand écran'
      }
    },
    roundCount: {
      open: 'Sans fin',
      openSummary: 'Jusqu’à ce que tu arrêtes',
      summary: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} manche', other: '{?} manches' } }
      })
    },
    rounds: 'Manches',
    saved: {
      door: 'Parties enregistrées',
      doorCount: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} enregistrée', other: '{?} enregistrées' }
        }
      }),
      doorEmpty: 'Enregistre celle-ci pour la relancer une autre fois',
      empty:
        'Aucune partie enregistrée pour l’instant. Donne un nom à celle-ci pour la relancer une autre fois.',
      endless: 'Sans fin',
      export: 'Exporter',
      forget: 'Oublier {name}',
      heading: 'Parties enregistrées',
      import: 'Importer',
      imported: defineTranslation('{evenings:plural} et {lines:plural}.', {
        plural: {
          evenings: {
            one: '{?} partie importée',
            other: '{?} parties importées',
            zero: 'Aucune partie importée'
          },
          lines: {
            one: '{?} défi ajouté',
            other: '{?} défis ajoutés',
            zero: 'aucun nouveau défi'
          }
        }
      }),
      importRefused: 'Ce fichier n’est pas un export de Mêlée.',
      inLobby: 'Une partie enregistrée se lance avant la première manche.',
      loaded: 'Partie chargée : « {name} »',
      name: 'Nom de la partie',
      replace: 'Remplacer',
      replaces:
        'Une partie est déjà enregistrée sous ce nom : celle-ci prend sa place.',
      rounds: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} manche', other: '{?} manches' } }
      }),
      run: 'Lancer {name}',
      save: 'L’enregistrer',
      savedOver: '« {name} » est à jour',
      saveOver: 'Enregistrer par-dessus',
      saveOverNamed: 'Enregistrer par-dessus « {name} »'
    },
    seat: {
      action: 'Prendre place',
      cost: {
        hiddenAnswer: 'Tu ne verras plus la réponse avant les autres.',
        sharedScreen: 'Tu cours sur l’écran que toute la table regarde.'
      },
      label: 'Jouer depuis cet écran, sous le nom de',
      leave: 'Rendre sa place',
      offer: 'Jouer depuis cet écran',
      sittingOut: 'Tu juges cette manche, tu rejoues à la suivante.',
      taken: 'Tu joues sous le nom de <name>{nickname}</name>.',
      withheld: {
        aloud:
          'Les équipes répondent à voix haute et tu les juges, donc pas de place ici.'
      }
    },
    seatCap: {
      tag: '{cap:number} au plus',
      warning:
        '{seats:number} dans la salle : {cap:number} au plus par manche, chacun son tour.'
    },
    seeResults: 'Voir les résultats',
    setup: {
      group: {
        room: 'La salle',
        table: 'Les règles'
      },
      roundInPlay: 'Les changements s’appliquent à la manche suivante',
      summary: {
        holdOpen: 'La suite quand tu veux'
      }
    },
    skipRound: 'Passer cette manche',
    speedBonus: {
      hint: {
        off: 'Seule la bonne réponse compte : elle rapporte les 100 points.',
        on: 'Une réponse parfaite rapporte 90, et la donner tôt ajoute jusqu’à 10.'
      },
      label: 'Bonus de vitesse',
      summaryOff: 'sans bonus de vitesse'
    },
    standings: 'Classement',
    startGame: 'À table\u00a0!',
    table: {
      arrivals: {
        chosen: '{count:number} à table, chacun choisit son équipe',
        drawn: '{count:number} à table, en attente du tirage',
        seats: '{count:number} à table, chacun son pion sur Départ'
      },
      evening: 'Partie en équipes',
      eveningSeats: 'Partie de jeux',
      more: '+{count:number}',
      rules: {
        points: defineTranslation(
          '{rounds:plural}\u00a0: l’équipe qui marque le plus gagne.',
          { plural: { rounds: { one: '{?} manche', other: '{?} manches' } } }
        ),
        pointsOpen: 'L’équipe qui marque le plus gagne.',
        seatTrack: defineTranslation(
          '{rounds:plural}, {length:number} cases : le plus avancé gagne.',
          { plural: { rounds: { one: '{?} manche', other: '{?} manches' } } }
        ),
        seatTrackOpen:
          '{length:number} cases, sans fin : le plus avancé à la fin gagne.',
        seatTrackRace: '{length:number} cases : le premier à l’arrivée gagne.',
        track: defineTranslation(
          '{rounds:plural}, {length:number} cases : l’équipe la plus avancée gagne.',
          { plural: { rounds: { one: '{?} manche', other: '{?} manches' } } }
        ),
        trackOpen:
          '{length:number} cases, sans fin : l’équipe la plus avancée à la fin gagne.',
        trackRace:
          '{length:number} cases : la première équipe à l’arrivée gagne.'
      }
    },
    verdict: {
      alsoSaid: 'Aussi répondu\u00a0:',
      right: 'Bonne réponse',
      showAnswer: 'Voir la réponse',
      wrong: 'Raté'
    }
  },
  innerclock: {
    counted: defineTranslation('{seconds:number} s', {
      number: {
        seconds: { maximumFractionDigits: 1, minimumFractionDigits: 1 }
      }
    }),
    deadOn: 'Pile-poil',
    endCount: 'Arrêter le compte',
    gap: defineTranslation('{seconds:number} s', {
      number: {
        seconds: {
          maximumFractionDigits: 1,
          minimumFractionDigits: 1,
          signDisplay: 'exceptZero'
        }
      }
    }),
    go: 'Compte.',
    home: {
      description:
        'Le grand écran annonce un nombre de secondes, puis tous les écrans se figent : pas d’horloge, rien qui bouge. Compte dans ta tête et appuie une seule fois quand tu penses y être — plus tu tombes près, plus tu marques. La table a le droit de te déconcentrer à voix haute.',
      rules: {
        first:
          'Un nombre de secondes s’affiche\u00a0: compte-les dans ta tête.',
        points:
          'Pile à l’heure rapporte 100 points, puis de moins en moins jusqu’à zéro à un quart de la cible, en avance comme en retard. Un seul appui, pas de seconde chance.',
        second:
          'Chaque écran se fige\u00a0: pas d’horloge, rien qui bouge. Appuie une fois quand tu penses y être. La table a le droit de te déconcentrer à voix haute.',
        third:
          'La réponse montre l’écart de chaque appui, en avance ou en retard.'
      }
    },
    howTo: 'Compte dans ta tête et appuie une seule fois.',
    name: 'Horloge interne',
    nobody: 'Personne n’a appuyé',
    play: 'Jouer à l’Horloge interne',
    press: 'Stop',
    pressed: 'C’est noté. Quelqu’un compte encore.',
    prompt: {
      after: 'secondes dans ta tête',
      before: 'Compte jusqu’à'
    },
    scoring:
      'Compte dans ta tête et appuie une fois. 100 points pile à l’heure, rien à un quart du compte d’écart — plus c’est près, plus ça paie.',
    silent: 'n’a pas appuyé',
    tagline: 'Compte dans ta tête. Arrête-toi pile.',
    target: {
      description: 'En secondes, de 10 à 180.',
      draw: 'Tirer au sort',
      label: 'Compter jusqu’à'
    }
  },
  invite: {
    action: 'Inviter',
    copied: 'Copié',
    copyCode: 'Copier le code',
    copyFailed: 'Copie impossible',
    copyLink: 'Copier le lien',
    documentTitle: 'Invitation — Mêlée',
    joinLate: 'Rejoins quand tu veux',
    nextRound: 'Qui arrive pendant une manche joue dès la suivante.',
    project: 'Afficher le QR code en grand',
    share: 'Partager',
    shareTitle: 'Rejoins la table {code} sur Mêlée',
    title: 'Scanne pour jouer',
    typeIt: 'À taper sur <address>{host}</address>',
    unknown: {
      description:
        'Ce code n’ouvre aucune table. Elle a peut-être été fermée, ou le code mal lu.',
      title: 'Aucune table ici'
    }
  },
  join: {
    host: {
      action: 'Ouvrir une table'
    },
    player: {
      action: 'Rejoindre',
      title: 'J’ai un code'
    },
    rightAway: {
      action: 'Jouer',
      as: 'Sous le nom de <name>{nickname}</name>',
      change: 'Changer',
      name: 'On t’appelle comment ?',
      starting: 'On installe la table…'
    },
    roomCode: {
      label: 'Code de la table',
      unknown: 'Aucune table sous ce code.',
      unsupportedCharacters:
        'Un code de table ne contient jamais {characters}.',
      wrongLength: defineTranslation('{length:plural}', {
        plural: {
          length: {
            one: 'Un code de table fait {?} caractère.',
            other: 'Un code de table fait {?} caractères.'
          }
        }
      })
    }
  },
  legal: {
    host: {
      body: 'Mêlée est hébergée, et ses tables tenues, par :',
      heading: 'Hébergeur',
      location:
        'Cloudflare, Inc. est une entreprise américaine. Les tables, les appairages des grands écrans et les rapports sont stockés dans ses centres de données de l’Union européenne ; ses journaux de requêtes sont gardés sur son réseau mondial. Ce qui sort de l’Union européenne en sort sous l’accord de traitement des données de Cloudflare, qui s’appuie sur le cadre de protection des données UE–États-Unis et sur les clauses contractuelles types de la Commission européenne.'
    },
    intro:
      'Qui publie Mêlée, ce qu’elle garde sur les gens qui jouent et pour combien de temps, et comment y changer quelque chose.',
    measurement: {
      body: 'Les visites sont comptées par un outil que j’ai construit et que je fais tourner moi-même, sur analytics.adrienlcp.com, sans cookie. Une page vue enregistre l’adresse de la page sans rien après, le nom du site d’où tu viens et si tu arrives d’ailleurs, la langue et le thème de ton navigateur, si sa fenêtre est celle d’un téléphone, d’une tablette ou d’un ordinateur, le pays que désigne ton adresse IP, si tu as touché, fait défiler ou tapé sur la page, si un programme pilotait le navigateur, et la vitesse à laquelle la page s’est dessinée. L’adresse IP elle-même n’est jamais gardée. Une clé tirée à neuf pour chaque page vue y rattache ton premier geste, puis est effacée : rien ne distingue un visiteur d’un autre, pas même d’une page à la suivante.',
      counted: 'Tes visites sont comptées, anonymement.',
      exemption:
        'Cette mesure ne demande pas de consentement selon les lignes directrices de la CNIL, et tu peux quand même la refuser pour ce navigateur.',
      heading: 'Mesure d’audience',
      refused: 'Tes visites ne sont pas comptées dans ce navigateur.',
      refusedByBrowser:
        'Ton navigateur envoie Global Privacy Control, tes visites ne sont donc jamais comptées.',
      retention: defineTranslation(
        'Chaque enregistrement est gardé {months:plural} au plus.',
        {
          plural: { months: { one: '{?} mois', other: '{?} mois' } }
        }
      ),
      saveFailed:
        'Ton navigateur n’a pas gardé ce choix. Réessaie, ou active Global Privacy Control.',
      storageBlocked:
        'Ce navigateur bloque le stockage des sites, un refus ne peut donc pas être gardé ici. Activer Global Privacy Control dans ton navigateur refuse la mesure sur tous les sites.',
      switch: 'Compter mes visites'
    },
    publisher: {
      address:
        'En tant qu’éditeur non professionnel, je donne l’identité de l’hébergeur à la place d’une adresse postale, comme le permet la loi pour la confiance dans l’économie numérique (LCEN).',
      body: 'Mêlée est publiée par {name}, un particulier, pas une entreprise. Tu peux m’écrire depuis <contact>cette page de contact</contact>.',
      heading: 'Éditeur'
    },
    rights: {
      bases:
        'Tenir la table que tu rejoins et retenir tes choix dans ton navigateur, c’est ce que tu as demandé à Mêlée (RGPD, article 6, paragraphe 1, b). Protéger le site des abus, les rapports d’erreur, les rapports que tu envoies et la mesure d’audience reposent sur son intérêt légitime à un site qui marche et qu’on n’inonde pas (article 6, paragraphe 1, f), auquel tu peux t’opposer.',
      body: 'Le RGPD te permet d’accéder à ce qui te concerne, de le rectifier, de l’effacer, d’en faire limiter l’usage, de le récupérer dans un format réutilisable ailleurs ou de t’opposer à son usage. L’essentiel vit dans ton navigateur, et effacer les données de ce site l’efface. Pour le reste, demande-le depuis <contact>la page de contact</contact> ; je réponds sous un mois.',
      complaint:
        'Si tu estimes que tes droits ne sont pas respectés, tu peux adresser une réclamation à la <authority>CNIL</authority>.',
      content:
        'Une table est privée : seuls ceux qui ont son code voient ce qui s’y écrit, et tout part quand la table se termine. Son hôte peut retirer n’importe quelle place, et tout contenu illicite vu sur Mêlée peut être signalé depuis <contact>la page de contact</contact>, avec le code de la table.',
      heading: 'Tes droits'
    },
    storage: {
      adminKey:
        'La clé de la page d’administration de l’éditeur, sur son propre appareil une fois qu’il l’a saisie, oubliée dès que le serveur la refuse.',
      analyticsOptOut:
        'Ton refus de la mesure d’audience, si tu la coupes plus bas.',
      bugReports:
        'Si tu appuies sur « Signaler un problème » dans le menu, cet écran envoie à Mêlée ce que tu y as tapé, s’il y a quelque chose, avec ce qu’il sait à ce moment-là : la chaîne d’identification complète du navigateur, l’appli dans laquelle il a été ouvert, la taille de l’écran, son zoom et ses marges de sécurité, ton thème et ta langue, l’adresse de la page, le code de la table, son jeu, sa phase et sa manche, la table telle que cet écran l’affiche — pseudos compris —, l’état de sa connexion, et ce que l’écran a traversé ces deux dernières minutes : redimensionnements, rotations, ouverture du clavier, le type de champ qui avait le focus — jamais ce qui y a été tapé — et ses erreurs. L’éditeur en est prévenu par un mail, reçu sur sa messagerie Gmail (Google), qui ne contient que le numéro du rapport et un lien vers lui : ni ta note, ni rien de ce que l’écran a envoyé. Rien ne part avant que tu appuies sur Envoyer, aucune adresse IP n’est gardée avec, et le rapport est supprimé au bout de 30 jours.',
      challengeLines:
        'Les défis que l’hôte a écrits à l’avance, et lesquels ont déjà été joués.',
      chat: 'Un message du tchat passe par le serveur pour s’afficher sur les écrans de la table. Il n’est pas gardé.',
      consoleId:
        'Un identifiant que cet appareil tire la première fois qu’il ouvre une table et envoie avec chaque table qu’il ouvre, sauf si tu as refusé la mesure d’audience : l’éditeur lit les tables d’un même appareil comme une seule session. Envoyé nulle part ailleurs, et tiré à nouveau au bout de 13 mois.',
      device:
        'Mêlée ne dépose aucun cookie. Ce qu’elle retient reste dans ton navigateur, pour ce site seulement, jusqu’à ce que tu l’effaces :',
      errorReports:
        'Quand quelque chose casse sur un écran — une page qui ne s’affiche pas, un extrait qui reste muet —, cet écran envoie un rapport à Mêlée : l’erreur et l’endroit du code où elle est survenue, l’adresse de la page, le nom et la version du navigateur, la taille de l’écran, le code de la table, son jeu, sa phase et sa manche, si l’écran joue le son, à quel volume et ce que le navigateur a répondu quand on l’a activé, et le type des derniers messages échangés, jamais leur contenu. Il ne contient ni pseudo, ni réponse, ni rien de ce que tu as tapé, ni adresse IP, et il est supprimé au bout de 30 jours. C’est ce qui permet de corriger une panne vue une seule fois sur une télé, pas une mesure d’audience : l’interrupteur de mesure d’audience plus bas ne l’arrête donc pas.',
      heading: 'Ce que Mêlée garde',
      history:
        'Cloudflare garde son propre historique de récupération derrière une suppression : jusqu’à 30 jours pour une table, 7 jours pour un rapport. Mêlée n’en restaure jamais rien.',
      hostSetup:
        'Comment tu as réglé la dernière table que tu as tenue, jeu par jeu, pour que la suivante s’ouvre pareil.',
      hostTokens:
        'La clé de chaque table que tu as ouverte, qui te permet de la reprendre depuis un autre écran. Oubliée au bout d’un jour.',
      locale: 'La langue que tu as choisie.',
      logs: 'Cloudflare garde un journal de chaque requête pendant sept jours, pour trouver ce qui a cassé : il contient ton adresse IP, à peu près où elle mène, le nom de ton navigateur et l’adresse demandée — le code de la table avec —, jamais un pseudo ni ce que tu as répondu.',
      mostlikelyLines:
        'Les questions de « Qui de nous ? » que l’hôte a écrites à l’avance, et lesquelles ont déjà été jouées.',
      nickname:
        'Le nom sous lequel tu as joué la dernière fois, pour que la table suivante le remplisse pour toi.',
      ownDevice:
        'Que cet appareil est celui de l’éditeur, s’il l’a indiqué sur sa page d’administration : les tables qu’il ouvre sont écartées des statistiques.',
      ownLineUpsHeight:
        'La hauteur de tes parties sur la page d’accueil, et la largeur de fenêtre où elle a été mesurée, pour que la visite suivante leur garde la place avant qu’elles ne s’affichent.',
      ownSound:
        'La table où tu as mis ou coupé le son sur cet écran, pour garder ton choix si la page se recharge.',
      panelFolded:
        'Si tu as replié le panneau à côté de la table que tu animes.',
      pawn: 'Le pion que tu as choisi la dernière fois — sa couleur et sa tête —, que la table suivante te donne si personne ne l’a déjà.',
      recentContent:
        'Les identifiants des questions, thèmes et morceaux tirés à tes dernières tables — les mille derniers —, envoyés avec la prochaine table que tu ouvres pour qu’elle tire d’abord autre chose.',
      recentTables:
        'Les parties des dernières tables que tu as tenues, avec le code de chacune, quand elle a été jouée et combien de manches elle a duré, pour en relancer une.',
      rounds:
        'Pour chaque manche jouée, Mêlée garde une ligne de chiffres : le jeu, sa rubrique, son niveau et sa langue, l’identifiant de ce qui a été tiré et son intitulé tel que Mêlée l’a écrit — un thème, une question, le titre et l’artiste d’un morceau —, le mode de réponse, combien ont joué, répondu et trouvé, le temps de réponse médian, combien ont choisi chaque proposition, combien ont pris chaque mise, combien d’écrans ont demandé à revoir la question et, pour chaque joueur reconnu seulement à la couleur et à la forme de son pion, la mise qu’il a prise, si sa réponse était juste ou à quelle distance elle tombait, en combien de temps il a répondu, ce que la manche lui a payé et de combien de cases il a avancé. Pour chaque table, à sa fermeture : sa durée, le plus grand nombre de joueurs, si un grand écran l’a affichée, ses jeux et son nombre de manches, comment elle s’est terminée, d’où elle a été ouverte, ses réglages et ceux de la partie toute prête qu’elle a chargée — jamais un mot tapé par l’hôte, ni le nom d’une partie, ni une playlist, ni une recherche, ni une catégorie à lui —, si un programme pilotait le navigateur qui l’a ouverte et, sauf si cet appareil refuse la mesure d’audience, l’identifiant qu’il a tiré pour lui-même avec son navigateur et son système, pour que les tables qu’un appareil ouvre à la suite se lisent comme une seule session, et la ville où Cloudflare situe sa connexion, pour savoir où Mêlée est joué — cette ville est effacée au bout de 30 jours. Les deux sont reliées par un identifiant tiré au hasard, jamais le code de la table, et ne contiennent ni pseudo, ni ta réponse elle-même, ni rien de ce que tu as tapé, ni adresse IP. Elles servent à corriger les questions et à équilibrer les jeux, et sont supprimées au bout de 13 mois.',
      savedEvenings:
        'Les parties que tu as enregistrées sous un nom, chaque jeu avec ses réglages, et leur déroulé, pour les relancer.',
      seats:
        'La place que tu occupes à chaque table rejointe, pour qu’un rechargement ou un écran verrouillé t’y ramène avec ton score. Oubliée au bout d’un jour.',
      server:
        'Tant qu’une table est jouée, les serveurs de Cloudflare la gardent : les pseudos autour, les réponses données, les scores, les réglages, les questions ou les phrases que la partie et l’hôte ont apportées, et la clé de chaque écran autour et de son hôte, gardée seulement sous une empreinte dont on ne peut pas retrouver la clé. Tout est supprimé quand l’hôte ferme la table, une heure après que le dernier écran l’a quittée, ou un jour après que quelqu’un y a joué pour la dernière fois, même si un écran reste ouvert. Il n’y a pas de compte, et rien de ce qui te concerne ne survit à la table, sauf un rapport qu’y envoie quelqu’un (plus bas).',
      session:
        'Celles-ci sont gardées pour l’onglet ouvert seulement, et partent quand il se ferme :',
      shelfChanges:
        'Les jeux que tu as cochés ou décochés sur l’étagère de l’accueil ; tous les autres restent cochés.',
      slateKeys:
        'Les réponses d’une ardoise que l’hôte a tapées à l’avance, avant d’ouvrir la table.',
      staleBuild:
        'Quand cet onglet s’est rechargé de lui-même sur une version plus récente du site, pour qu’il ne se recharge pas en boucle.',
      theme:
        'Le thème que tu as choisi : clair, sombre ou celui de ton système.',
      thinkalikeLines:
        'Les consignes de « Pense comme la table » que l’hôte a écrites à l’avance, et celles déjà jouées.',
      volume:
        'Le dernier volume réglé depuis cet écran : celui du son qu’il joue pour toi, et celui où démarre la prochaine table qu’il ouvre.',
      wallKeys:
        'La clé avec laquelle chaque grand écran a été associé à une table, qui le laisse revenir après un redémarrage et n’ouvre rien d’autre. Oubliée au bout d’un jour.',
      wallSessions:
        'Quel grand écran est cet onglet, pour qu’un rechargement le garde et qu’un deuxième onglet soit un autre écran.'
    },
    thirdParties: {
      assistant:
        'Si tu prépares la partie avec un assistant, son éditeur envoie à Mêlée ce qu’il a composé — la partie, et les questions qu’il a écrites pour toi, comme un quiz sur ta famille — et reçoit un lien en retour. Mêlée n’en garde rien au passage : les questions ne voyagent que dans le lien, et dans une table ouverte depuis lui elles durent autant que cette table. Ce que tu dis à l’assistant relève des conditions de son propre éditeur.',
      cloudflare:
        'Cloudflare, l’hébergeur, reçoit ton adresse IP à chaque requête, pour livrer la page et protéger le site des abus. La plupart des requêtes — ouvrir ou rejoindre une table, appairer un grand écran, une recherche, une pochette, un extrait, un test du son, un rapport — sont comptées sur ton adresse IP pendant une minute, pour que personne ne puisse inonder le site ; l’adresse elle-même n’est jamais gardée.',
      deezer:
        'Le blind test prend sa musique chez Deezer. Ce que l’hôte recherche, ou la playlist qu’il donne, est envoyé à Deezer par le serveur de Mêlée, sans rien sur toi. Les pochettes d’album passent elles aussi par le serveur de Mêlée, comme les extraits de 30 secondes quand tu mets le son sur ton écran de joueur : Deezer ne reçoit rien de toi. L’écran qui porte le son de la table, lui, les charge directement depuis les serveurs de Deezer, comme l’écran de l’hôte ou un grand écran où l’on met aussi le son : Deezer reçoit donc l’adresse IP et le nom du navigateur de ces écrans-là. <policy>La politique de confidentialité de Deezer</policy> s’y applique.',
      google:
        'Quand quelqu’un envoie un rapport depuis le menu, un mail m’en prévient sur Gmail. Google n’y voit que le numéro du rapport et un lien que je suis seul à pouvoir ouvrir.',
      heading: 'Qui d’autre reçoit tes données',
      nobodyElse:
        'Aucun autre service n’est appelé. Les polices sont servies par Mêlée elle-même, et le QR code est dessiné dans ton navigateur.'
    },
    title: 'Mentions légales et confidentialité'
  },
  lights: {
    board: 'La grille',
    cell: {
      dark: 'Vide',
      lit: 'Carré',
      trap: 'Croix'
    },
    hasTraps: 'Pièges',
    home: {
      description:
        'Une grille de neuf cases sur l’écran de chacun, un seul carré à la fois : attrape-le et le suivant apparaît ailleurs. Vingt secondes pour en attraper le plus possible, et de temps en temps une croix apparaît en même temps : appuie dessus et ta grille se bloque une seconde. Le grand écran montre la course, une barre par joueur, qui monte à chaque carré.'
    },
    howTo: 'Attrape le carré allumé, puis le suivant.',
    instruction: {
      plain: 'Attrape le carré.',
      trapped: 'Attrape le carré, évite la croix.'
    },
    name: 'Lumières',
    play: 'Jouer à Lumières',
    race: 'La course',
    scoring:
      'Chaque carré attrapé compte : qui en attrape le plus dans la manche marque 100 points, moitié moins en marque 50.',
    tagline: 'Attrape le carré. Puis le suivant.',
    trapped: 'Piège · 1 s',
    traps: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} piège', other: '{?} pièges' } }
    }),
    window: 'Durée'
  },
  lineUpColours: {
    label: 'Couleur',
    labelOf: 'Couleur de « {name} »',
    names: {
      apricot: 'Abricot',
      blue: 'Bleuet',
      coral: 'Corail',
      lilac: 'Lilas',
      lime: 'Citron vert',
      mint: 'Menthe',
      rose: 'Rose',
      sky: 'Ciel',
      sun: 'Soleil'
    },
    none: 'Sans couleur'
  },
  loading: 'Chargement…',
  longestword: {
    bestSaid: defineTranslation('Il y avait {word}, {count:plural}', {
      plural: { count: { one: '{?} lettre', other: '{?} lettres' } }
    }),
    draw: 'Le tirage',
    drawSaid: 'Le tirage : {letters}',
    emptyWord: 'Ton mot, vide',
    erase: 'Effacer',
    home: {
      description:
        'Neuf lettres s’affichent sur tous les écrans. Chacun tape le mot le plus long qu’il peut en tirer, chaque lettre une fois, autant de mots qu’il veut : seul le plus long compte. La pièce voit la longueur du mot de chacun, jamais le mot, jusqu’à ce que la révélation donne le plus long que cachait le tirage.',
      rules: {
        first: 'Neuf lettres s’affichent sur chaque écran.',
        points:
          'Un mot aussi long que le plus long possible prend les 100 points. Un plus court est payé selon sa longueur face à ce record, si bien qu’un tirage difficile n’est pas une manche perdue.',
        second:
          'Chacun tape le mot le plus long qu’il peut former avec, chaque lettre une seule fois. Essaie autant de mots que tu veux\u00a0: seul le plus long compte.',
        third:
          'Le grand écran montre la longueur du mot de chacun, jamais le mot, jusqu’à ce que la réponse donne le plus long que le tirage permettait.'
      }
    },
    howTo: 'Écris le mot le plus long avec neuf lettres.',
    kept: ', le mot gardé',
    language: 'Mots en',
    name: 'Mot le plus long',
    noWord: 'Aucun mot',
    play: 'Jouer à Mot le plus long',
    ranking: 'Le mot le plus long de chacun',
    refusal: {
      already_buzzed: 'Ton mot est déjà aussi long que le plus long du tirage.',
      letter_not_in_draw: 'Une lettre manque au tirage, ou sert deux fois.',
      not_in_dictionary: 'Pas dans le dictionnaire.',
      not_one_word: 'Un seul mot, des lettres seulement.'
    },
    reveal: {
      alsoLong: defineTranslation('{length:plural} : {words}', {
        plural: { length: { one: 'En {?} lettre', other: 'En {?} lettres' } }
      }),
      title: 'Il y avait'
    },
    roundDuration: 'Temps pour chercher',
    scoring:
      'Ton mot le plus long est payé selon sa longueur face au plus long du tirage : aussi long, il rapporte 100 points, plus court, moins, et trois lettres ou moins ne rapportent rien.',
    seat: 'Ton mot le plus long',
    send: 'Envoyer',
    shuffle: 'Mélanger',
    tagline: 'Neuf lettres, un mot, le plus long possible.',
    tower: {
      best: defineTranslation('{name} : un mot de {count:plural}', {
        plural: { count: { one: '{?} lettre', other: '{?} lettres' } }
      }),
      none: '{name} : pas encore de mot'
    },
    typing: 'Ton mot : {word}',
    words: 'Tes mots acceptés'
  },
  makenumber: {
    distance: 'à {distance:number}',
    exact: 'Le compte est bon !',
    hint: 'Choisis une plaque, un signe, puis une autre plaque.',
    home: {
      description:
        'Six plaques et un nombre à trouver s’affichent sur tous les écrans. Chacun assemble les plaques deux à deux — addition, soustraction, multiplication, division — vers le nombre, autant de calculs qu’il veut : seul le plus proche compte. La pièce voit le nombre de chacun, jamais comment il l’a fait, jusqu’à ce que la révélation montre le plus court chemin que permettaient les plaques.',
      rules: {
        first:
          'Six plaques et un nombre à atteindre s’affichent sur chaque écran.',
        points:
          'Le compte exact rapporte les 100 points. Chaque unité d’écart en retire un dixième, et à dix d’écart on ne marque rien. Seul un compte exact court après le chrono pour le dernier dixième.',
        second:
          'Chacun combine les plaques deux par deux, en additionnant, soustrayant, multipliant ou divisant, pour s’approcher le plus possible du but. Seul ton meilleur résultat compte.',
        third:
          'Le grand écran montre le nombre de chacun, jamais le calcul, jusqu’à ce que la réponse écrive le chemin le plus court que les plaques permettaient.'
      }
    },
    howTo: 'Combine les plaques pour t’approcher du nombre.',
    kept: ', le calcul gardé',
    made: ', plaque calculée',
    name: 'Le compte est bon',
    nearest: {
      exact: 'bon',
      exactSeat: '{name} : le compte est bon',
      label: 'Le nombre de chacun, du plus proche au plus loin',
      seat: '{name} : {value:number}, à {distance:number}',
      waiting: 'pas encore',
      waitingSeat: '{name} : pas encore de nombre'
    },
    operator: {
      add: 'Plus',
      divide: 'Divisé par',
      multiply: 'Fois',
      subtract: 'Moins'
    },
    operators: 'Les opérations',
    play: 'Jouer au Compte est bon',
    rack: 'Tes plaques',
    refusal: {
      already_buzzed: 'Le compte est déjà bon : rien à envoyer de plus.',
      invalid_calculation: 'Ce calcul ne tombe pas juste avec ces plaques.'
    },
    reveal: {
      none: 'Aucun calcul',
      ranking: 'Le calcul de chacun, du plus proche au plus loin',
      shortest: 'Le plus court, pour {target:number}',
      unsent: 'pas envoyé',
      yours: 'Ton calcul'
    },
    roundDuration: 'Temps pour compter',
    scoring:
      'Ton calcul le plus proche est payé selon l’écart : le nombre exact rapporte 100 points, chaque unité d’écart dix de moins, et dix d’écart ou plus ne rapportent rien.',
    seat: 'Ton compte',
    send: 'Envoyer',
    sends: 'Tes calculs envoyés',
    startOver: 'Tout reprendre',
    tagline: 'Six plaques, un nombre, toutes les opérations.',
    target: 'Le nombre à trouver : ',
    tilesSaid: 'Les plaques : {tiles}. Le nombre à trouver : {target:number}.',
    undo: 'Défaire',
    work: 'Ton calcul en cours'
  },
  matchsticks: {
    duration: 'Temps par énigme',
    goal: {
      biggest: 'Déplace une allumette pour faire le plus grand nombre',
      equation: 'Déplace une allumette pour que l’égalité soit juste',
      smallest: 'Déplace une allumette pour faire le plus petit nombre'
    },
    goals: {
      biggest: 'Plus grand nombre',
      equation: 'Égalités',
      label: 'Énigmes',
      smallest: 'Plus petit nombre'
    },
    home: {
      description:
        'Une égalité fausse dessinée en allumettes — ou un nombre à rendre le plus grand, ou le plus petit, possible. Chacun prend une allumette sur son écran et la pose ailleurs : la bonne réponse rapporte le plus, les nombres suivants un peu moins. Ou à voix haute : le premier à buzzer dit quelle allumette bouge et où, et l’hôte tranche. Chaque énigme est tirée à neuf, le jeu ne s’épuise jamais, et toutes ont une réponse.',
      rules: {
        first:
          'Une égalité fausse dessinée en allumettes s’affiche, ou un nombre à rendre le plus grand, ou le plus petit, possible en un seul geste.',
        points:
          'La bonne réponse rapporte les 100 points, et les deux meilleurs nombres suivants marquent encore. Seul un déplacement parfait court après le chrono pour le dernier dixième.',
        second:
          'Chacun prend une allumette sur son écran et la pose ailleurs, jusqu’à rendre l’égalité juste ou trouver le meilleur nombre.',
        third:
          'Ou à voix haute\u00a0: le premier qui buzze dit quelle allumette bouge et où, et l’hôte dit juste ou faux. Chaque énigme est tirée à neuf, et chacune a une solution.'
      }
    },
    howTo: {
      buzzer: 'Buzze dès que tu sais quelle allumette déplacer.',
      move: 'Déplace une seule allumette pour trouver la solution.'
    },
    move: {
      groove:
        'Place vide {slot}, dans le {glyph} en position {position:number}',
      label: 'Les allumettes',
      layDown: 'Pose-la maintenant sur une place vide.',
      pickUp: 'Prends une allumette et pose-la ailleurs.',
      placed: 'Valide ce coup, ou déplace encore une allumette.',
      send: 'Valider',
      sent: 'Ton coup est parti. On attend les autres.',
      slot: {
        a: 'en haut',
        b: 'en haut à droite',
        c: 'en bas à droite',
        d: 'en bas',
        e: 'en bas à gauche',
        f: 'en haut à gauche',
        g: 'au milieu',
        h: 'à plat',
        v: 'debout'
      },
      stick: 'Allumette {slot}, dans le {glyph} en position {position:number}',
      undo: 'La remettre',
      unreadable: 'Des allumettes qui ne forment ni chiffres ni signes'
    },
    name: 'Allumettes',
    numberRule: {
      buzzer:
        'Seul le meilleur nombre compte. Un nombre ne commence jamais par 0.',
      move: 'Un nombre ne commence jamais par 0.'
    },
    play: 'Jouer aux Allumettes',
    reveal: {
      right: 'juste',
      second: 'deuxième meilleur',
      short: 'mieux, mais pas assez',
      third: 'troisième meilleur',
      title: 'Le déplacement :',
      wrong: 'raté',
      yours: 'Ton coup :'
    },
    scoring:
      'Une allumette à déplacer. Le premier à buzzer dit son coup à voix haute, et l’hôte tranche — 100 points s’il a raison.',
    scoringMove:
      'Une allumette à déplacer, tout le monde en même temps. La bonne réponse vaut 100 points — sur un nombre, la suivante 67 et la troisième 33.',
    tagline: 'Une allumette bouge. Trouve laquelle.'
  },
  menu: {
    build: 'Version {build}',
    buildDated: 'Version du {date} · {build}',
    fullscreen: {
      enter: 'Plein écran',
      exit: 'Quitter le plein écran'
    },
    home: 'Accueil',
    install: {
      action: 'Installer Mêlée',
      apple: 'Pour l’installer : Partager, puis « Sur l’écran d’accueil ».'
    },
    label: 'Menu',
    leaveRoom: 'Quitter la table',
    nickname: {
      action: 'Changer',
      field: 'Nouveau pseudo',
      label: 'Pseudo'
    },
    reload: 'Recharger',
    report: {
      attached:
        'Part avec ce que cet écran sait : le navigateur, sa taille, la table, et ses deux dernières minutes.',
      failed: 'Ça n’est pas parti. Réessaie.',
      field: 'Ce qui s’est passé (facultatif)',
      label: 'Signaler un problème',
      retry: 'Réessayer',
      send: 'Envoyer',
      sent: 'Merci, c’est envoyé.',
      tooSoon: 'Un rapport vient de partir. Réessaie dans une minute.'
    },
    sound: {
      off: 'Couper le son',
      on: 'Mettre le son',
      volume: 'Volume'
    },
    thisDevice: {
      qrCode: {
        action: 'Afficher',
        description: 'Pour un écran à l’entrée, sans rejoindre la partie.',
        label: 'Afficher le QR code d’une table'
      },
      wall: {
        label: 'Devenir le grand écran'
      }
    }
  },
  mostlikely: {
    ballot: {
      label: 'C’est qui ?',
      sent: 'Ton vote est parti. On attend les autres.',
      you: 'Toi'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} question maison', other: '{?} questions maison' }
        }
      }),
      spent: 'Questions maison épuisées'
    },
    home: {
      description:
        'Une phrase s’affiche — qui a le plus de chances de parler à ses plantes ? — et chacun vote pour quelqu’un de la table, soi-même compris. Personne ne voit les votes avant le dévoilement, qui montre qui a voté pour qui, et tous ceux qui ont voté comme la table marquent.',
      rules: {
        first:
          'Une phrase s’affiche sur les gens autour de la table\u00a0: qui est le plus susceptible de parler à ses plantes\u00a0?',
        points:
          'Tous ceux qui ont voté comme la table, pour la personne qui a eu le plus de voix, marquent 100 points. Si chaque vote part ailleurs, la table n’a choisi personne.',
        second:
          'Chacun vote pour une personne de la table, soi-même compris. Personne ne voit les votes avant la réponse.',
        third:
          'La réponse montre qui a voté pour qui, et qui la table a choisi.'
      }
    },
    howTo: 'Lis la phrase et vote pour quelqu’un de la table.',
    name: 'Qui de nous ?',
    own: {
      add: 'Ajouter',
      description:
        'Tirées avant la banque, dans cet ordre, même sur une manche qui se lance seule. Gardées sur cet appareil.',
      field: 'Question {index:number}',
      new: 'Une nouvelle question',
      newPlaceholder: 'Qui de nous serait capable de…',
      played: 'Jouée',
      remove: 'Retirer la question {index:number}',
      summary: '{count:number} à venir',
      title: 'Tes questions'
    },
    play: 'Jouer à Qui de nous ?',
    reveal: {
      chose: 'La table a choisi',
      nobody: 'Personne : les voix sont parties dans tous les sens.',
      votedBy: 'Ont voté pour',
      votes: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} voix', other: '{?} voix' } }
      }),
      yourVote: 'Ton vote'
    },
    roundDuration: 'Temps pour voter',
    scoring:
      'Une phrase sur l’un de vous s’affiche et chacun vote pour quelqu’un, soi-même compris. Vote comme la table et tu marques 100 points. Pas de bonus de vitesse.',
    tagline: 'Une phrase, l’un de vous. C’est qui ?'
  },
  mysteryword: {
    found: {
      stillLooking: 'Cherchent encore',
      title: defineTranslation('Trouvé en {count:plural}', {
        plural: { count: { one: '{?} essai', other: '{?} essais' } }
      })
    },
    grid: 'Tes essais',
    home: {
      description:
        'Un mot est caché, sa première lettre et sa longueur sur tous les écrans. Six essais chacun pour le trouver, chaque lettre colorée : bien placée, ailleurs dans le mot, ou absente. La table voit toutes les grilles en couleurs, jamais les lettres.',
      rules: {
        first:
          'Un mot est caché. Chaque écran affiche sa première lettre et sa longueur.',
        points:
          'Trouver le mot au premier ou au deuxième essai rapporte les 100 points. Chaque essai suivant rapporte moins, et un mot jamais trouvé ne rapporte rien. La table joue dans une seule langue à la fois.',
        second:
          'Chacun a six essais. Après chacun, chaque lettre se colore\u00a0: bien placée, ailleurs dans le mot, ou absente.',
        third:
          'Le grand écran montre la grille de chacun en couleurs, jamais les lettres\u00a0: la table suit la course sans rien gâcher.'
      }
    },
    howTo: 'Trouve le mot caché en six essais.',
    keyboard: {
      erase: 'Effacer',
      label: 'Lettres',
      send: 'Valider'
    },
    language: 'Mots en',
    legend: {
      absent: 'absente',
      placed: 'bien placée',
      present: 'ailleurs'
    },
    length: '{count:number} lettres',
    lengths: '{lengths} lettres',
    mark: {
      absent: 'absente du mot',
      placed: 'bien placée',
      present: 'ailleurs dans le mot'
    },
    name: 'Mot mystère',
    notFound: 'Pas trouvé',
    play: 'Jouer à Mot mystère',
    refusal: {
      not_in_dictionary: 'Pas dans le dictionnaire.',
      not_one_word: 'Un seul mot, des lettres seulement.',
      wrong_first_letter: 'Le mot commence par la lettre donnée.',
      wrong_length: 'Remplis toutes les lettres d’abord.'
    },
    reveal: {
      title: 'Le mot était'
    },
    roundDuration: 'Temps pour le trouver',
    scoring:
      'Un mot trouvé au premier ou au deuxième essai rapporte 100 points, puis 85, 70, 55 et 40 aux essais suivants ; un mot pas trouvé ne rapporte rien.',
    skeleton: '{length:number} lettres, commence par {letter}',
    spent: {
      detail: 'Le mot reste caché jusqu’à la fin de la manche.',
      title: 'Plus d’essai'
    },
    tagline: 'Six essais pour trouver le mot caché.',
    tower: {
      found: defineTranslation('{name} : trouvé en {count:plural}', {
        plural: { count: { one: '{?} essai', other: '{?} essais' } }
      }),
      searching: defineTranslation('{name} : {placed:plural}, {count:plural}', {
        plural: {
          count: { one: '{?} essai', other: '{?} essais' },
          placed: { one: '{?} bien placée', other: '{?} bien placées' }
        }
      }),
      tries: '{used:number}/{count:number}'
    },
    typing: 'Ton essai : {word}',
    wallLegend:
      'Une marche par lettre bien placée, sur le meilleur essai de chacun',
    wordLength: 'Lettres'
  },
  navigation: {
    back: 'Retour aux jeux',
    skipToContent: 'Aller au contenu'
  },
  notFound: {
    description: 'La partie est finie, ou le code a été mal tapé.',
    documentTitle: 'Personne ici — Mêlée',
    title: 'Personne ici'
  },
  notice: {
    dismiss: 'Fermer',
    soundCheck: {
      blocked: 'Le navigateur a refusé le son ici.',
      catalogue:
        'Le catalogue de musique ne répond pas. Réessaie dans un instant.',
      heard: 'Le son passe ici.',
      onWall: {
        blocked:
          'Le grand écran reste muet tant que personne n’y appuie sur Lancer le son.',
        heard: 'Le son passe sur le grand écran.',
        stalled:
          'La musique reste bloquée au chargement sur le grand écran. Vérifie la connexion de cet écran.',
        unreachable:
          'Le grand écran n’arrive pas à charger la musique. Un bloqueur de pub, la protection contre le pistage du navigateur ou un filtre réseau la bloque souvent : autorise ce site sur cet écran.'
      },
      stalled:
        'La musique reste bloquée au chargement ici. Vérifie la connexion de cet écran.',
      start: 'Lancer le son',
      tooMany: 'Ça fait beaucoup d’essais. Attends une minute et réessaie.',
      unreachable:
        'La musique ne charge pas ici. Un bloqueur de pub, la protection contre le pistage du navigateur ou un filtre réseau la bloque souvent : autorise ce site.'
    }
  },
  pairsbrawl: {
    board: 'Le plateau',
    card: {
      down: 'Carte {index:number}, cachée',
      shown: 'Carte {index:number}, {picture}, montrée par {name}',
      won: 'Carte {index:number}, {picture}, trouvée par {name}'
    },
    cleared: 'Toutes trouvées',
    home: {
      description:
        'Un seul plateau de cartes face cachée, le même sur tous les écrans, et tout le monde retourne en même temps. Deux cartes pareilles, et la paire est à toi. Une carte retournée se montre à toute la table quelques instants\u00a0: garde l’œil sur ce que les autres découvrent. Au-delà de huit joueurs, la table joue par vagues, une manche chacune.',
      rules: {
        first:
          'Le même plateau de cartes face cachée s’affiche sur chaque écran.',
        points:
          'Chacun gagne selon ses paires : 100 points pour qui en a trouvé le plus, moitié moins pour qui en a trouvé moitié moins.',
        second:
          'Tout le monde retourne des cartes en même temps, et chaque carte retournée se montre à toute la table quelques instants.',
        third:
          'Deux cartes pareilles retournées par le même joueur lui donnent la paire. La manche s’arrête quand toutes sont prises.'
      }
    },
    howTo: 'Retourne les cartes et trouve les paires avant les autres.',
    left: defineTranslation('{count:plural}', {
      plural: {
        count: { one: '{?} paire à trouver', other: '{?} paires à trouver' }
      }
    }),
    mine: 'Tes paires',
    name: 'Paires',
    noPair: 'Aucune paire',
    pairs: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} paire', other: '{?} paires' } }
    }),
    picture: {
      anchor: 'ancre',
      apple: 'pomme',
      bell: 'cloche',
      boat: 'bateau',
      cloud: 'nuage',
      cup: 'tasse',
      fish: 'poisson',
      heart: 'cœur',
      house: 'maison',
      key: 'clé',
      leaf: 'feuille',
      moon: 'lune',
      star: 'étoile',
      sun: 'soleil',
      tree: 'sapin',
      umbrella: 'parapluie'
    },
    play: 'Jouer à Paires',
    rule: 'Retourne deux cartes : si elles sont pareilles, la paire est à toi. Tout le monde joue en même temps.',
    scoring:
      'Chacun gagne selon ses paires : 100 points pour qui en a trouvé le plus, moitié moins pour qui en a trouvé moitié moins.',
    standings: 'Les paires de chacun',
    status: {
      done: 'Toutes les paires sont trouvées',
      find: 'Trouve l’autre {picture}',
      held: 'Montrée par {name} : attends qu’elle se retourne',
      idle: 'Retourne une carte',
      late: 'Trop tard : {name} l’a eue avant toi',
      miss: 'Pas pareilles : elles se retournent',
      pair: 'Une paire de plus : elle est à toi !',
      won: 'Déjà trouvée par {name}'
    },
    tagline: 'Un seul jeu de cartes, tout le monde en même temps.',
    watching: 'Ta tablée joue une autre manche : regarde le plateau.',
    wave: 'Tablée {index:number} sur {count:number}'
  },
  pawn: {
    betweenRounds: 'Il se change entre deux manches, pas pendant.',
    colour: {
      pawn1: 'Rouge',
      pawn2: 'Bleu',
      pawn3: 'Jaune',
      pawn4: 'Vert',
      pawn5: 'Violet',
      pawn6: 'Orange',
      pawn7: 'Rose',
      pawn8: 'Turquoise',
      pawn9: 'Anis',
      pawn10: 'Marron',
      pawn11: 'Fuchsia',
      pawn12: 'Ciel'
    },
    head: {
      point: 'tête pointue',
      round: 'tête ronde',
      square: 'tête carrée'
    },
    label: {
      seat: 'Mon pion',
      team: 'Le pion de mon équipe'
    },
    piece: '{colour}, {head}',
    press: {
      label: 'Couleur',
      sheet: 'Ton nom et ton pion'
    },
    taken: '{pawn}, déjà pris',
    takenBy: '{pawn}, pris par {holder}',
    teamHint: 'Toute ton équipe change de couleur avec lui.'
  },
  petitbac: {
    category: {
      animal: 'Animal',
      bodyPart: 'Partie du corps',
      brand: 'Marque',
      cartoonCharacter: 'Personnage de dessin animé',
      cheese: 'Fromage',
      city: 'Ville',
      clothing: 'Vêtement',
      colour: 'Couleur',
      country: 'Pays',
      dish: 'Plat',
      drink: 'Boisson',
      famousPerson: 'Personne célèbre',
      fictionalCharacter: 'Personnage de fiction',
      film: 'Film',
      firstName: 'Prénom',
      fruitOrVegetable: 'Fruit ou légume',
      gift: 'Cadeau',
      hobby: 'Loisir',
      instrument: 'Instrument de musique',
      job: 'Métier',
      kitchenThing: 'Dans une cuisine',
      lateExcuse: 'Excuse pour un retard',
      personalityTrait: 'Trait de caractère',
      plant: 'Plante',
      series: 'Série',
      singer: 'Chanteur ou chanteuse',
      sport: 'Sport',
      thingInABag: 'Dans un sac',
      tool: 'Outil',
      toy: 'Jouet',
      vehicle: 'Véhicule'
    },
    home: {
      description:
        'Une lettre tombe et chaque écran reçoit la même grille — un pays, un animal, un prénom — à remplir de mots qui commencent par elle. Le premier qui a tout rempli peut crier stop. Puis la table vote catégorie par catégorie, et un mot que personne d’autre n’a écrit rapporte double.',
      rules: {
        first:
          'Une lettre s’affiche, et chaque écran reçoit la même grille de catégories\u00a0: un pays, un animal, un prénom, et d’autres.',
        points:
          'La grille vaut 100 points, partagés entre ses catégories. Un mot que personne d’autre n’a écrit prend toute la part, un mot écrit aussi par un autre en prend la moitié. Le petit bac de toujours, sans papier ni crayon.',
        second:
          'Chacun remplit sa grille avec des mots qui commencent par cette lettre. Le premier qui a fini peut dire stop.',
        third:
          'Puis la table vote, catégorie par catégorie, sur les mots qui comptent.'
      }
    },
    host: {
      callStop: 'Dire stop',
      cancelStop: 'Annuler le stop',
      nextCategory: 'Catégorie suivante',
      toScores: 'Voir les scores'
    },
    howTo: 'Sur chaque ligne, écris un mot qui commence par la lettre.',
    letter: 'Lettre {letter}',
    name: 'Petit Bac',
    play: 'Jouer au Petit Bac',
    reveal: {
      outcome: {
        empty: 'Vide',
        offLetter: 'Pas un {letter}',
        refused: 'Ne compte pas',
        shared: 'Partagée',
        unique: 'Personne d’autre'
      },
      strike: 'Rayer : {answer}',
      strikeHint: 'Choisis un mot pour le rayer ou le remettre',
      title: 'Ta feuille'
    },
    scoring:
      'Une lettre, un mot par catégorie. La grille vaut 100 points, partagés à parts égales entre ses catégories, et la table vote sur chaque réponse : celle que personne d’autre n’a écrite rapporte toute sa part, une réponse partagée la moitié.',
    setup: {
      add: 'Ajouter',
      bank: 'Toutes prêtes',
      categories: 'Catégories',
      count: 'Catégories par manche',
      drawn: 'Nouvelles à chaque manche',
      duration: 'Temps pour écrire',
      fixed: 'Les mêmes à chaque manche',
      letters: 'Lettres qui peuvent tomber',
      new: 'Une catégorie à toi',
      newPlaceholder: 'Un truc vert',
      own: 'Tes catégories',
      remove: 'Retirer {label}',
      stop: 'Une feuille pleine peut dire stop',
      summary: defineTranslation(
        '{count:plural} · entre {min:number} et {max:number}',
        {
          plural: { count: { one: '{?} catégorie', other: '{?} catégories' } }
        }
      )
    },
    sheet: {
      field: '{category}, en {letter}',
      label: 'Ta feuille'
    },
    stop: {
      barred: 'Ton stop a été annulé : les autres finissent la manche.',
      called: '<name>{nickname}</name> a dit stop',
      calledByHost: 'L’hôte a dit stop',
      calledByYou: 'Tu as dit stop',
      filling: 'Stop · {filled:number}/{count:number}',
      offLetter: 'Pour dire stop, chaque ligne doit commencer par {letter}.',
      press: 'Stop !'
    },
    tagline: 'Une lettre. Remplis chaque ligne.',
    vote: {
      done: 'J’ai fini',
      doneCount: defineTranslation(
        '{done:plural} · le vote passe à la suite quand tout le monde a fini',
        { plural: { done: { one: '{?} a fini', other: '{?} ont fini' } } }
      ),
      moveOn: 'Le vote passe à la suite quand tout le monde a fini.',
      of: '{index:number} sur {count:number}',
      refuse: 'Ne compte pas',
      refuseRow: 'Ne compte pas : {answer}',
      yours: 'La tienne'
    },
    wall: {
      against: '{refusals:number} contre',
      grid: 'Les feuilles de la manche, lettre {letter}',
      legendNothing: 'Ne compte pas, pas un {letter} ou vide · rien',
      lines: 'Les catégories',
      progress: '{filled:number}/{count:number}',
      roundTotal: 'Manche',
      sheets: 'Lignes remplies'
    }
  },
  player: {
    away: 'hors ligne',
    back: 'de retour à table',
    choosingGame: 'L’hôte choisit un jeu',
    final: {
      placing: 'Tu finis',
      rank: defineTranslation('{rank:plural}', {
        plural: {
          rank: {
            one: '{?}er',
            other: '{?}e',
            type: 'ordinal'
          }
        }
      })
    },
    gameOver: {
      detail: 'En attente des résultats',
      title: 'Fin de la partie'
    },
    guest: {
      name: 'Invité {number:number}',
      rename: 'OK'
    },
    lineUp: {
      ready: 'Prêt',
      start: 'Lancer'
    },
    midRound:
      'Manche\u00a0en\u00a0cours. Tu\u00a0joues\u00a0à\u00a0la\u00a0prochaine.',
    nickname: {
      action: 'Rejoindre',
      label: 'Pseudo',
      takeBack: {
        action: 'Reprendre ma place',
        question: 'C’est toi ? Ta place t’attend, avec tes points.'
      },
      title: 'On t’appelle comment\u00a0?'
    },
    points: defineTranslation('{points:plural}', {
      plural: { points: { one: 'point', other: 'points' } }
    }),
    room: 'Table {code}',
    roomSize: '{count:number} à table',
    rules: 'Règles',
    score: '{points:number}',
    seating: 'On te trouve une place…',
    standing: {
      ofRound: defineTranslation('{rank:plural} de la manche', {
        plural: {
          rank: {
            one: '{?}er',
            other: '{?}e',
            type: 'ordinal'
          }
        }
      }),
      overall: defineTranslation('{rank:plural} sur {count:number}', {
        plural: {
          rank: {
            one: '{?}er',
            other: '{?}e',
            type: 'ordinal'
          }
        }
      })
    },
    table: 'À la table',
    upNext: 'Tu vas jouer à',
    you: 'Toi'
  },
  preferences: {
    language: 'Langue',
    music: {
      arcade: 'Arcade',
      drift: 'Dérive',
      label: 'Musique',
      lofi: 'Lo-fi',
      lounge: 'Salon jazz',
      marimba: 'Terrasse marimba',
      mix: 'Aléatoire',
      off: 'Aucune'
    },
    soundCheck: {
      press: 'Tester le son',
      stop: 'Couper l’extrait'
    },
    theme: {
      dark: 'Sombre',
      label: 'Thème',
      light: 'Clair',
      system: 'Système'
    },
    volume: 'Volume de la table'
  },
  puzzles: {
    allCleared: 'Les trois plateaux sont faits',
    boardCleared: 'Fini',
    boardCovered: '{percent:number} % du chemin fait à la fin',
    boardOf: 'Plateau {number:number} sur {total:number}',
    boardUnopened: 'Pas ouvert',
    cleared: 'Plateau {number:number} fini',
    clearedLast: defineTranslation('En {moves:plural}.', {
      plural: { moves: { one: '{?} coup', other: '{?} coups' } }
    }),
    clearedNext: defineTranslation(
      'En {moves:plural}. Le plateau {next:number} arrive.',
      { plural: { moves: { one: '{?} coup', other: '{?} coups' } } }
    ),
    columnBrick: 'Brique debout, ligne {row:number}, colonne {column:number}',
    duelBoard: 'Le plateau de {name}',
    duration: 'Temps des trois plateaux',
    finishedSeats: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} sur {total:number} a fini. La fin sonnera pour les autres.',
          other:
            '{?} sur {total:number} ont fini. La fin sonnera pour les autres.'
        }
      }
    }),
    home: {
      description:
        'Chacun reçoit les trois mêmes casse-tête sur son écran, du plus simple au plus dur\u00a0: des briques à faire glisser, des tuyaux à tourner, des pièces à caser, un drapeau à remettre en ordre. Une minute pour aller le plus loin possible. Le grand écran montre où en est chacun, et la fin rejoue la solution du plateau où la table a calé.',
      rules: {
        first:
          'Trois plateaux du même casse-tête s’ouvrent l’un après l’autre sur chaque écran, du plus simple au plus dur.',
        points:
          'Les trois plateaux rapportent 20, 30 et 50 points. Celui en cours à la fin paie le chemin parcouru\u00a0: rien n’est perdu à ne pas finir.',
        second:
          'Chacun résout les siens de son côté, et passe au suivant dès qu’il en a fini un.',
        third:
          'À la fin du temps, la solution du plateau où la table a calé est rejouée coup par coup.'
      }
    },
    howTo: 'Résous trois casse-tête, du plus facile au plus dur.',
    kinds: {
      label: 'Quels casse-tête',
      pipes: 'Tuyaux',
      slidingBlocks: 'Briques',
      slidingTiles: 'Taquin',
      tiling: 'Pièces'
    },
    markedBrick: 'Brique rouge, ligne {row:number}, colonne {column:number}',
    moves: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} coup', other: '{?} coups' } }
    }),
    name: 'Casse-tête',
    payLegend:
      '20, 30 et 50 points au plus. Le plateau en cours à la fin compte pour le chemin fait.',
    pipeJoined: 'Tuyau rempli, ligne {row:number}, colonne {column:number}',
    pipeLoose: 'Tuyau vide, ligne {row:number}, colonne {column:number}',
    play: 'Jouer aux Casse-tête',
    replayCount: 'Coup {step:number} sur {total:number}',
    replayPieceCount: 'Pièce {step:number} sur {total:number}',
    replayTileCount: 'Tuyau {step:number} sur {total:number}',
    replayTitle: 'Le plateau {number:number}, par le plus court',
    restart: 'Recommencer ce plateau',
    rowBrick: 'Brique couchée, ligne {row:number}, colonne {column:number}',
    rules: {
      pipes:
        'Appuie sur un tuyau pour le tourner, jusqu’à ce que l’eau du rond rouge les remplisse tous.',
      slidingBlocks:
        'Fais glisser les briques dans le sens de leur longueur pour faire sortir la brique rouge par la porte.',
      slidingTiles:
        'Fais glisser les morceaux dans la case vide pour reformer le drapeau.',
      tiling:
        'Glisse les pièces dans la forme jusqu’à la remplir. Appuie sur une pièce de la réserve pour la tourner.'
    },
    scoring:
      'Trois plateaux, du plus simple au plus dur : 20, 30 et 50 points. À la fin, celui en cours paie le chemin parcouru.',
    seatCleared: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} plateau fini sur {total:number}',
          other: '{?} plateaux finis sur {total:number}'
        }
      }
    }),
    step: {
      done: 'Plateau {number:number} fini',
      later: 'Plateau {number:number} à venir',
      now: 'Plateau {number:number} en cours'
    },
    tableRules: {
      pipes:
        'Trois plateaux, chacun sur son écran : tourner les tuyaux jusqu’à ce que l’eau les remplisse tous.',
      slidingBlocks:
        'Trois plateaux, chacun sur son écran : faire sortir la brique rouge par la porte.',
      slidingTiles:
        'Trois plateaux, chacun sur son écran : reformer le drapeau en faisant glisser les morceaux.',
      tiling:
        'Trois plateaux, chacun sur son écran : remplir la forme avec toutes les pièces.'
    },
    tagline: 'Trois casse-tête, une minute. Va le plus loin possible.',
    tilesModel: 'Le modèle',
    tilesModelAlt: 'Le drapeau à reformer',
    tilesPiece:
      'Morceau {number:number}, ligne {row:number}, colonne {column:number}',
    tilesPieceMovable:
      'Morceau {number:number}, à côté de la case vide, ligne {row:number}, colonne {column:number}',
    tilingPiecePlaced: 'Pièce {number:number}, dans la forme',
    tilingPieceTray: 'Pièce {number:number}, dans la réserve',
    total: 'Total',
    yourRound: 'Ta manche'
  },
  quiz: {
    category: {
      arts: 'Arts et culture',
      capitals: 'Capitales',
      celebrities: 'Célébrités',
      cinema: 'Cinéma et télé',
      everyday: 'Quotidien',
      flags: 'Drapeaux',
      geography: 'Géographie',
      history: 'Histoire',
      kids: 'Questions d’enfants',
      label: 'Sur quels sujets',
      logic: 'Logique',
      quotes: 'Citations',
      rebus: 'Emojis',
      science: 'Sciences',
      silhouettes: 'Silhouettes',
      sport: 'Sport',
      videogames: 'Jeux vidéo'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} question maison', other: '{?} questions maison' }
        }
      }),
      spent: 'Questions maison épuisées'
    },
    duration: 'Temps par question',
    figure: {
      alt: 'La figure à lire'
    },
    flag: {
      alt: 'Le drapeau à reconnaître'
    },
    home: {
      description:
        'De l’histoire, des sciences, du sport, et des questions que personne ne voit venir. Tout le monde répond en même temps, et la bonne réponse la plus rapide rafle la manche.',
      rules: {
        first:
          'Une question s’affiche sur chaque écran\u00a0: histoire, géographie, sciences, arts, cinéma et séries, célébrités, sport, jeux vidéo, vie quotidienne. Certaines rubriques montrent un drapeau, la silhouette d’un pays, une capitale à trouver ou un titre écrit en emojis.',
        points:
          'Une bonne réponse rapporte jusqu’à 100 points, tapée ou choisie. Les neuf dixièmes paient la justesse et le dernier la rapidité\u00a0: la bonne réponse la plus rapide prend le plus. Une mauvaise ne rapporte rien. Les questions existent en français, en anglais et en portugais.',
        second:
          'Tout le monde répond en même temps, en choisissant parmi quatre réponses ou en tapant la sienne. En mode buzzer, le premier qui buzze répond à voix haute et l’hôte dit si c’est juste.',
        third:
          'La réponse s’affiche pour toute la table, puis la question suivante arrive. Une rubrique enfants permet à un enfant de dix ans de jouer à côté des adultes.'
      }
    },
    howTo: {
      buzzer: 'Buzze dès que tu sais, puis réponds à voix haute.',
      choice: 'Choisis la bonne réponse.',
      staked: 'Choisis entre deux ou quatre réponses, ou écris la tienne.',
      typed: 'Écris la réponse.'
    },
    language: 'Langue des questions',
    name: 'Quiz',
    play: 'Jouer au Quiz',
    rebus: {
      alt: 'Les emojis à déchiffrer :'
    },
    reveal: {
      title: 'La réponse était'
    },
    scoring: {
      buzzer:
        'Le premier qui buzze répond à voix haute, et l’hôte dit si c’est bon. 100 points si c’est juste — et une mauvaise réponse te met hors-jeu pour le reste de la manche.',
      choice:
        'Quatre propositions, et tout le monde répond en même temps. La bonne rapporte 100 points, et chacun peut changer jusqu’à la fin du temps.',
      staked:
        'Chacun choisit comment il répond : deux propositions, quatre propositions, ou il tape. La bonne rapporte 40, 60 ou 100 points. Une proposition choisie peut changer jusqu’à la fin du temps ; ce qu’on tape part une seule fois.',
      typed:
        'Tout le monde tape sa réponse en même temps. La bonne rapporte 100 points.'
    },
    silhouette: {
      alt: 'La silhouette à reconnaître'
    },
    tagline: 'Une question, et le premier qui sait.'
  },
  readyMade: {
    change: 'Changer',
    custom: 'Partie sur mesure',
    heading: 'Des parties toutes prêtes',
    lineUps: {
      bestOf: {
        caption: 'Presque tous les jeux : le premier à la case 40 gagne.',
        name: 'Best-of'
      },
      calm: {
        caption: 'Des jeux simples, et le temps de répondre.',
        name: 'Tranquille'
      },
      family: {
        caption: 'Petits et grands à la même table, la vitesse ne compte pas.',
        name: 'En famille'
      },
      firstGame: {
        caption: 'Rien à juger, rien à expliquer.',
        name: 'Première partie'
      },
      generalKnowledge: {
        caption: 'De quoi briller en société.',
        name: 'Culture générale'
      },
      grandMix: {
        caption: 'Un peu de tout, sans juge : le premier à la case 100 gagne.',
        name: 'Mêlée générale'
      },
      international: {
        caption: 'Chaque écran dans sa langue, rien d’un seul pays.',
        name: 'Sans frontières'
      },
      music: {
        caption:
          'Trois blind tests : tubes français, années 80 et musiques de films.',
        name: 'Spéciale musique'
      },
      quick: {
        caption: 'La plus courte, presque rien à lire.',
        name: 'Partie éclair'
      },
      trial: {
        caption: 'Les jeux en essai, avant qu’ils arrivent pour de bon.',
        name: 'Banc d’essai'
      }
    },
    loaded: '{name} est chargée.',
    oneAtATime: 'Ou un jeu à la fois',
    open: 'Ouvrir',
    rounds: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} manche', other: '{?} manches' } }
    })
  },
  reflex: {
    falseStart: {
      detail: 'Celle-là, tu la regardes depuis le banc.',
      title: 'Parti avant que l’écran change.'
    },
    flip: 'VAS-Y',
    format: {
      label: 'Formule',
      lights: 'Lumières',
      reflex: 'Top départ'
    },
    home: {
      description:
        'Rien à savoir, rien à dire. L’écran reste immobile, puis il change — et les trois plus rapides marquent, le premier le plus. Pars avant qu’il change et celle-là, tu la regardes depuis le banc. Ou bien une grille de neuf cases, un seul carré à la fois : vingt secondes pour en attraper le plus possible.',
      rules: {
        first:
          'Chaque écran affiche une couleur et ne bouge plus. Rien à savoir, rien à répondre\u00a0: il faut attendre.',
        points:
          'Les trois plus rapides marquent\u00a0: 100 points pour le premier, puis 60 et 30. Lumières se joue depuis la même boîte\u00a0: une grille de neuf cases, un seul carré à la fois, vingt secondes pour en attraper le plus possible, et une croix qui bloque ta grille une seconde. Qui en attrape le plus prend les 100 points.',
        second: 'Puis l’écran change de couleur. Appuie le plus vite possible.',
        third:
          'Appuie avant qu’il change et c’est un faux départ\u00a0: tu regardes la fin de la manche depuis le banc.'
      }
    },
    howTo: 'Attends que l’écran change de couleur, puis appuie vite.',
    landed: defineTranslation('{count:plural}', {
      plural: {
        count: { one: '{?} joueur a appuyé', other: '{?} joueurs ont appuyé' }
      }
    }),
    name: 'Réflexe',
    nobody: 'Personne n’a bougé',
    notYet: 'Attends que l’écran change',
    play: 'Jouer à Réflexe',
    pressed: 'C’est pris.',
    reaction: '{milliseconds:number} ms',
    scoring:
      'L’écran change : le plus rapide prend 100 points, le deuxième 60, le troisième 30. Pars avant qu’il change et tu passes la manche sur le banc.',
    tagline: 'L’écran change. Le plus rapide gagne.',
    tooEarly: 'parti trop tôt',
    waiting: 'Guette l’écran.'
  },
  room: {
    documentTitle: '{game} — Mêlée',
    documentTitleLobby: 'Mêlée',
    openingRefused: {
      music_source_unavailable:
        'La musique ne répond pas. On réessaie dans quelques secondes.',
      no_content_available:
        'Il ne reste rien de nouveau à jouer avec ces réglages : l’hôte doit les changer.',
      spoken_needs_two_teams:
        'À voix haute, il faut deux équipes d’au moins un joueur chacune.',
      title: 'La manche n’a pas pu commencer'
    },
    pause: {
      detail: 'La manche reprendra là où elle s’est arrêtée.',
      press: 'Pause',
      resume: 'Reprendre la partie',
      title: 'Pause'
    }
  },
  round: {
    answer: {
      correct: 'Tu l’as. Tranquille.',
      label: 'Ta réponse',
      missed: 'Pas celle-là.',
      precision: {
        magnitude: 'Précise si c’est en milliers, millions…',
        magnitudeShort: 'Milliers, millions… ?',
        unit: 'Précise l’unité.'
      },
      retry: 'Autant d’essais que tu veux.',
      submit: 'Envoyer',
      waiting: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} a répondu', other: '{?} ont répondu' } }
      })
    },
    awardWithSpeed: '{answer:number} +{speed:number}',
    bestPerGame: {
      more: '+{count:number}',
      played: 'Jeux joués',
      title: 'Par jeu',
      topped: 'meilleur score à :'
    },
    clock: {
      minutes: defineTranslation('{minutes:number}:{seconds:number}', {
        number: { seconds: { minimumIntegerDigits: 2 } }
      }),
      seconds: '{seconds:number}'
    },
    duration: {
      minutes: '{minutes:number} min',
      minutesSeconds: '{minutes:number} min {seconds:number} s',
      seconds: defineTranslation('{seconds:number} s', {
        number: { seconds: { maximumFractionDigits: 1 } }
      })
    },
    entryNumbered: '{name} {number:number}',
    finalStandings: 'Classement final',
    found: defineTranslation('{found:plural}', {
      plural: {
        found: {
          one: '{?} sur {total:number} a trouvé',
          other: '{?} sur {total:number} ont trouvé'
        }
      }
    }),
    index: 'Manche {index:number} sur {total:number}',
    indexOpen: 'Manche {index:number}',
    label: 'Manche',
    missed: 'Rien cette fois.',
    named: 'Manche {number:number} : {name}',
    nobody: 'Personne n’a trouvé',
    othersScored: defineTranslation('{count:plural}', {
      plural: { count: { one: '+ {?} autre', other: '+ {?} autres' } }
    }),
    overallStandings: 'Classement général',
    reviewFlag: {
      label: 'Question à revoir'
    },
    scored: '+{points:number}',
    silent: 'Pas de réponse',
    speedBonus: 'dont {points:number} pour la vitesse',
    speedRule:
      'Sur la montre, une réponse parfaite garde 90 points, et la donner tôt ajoute jusqu’à 10 de plus.',
    stake: {
      cash: 'On tape',
      duo: 'Deux propositions',
      label: 'Combien d’aide ?',
      oneTry: 'Un seul essai : mets tout ce que tu sais dans la ligne.',
      othersAnswering: 'Les autres répondent encore.',
      sent: 'Réponse envoyée',
      square: 'Quatre propositions',
      worth: '{points:number} pts'
    },
    thisRound: 'Cette manche',
    unsent: 'Pas envoyé : pris tel quel sur ton écran.',
    unsentSeats: 'Pas envoyé, pris tel quel sur l’écran : <name>{names}</name>'
  },
  rush: {
    burst: 'Éclatée !',
    burstAt: 'Éclatée à {points:number}',
    burstNote:
      'Elle a éclaté à {points:number}. Chacun gagne ce qu’il a pris ; ceux restés dedans, rien.',
    burstWhy: 'Tu étais encore dedans : rien cette manche.',
    home: {
      description:
        'Une cagnotte monte sur tous les écrans, et chacun appuie quand il veut pour la prendre\u00a0: sa prise vaut ce qu’elle contenait à cet instant. Attendre rapporte plus, mais la cagnotte finit par éclater, et qui est encore dedans repart sans rien. À partir de trois joueurs, le dernier à rester ne gagne rien non plus. Le grand écran montre qui sort, et quand.',
      rules: {
        first: 'Une cagnotte monte sur chaque écran.',
        points:
          'Ta prise vaut ce que contenait la cagnotte quand tu as appuyé, jusqu’à 100 points. Encore dedans quand elle éclate\u00a0: rien. À partir de trois joueurs, dernier à rester\u00a0: rien aussi.',
        second:
          'Chacun appuie quand il veut pour la prendre, et sort avec ce qu’elle vaut à cet instant.',
        third:
          'Elle finit par éclater\u00a0: qui est encore dedans ne gagne rien. À partir de trois joueurs, le dernier à rester non plus.'
      }
    },
    howTo: 'Prends la cagnotte avant qu’elle éclate.',
    inAtBurst: 'encore dedans à l’éclatement',
    lastIn: 'Dernier dedans',
    lastInRow: 'dernier dedans',
    lastNote:
      'Tous les autres ont pris : {name}, dernier dedans, ne gagne rien.',
    lastWhy: 'Tous les autres ont pris avant toi : rien cette manche.',
    name: 'La ruée',
    nobodyYet: 'Personne n’a encore pris.',
    notYet: 'Elle va monter…',
    play: 'Jouer à la Ruée',
    pot: defineTranslation('Cagnotte : {points:plural}', {
      plural: { points: { one: '{?} point', other: '{?} points' } }
    }),
    potBurst: 'Cagnotte éclatée à {points:number} points',
    rule: 'La cagnotte monte : appuie pour la prendre avant qu’elle éclate.',
    safe: 'points à l’abri · regarde les autres tenir',
    scoring:
      'Ta prise vaut ce que la cagnotte contenait à cet instant, jusqu’à 100 points. Encore dedans quand elle éclate : rien. À partir de trois joueurs, dernier à rester : rien aussi.',
    seatsIn: '{count:number} dedans sur {total:number}',
    stillIn: 'Encore dedans',
    stillInCount: 'Encore {count:number} dedans sur {total:number}',
    tagline: 'La cagnotte monte. Prends-la avant qu’elle éclate.',
    take: 'Je prends',
    taken: 'Ont pris',
    took: 'Tu as pris',
    tookAt: 'a pris à {points:number}',
    twoLeft: 'Plus que deux dedans : ne sois pas le dernier !',
    twoLeftRoom: 'Plus que deux dedans : le dernier ne gagne rien.',
    unit: defineTranslation('{points:plural}', {
      plural: { points: { one: 'point', other: 'points' } }
    }),
    worth: defineTranslation('{points:plural}', {
      plural: { points: { one: '{?} point', other: '{?} points' } }
    }),
    wouldHaveBurst: 'Aurait éclaté à {points:number}'
  },
  scale: {
    adjusting: 'ajuste',
    answered: 'validé',
    centimetres: '{size} cm',
    hint: 'Tire la poignée vers le haut ou le bas, pince le dessin, ou les flèches haut et bas du clavier.',
    home: {
      description:
        'Deux silhouettes côte à côte sur tous les écrans, un animal, un monument, un objet, et l’une des deux n’est pas à la bonne taille. Chacun l’agrandit ou la rétrécit jusqu’à sa vraie taille à côté de l’autre. Le dévoilement trace la vraie hauteur et pose chaque essai contre elle\u00a0: plus tu es près, plus tu gagnes.',
      rules: {
        first:
          'Deux dessins s’affichent côte à côte sur chaque écran, l’un d’eux pas à la bonne taille.',
        points:
          'Pile à la bonne taille, à 3 % près, ça rapporte 100 points, puis de moins en moins jusqu’à rien au double ou à la moitié.',
        second:
          'Chacun le redimensionne jusqu’à ce qu’il lui semble à l’échelle de l’autre.',
        third: 'La réponse trace la vraie taille et pose chaque essai à côté.'
      }
    },
    howTo: 'Agrandis ou réduis le dessin jusqu’à sa vraie taille.',
    length: '{size} de long',
    metres: '{size} m',
    millimetres: '{size} mm',
    name: 'À l’échelle',
    noSize: 'Pas de taille envoyée',
    notToScale: 'Pas à l’échelle',
    play: 'Jouer à À l’échelle',
    prompt: 'à sa vraie taille à côté de : {reference}',
    reveal: {
      title: 'La réponse était'
    },
    roundDuration: 'Temps pour ajuster',
    rule: 'Redonne au dessin sa vraie taille à côté de l’autre : plus tu es près, plus tu gagnes.',
    scoring:
      'Tout le monde redimensionne en même temps. Pile à la bonne taille, à 3 % près, ça rapporte 100 points, puis de moins en moins jusqu’à rien au double ou à la moitié.',
    send: 'C’est la bonne taille',
    sent: 'Validé',
    sentCount: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} sur {total:number} a validé',
          other: '{?} sur {total:number} ont validé'
        }
      }
    }),
    sentWait: 'Ta taille reste comme ça. On attend les autres.',
    sizeLabel: 'Taille : {name}',
    spotOn: 'À {percent:number} % près',
    tableRule: 'Chacun redonne au dessin sa vraie taille sur son écran.',
    tagline: 'Deux dessins, une seule vraie taille.',
    tooBig: '{percent:number} % trop grand',
    tooSmall: '{percent:number} % trop petit',
    yourSize: 'Ta taille : {yours}'
  },
  slate: {
    board: {
      close: 'Ramasser',
      closeItem: 'Ramasser {item} et le corriger maintenant',
      markItem: 'Corriger {item}',
      sheets: 'Les feuilles',
      show: 'Corriger',
      state: {
        closed: 'À corriger',
        marked: 'Corrigé',
        open: defineTranslation('{filled:plural}', {
          plural: {
            filled: {
              one: '{?}/{count:number} écrit',
              other: '{?}/{count:number} écrits'
            }
          }
        })
      }
    },
    correct: {
      blanks: 'Rien écrit : <name>{names}</name>',
      finish: 'Voir les scores',
      judge: 'Juste',
      key: {
        reveal: 'Dévoiler la réponse',
        title: 'La réponse'
      },
      next: 'Suivant',
      nobody: 'Personne n’a rien écrit pour celui-là.',
      previous: 'Précédent'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} corrigé maison', other: '{?} corrigés maison' }
        }
      }),
      spent: 'Corrigés maison épuisés'
    },
    home: {
      description:
        'Des choses numérotées à deviner — des verres à goûter, des photos, des prix — et chacun écrit sur une feuille que personne ne voit, dans l’ordre qu’il veut. Puis l’hôte corrige les copies numéro par numéro, et chaque réponse qu’il accepte rapporte sa part des 100 points de la feuille.',
      rules: {
        first:
          'L’hôte prépare des choses numérotées à deviner\u00a0: des verres à goûter, des photos, des prix, des questions lues sur une feuille. Chacun reçoit une ardoise sur son écran.',
        points:
          'Une ardoise est une manche de 100 points, partagés entre ses numéros\u00a0: chaque réponse acceptée rapporte la part de son numéro. Pas de chrono, pas de course, prends ton temps.',
        second:
          'Chacun écrit sur son ardoise, dans l’ordre qu’il veut, et personne d’autre ne la voit. Quand la table a fini, l’hôte ramasse les ardoises.',
        third:
          'Sur le grand écran, l’hôte corrige un numéro à la fois, les réponses de chacun côte à côte, et accepte ou refuse chacune.'
      }
    },
    howTo: 'Écris tes réponses. Personne d’autre ne les voit.',
    item: 'N° {index:number}',
    itemOf: 'N° {index:number} sur {count:number}',
    items: {
      add: 'Un de plus',
      label: 'Choses à deviner',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} chose à deviner', other: '{?} choses à deviner' }
        }
      })
    },
    key: {
      field: 'Réponse pour {item}',
      hint: 'Gardé sur cet écran, et envoyé à l’ouverture des feuilles.',
      label: 'Corrigé',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Caché · {?} noté', other: 'Caché · {?} notés' }
        }
      })
    },
    labels: {
      duplicate: 'Une autre case affiche déjà ça.',
      hint: 'Laisse une case vide pour garder son numéro.',
      label: 'Noms des choses à deviner',
      none: 'Numérotées 1, 2, 3…',
      some: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} nommée', other: '{?} nommées' } }
      })
    },
    marking: {
      now: 'En correction'
    },
    name: 'L’Ardoise',
    play: 'Jouer à l’Ardoise',
    prepare: {
      keys: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} réponse notée', other: '{?} réponses notées' }
        }
      }),
      title: 'Préparer la feuille'
    },
    progress: '{filled:number}/{count:number}',
    scoring:
      'Chacun remplit sa feuille sans rien montrer, puis l’hôte corrige chaque réponse. La feuille vaut 100 points, partagés à parts égales entre ses numéros.',
    sheet: {
      blank: 'Rien écrit',
      closedBeforeYou: 'Ramassé avant ton arrivée',
      field: 'Ta réponse pour {item}',
      grid: 'Ta feuille',
      key: 'Réponse : {key}',
      next: 'Suivant',
      previous: 'Précédent',
      saved: 'Tu peux changer une réponse jusqu’à ce que l’hôte la ramasse.',
      tile: {
        empty: '{item}, vide',
        filled: '{item} : {answer}',
        locked: '{item}, ramassé'
      }
    },
    tagline: 'Chacun écrit. Personne ne copie.',
    verdict: {
      pending: 'L’hôte corrige…',
      right: 'Accepté',
      wrong: 'Pas cette fois'
    },
    wall: {
      allCollected: 'Tout est ramassé.',
      collect: 'Ramasser les feuilles',
      collectRest: 'Ramasser le reste',
      filling:
        'Les feuilles sont ouvertes. Écrivez ce que vous pensez de chacun.',
      toList: 'Revenir à la liste',
      toSheets: 'Revenir aux feuilles',
      toWall: 'Reprendre la correction'
    },
    yourAnswer: 'Tu as écrit',
    yourSheet: 'Toute ta feuille'
  },
  swatch: {
    answer: {
      hue: 'Teinte',
      label: 'Ta couleur',
      send: 'J’envoie ma couleur',
      sent: 'Ta couleur est partie. On attend les autres.',
      tone: 'Nuance et luminosité'
    },
    hidden: 'Disparue. Refais-la de mémoire.',
    home: {
      description:
        'Une couleur s’affiche sur tous les écrans — un bleu canard passé, un ocre chaud — quelques secondes, puis disparaît. Chacun la refait sur son écran, et le dévoilement pose chaque essai à côté de la vraie, la plus proche en premier. Pile dessus rapporte le plus, et de près, ça marque encore.',
      rules: {
        first:
          'Une couleur s’affiche sur chaque écran, un bleu-vert passé ou un ocre chaud, pendant quelques secondes, puis disparaît.',
        points:
          'La couleur exacte rapporte 100 points, puis de moins en moins à mesure qu’on s’éloigne\u00a0: s’en approcher marque encore. Rien à savoir, juste l’œil et la mémoire.',
        second: 'Chacun la refait de mémoire sur son écran.',
        third:
          'La réponse pose chaque essai à côté de la vraie couleur, du plus proche au plus loin.'
      }
    },
    howTo: 'Regarde bien la couleur, puis refais-la de mémoire.',
    name: 'Nuancier',
    play: 'Jouer au Nuancier',
    rebuildDuration: 'Temps pour la refaire',
    remember: 'Retiens cette couleur',
    reveal: {
      table: 'Les couleurs de la table',
      title: 'La couleur',
      yours: 'La tienne',
      yoursUnsent: 'La tienne, prise où était ton curseur'
    },
    scoring:
      'Une couleur s’affiche, disparaît, et tu la refais. Pile dessus, c’est 100 points, et ça descend jusqu’à rien plus tu t’en éloignes. Pas envoyée à temps, ta couleur compte là où est ton curseur. Pas de bonus de vitesse.',
    showDuration: 'Couleur affichée',
    tagline: 'Une couleur, quelques secondes. Refais-la.'
  },
  team: {
    aloud: {
      artist: 'Artiste',
      composer: 'Compositeur',
      confirm: 'Valider',
      film: 'Film',
      hadIt: 'Trouvé',
      label: 'Qui l’a trouvé ?',
      needsScreens: 'Demande un écran à chacun.',
      nobody: 'Personne n’a trouvé',
      title: 'Titre'
    },
    colour: {
      pawn1: 'Rouges',
      pawn2: 'Bleus',
      pawn3: 'Jaunes',
      pawn4: 'Verts',
      pawn5: 'Violets',
      pawn6: 'Orange',
      pawn7: 'Roses',
      pawn8: 'Turquoise',
      pawn9: 'Anis',
      pawn10: 'Marron',
      pawn11: 'Fuchsia',
      pawn12: 'Ciel'
    },
    count: 'Combien d’équipes',
    draw: 'Tirer les équipes',
    drawNeeds:
      'Il faut au moins {count:number} joueurs pour faire {count:number} équipes — ou choisis moins d’équipes.',
    duel: {
      title: '<name>{first}</name> contre <name>{second}</name>'
    },
    empty: 'Personne pour l’instant',
    final: {
      podium: 'Podium individuel'
    },
    join: 'Rejoindre',
    move: {
      label: 'Mettre {nickname} dans une autre équipe',
      short: 'Équipe',
      to: 'Chez les <name>{team}</name>'
    },
    needsSeats:
      'Les équipes se forment à partir de {count:number} joueurs — d’ici là, chacun joue pour soi.',
    pick: 'Choisis ton équipe',
    recolour: {
      action: 'Couleur des {team}',
      label: 'Couleur du pion'
    },
    redraw: 'Nouveau tirage',
    rename: {
      action: 'Renommer les {team}',
      label: 'Nom de l’équipe',
      submit: 'Renommer'
    },
    scoring: {
      balanced: 'Équilibré',
      balancedHint:
        'Chaque équipe marque sa moyenne par joueur : une grande équipe ne gagne pas juste par le nombre.',
      label: 'Score des équipes',
      sum: 'Additionné',
      sumHint: 'Chaque équipe marque tous les points de ses joueurs.'
    },
    setting: {
      aloud: 'À voix haute',
      aloudHint:
        'Personne ne rejoint : le grand écran pose la question, les équipes crient, tu choisis celles qui ont trouvé.',
      aloudNeedsNoPhone:
        'Pour jouer à voix haute, personne ne doit avoir rejoint : demande à chacun de quitter d’abord.',
      chosen: 'Au choix',
      drawn: 'Tirées au sort',
      label: 'Équipes',
      off: 'Chacun pour soi'
    },
    summary: {
      aloud: '{count:number} équipes à voix haute',
      chosen: '{count:number} équipes au choix',
      drawn: '{count:number} équipes tirées au sort',
      off: 'Sans équipes'
    },
    title: 'Les équipes',
    unassigned: {
      chosen: 'Pas encore d’équipe',
      drawn: 'En attente du tirage'
    },
    yours: 'Ton équipe'
  },
  thinkalike: {
    answer: {
      label: 'Ta réponse',
      length: '{length:number}/{max:number}',
      placeholder: 'Écris ton mot ici',
      send: 'Envoyer',
      sent: 'Ta carte est posée, face cachée.'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} consigne maison', other: '{?} consignes maison' }
        }
      }),
      spent: 'Consignes maison épuisées'
    },
    home: {
      description:
        'Une consigne s’affiche sur tous les écrans — un fruit rouge, un truc qu’on trouve dans un frigo — et chacun écrit la première chose qui lui vient, une seule fois, avant la fin du temps. Personne ne voit un mot avant la révélation, qui retourne les réponses des plus seules jusqu’à la plus grande foule, et chaque réponse est payée selon le nombre des autres qui ont écrit la même.',
      rules: {
        first:
          'Une consigne s’affiche sur chaque écran\u00a0: un fruit rouge, quelque chose qu’on trouve dans un frigo.',
        points:
          'Chaque réponse est payée selon le nombre d’autres joueurs qui ont écrit la même. Si tous les autres ont écrit ton mot, tu prends les 100 points\u00a0; seul, tu ne marques rien. Pense comme la table, pas comme toi.',
        second:
          'Chacun écrit un seul mot, le premier qui lui vient, avant la fin du chrono.',
        third:
          'La réponse retourne les mots, des isolés jusqu’au plus gros groupe. L’hôte peut réunir deux réponses qui veulent dire la même chose, comme frigo et réfrigérateur.'
      }
    },
    howTo: 'Écris le mot que les autres vont écrire.',
    language: 'Consignes en',
    name: 'Pense comme la table',
    own: {
      add: 'Ajouter',
      description:
        'Tirées avant la banque, dans cet ordre, même sur une manche qui se lance seule. Gardées sur cet appareil.',
      field: 'Consigne {index:number}',
      new: 'Une nouvelle consigne',
      newPlaceholder: 'Quelque chose que…',
      played: 'Jouée',
      remove: 'Retirer la consigne {index:number}',
      summary: '{count:number} à venir',
      title: 'Tes consignes'
    },
    play: 'Jouer à Pense comme la table',
    reveal: {
      blank: 'Rien écrit',
      crowd: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} carte', other: '{?} cartes' } }
      }),
      yours: 'Ta pile'
    },
    roundDuration: 'Temps pour écrire',
    scoring:
      'Ta réponse est payée selon le nombre des autres qui ont écrit la même : tous les autres, 100 points ; la moitié, 50 ; personne, rien.',
    sort: {
      close: 'Revoir les réponses',
      drag: 'Déplacer « {answer} »',
      hint: 'Glisse une réponse sur une autre pour les compter ensemble.',
      into: 'Avec « {answer} »',
      label: 'Les réponses, à regrouper',
      mergeWith: 'Mettre « {answer} » avec…',
      open: 'Regrouper',
      takeOut: 'Ressortir « {answer} »'
    },
    table: defineTranslation('{count:plural} sur {total:number}', {
      plural: { count: { one: '{?} carte posée', other: '{?} cartes posées' } }
    }),
    tagline: 'Écris ce que tout le monde écrira.',
    waiting: 'On attend {count:number}'
  },
  timeline: {
    answer: {
      earliest: 'Le plus ancien',
      hint: 'Fais glisser une carte, ou passe par ses flèches. 1, c’est le plus ancien.',
      label: 'Ton ordre, du plus ancien au plus récent',
      latest: 'Le plus récent',
      moveDown: 'Faire descendre « {event} »',
      moveUp: 'Faire remonter « {event} »',
      send: 'J’envoie mon ordre',
      sent: 'Ton ordre est parti. On attend les autres.'
    },
    dealt:
      'Lequel d’abord ? Remettez-les dans l’ordre, du plus ancien au plus récent.',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} date maison', other: '{?} dates maison' } }
      }),
      spent: 'Dates maison épuisées'
    },
    duration: 'Temps par manche',
    eras: {
      before1800: 'Avant 1800',
      from1800: '1800–1949',
      from1950: '1950–1999',
      label: 'Quelles années',
      since2000: 'Depuis 2000'
    },
    home: {
      description:
        'Cinq événements tombent d’un coup — les premiers pas sur la Lune, la chute du mur de Berlin, le premier iPhone, une finale de Coupe du monde. Chacun les remet dans l’ordre, du plus ancien au plus récent, et les années tombent au dévoilement. Tout juste rapporte le plus, et une paire inversée marque encore.',
      rules: {
        first:
          'Cinq événements datés s’affichent d’un coup\u00a0: les premiers pas sur la Lune, la chute du mur de Berlin, le premier iPhone, une finale de Coupe du monde.',
        points:
          'Les cinq dans l’ordre rapportent 100 points. Une paire inversée marque encore, alors qu’un ordre juste à moitié, pas mieux que le hasard, ne rapporte rien. La vitesse ne départage que les ordres parfaits.',
        second:
          'Chacun les range sur son écran, du plus ancien au plus récent. Les années restent cachées.',
        third:
          'La réponse dévoile les années et l’ordre exact à côté de celui de chacun.'
      }
    },
    howTo: 'Range les événements du plus ancien au plus récent.',
    name: 'Frise chronologique',
    play: 'Jouer à la Frise chronologique',
    reveal: {
      perfect: 'Dans l’ordre',
      swapped: defineTranslation('{pairs:plural}', {
        plural: {
          pairs: { one: '{?} paire inversée', other: '{?} paires inversées' }
        }
      }),
      title: 'L’ordre :',
      unsent: 'L’ordre',
      yours: 'Ton ordre'
    },
    scoring:
      'Cinq événements à remettre dans l’ordre, du plus ancien au plus récent. Tout juste vaut 100 points, une paire inversée 67, deux paires 33.',
    tagline: 'Cinq événements. Lequel d’abord ?',
    themes: {
      culture: 'Culture',
      film: 'Cinéma',
      history: 'Histoire',
      label: 'Questions sur',
      music: 'Musique',
      science: 'Sciences',
      sport: 'Sport',
      tech: 'Technologie'
    }
  },
  tooSmallScreen: {
    detail: 'Rejoins la table sur un écran plus grand.',
    title: 'Écran trop petit'
  },
  wall: {
    arriving: 'La table arrive…',
    hostAway: {
      takeOver: 'Tenir la table d’ici',
      title: 'L’hôte a décroché. La partie attend son retour.'
    },
    menu: {
      description:
        'Ouvre la table sur un autre écran, puis tape le code qu’il affiche.',
      failed: 'Ce code n’affiche rien. L’écran en montre peut-être un nouveau.',
      handOver: {
        hint: 'Scanne-le depuis l’écran qui tiendra la table. Il donne la table à qui l’ouvre : garde-le pour toi.',
        label: 'Tenir la table depuis un autre écran',
        summary: 'Cet écran devient alors le grand écran.'
      },
      label: 'Code de l’écran',
      openHere: 'Afficher la partie dans un nouvel onglet',
      pair: 'Y afficher la table',
      paired: 'Code accepté : la table arrive sur cet écran…'
    },
    number: 'Écran {number:number}',
    numberSpeaking: 'Écran {number:number}, qui joue le son',
    pair: {
      backToTable: 'Retour à ma table',
      description:
        'L’écran qui affiche {code} montrera ta table, sans les réponses et sans rien à presser.',
      documentTitle: 'Afficher une table — Mêlée',
      done: 'Ta table est sur cet écran.',
      failed:
        'Ça n’est pas passé. Le code a peut-être expiré — l’écran en affiche un nouveau.',
      nothingHeld: {
        description:
          'Seul l’écran qui tient une table peut l’afficher ailleurs. Scanne le carré depuis celui-là.',
        title: 'Aucune table à afficher'
      },
      show: 'Afficher la table {room}',
      title: 'Afficher ta table sur cet écran-là ?'
    },
    pairAgain: 'Appairer cet écran',
    pairing: {
      caption: 'Scanne depuis l’écran qui tient la table',
      codeCaption: 'Ou tape ce code dans son menu',
      documentTitle: 'En attente d’une table — Mêlée',
      failed: 'On n’arrive pas à joindre Mêlée pour avoir un code.',
      retry: 'Réessayer',
      title: 'Cet écran attend sa table'
    },
    sound: 'Mettre le son'
  }
})
