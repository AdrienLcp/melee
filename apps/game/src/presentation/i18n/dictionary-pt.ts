import { defineDictionary, defineTranslation } from '@adrienlcp/i18n'

import { COUNTRY_NAMES_PT } from '@melee/core/countries/country-names-pt'

/**
 * European Portuguese, addressed as _tu_.
 *
 * The dictionary is registered as `pt`, and CLDR reads `pt` with Brazil's
 * plural rule, where 0 is singular. Portugal says _0 pontos_, so every count
 * that inflects declares a `zero` form that reads as the plural.
 */
const PORTUGUESE = defineDictionary({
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
            one: '{?} restante de {size:number}',
            other: '{?} restantes de {size:number}',
            zero: '{?} restantes de {size:number}'
          }
        }
      }),
      tip: defineTranslation(
        '{rubric}: {served:plural} no período, de {size:number} no banco.',
        {
          plural: {
            served: {
              one: '{?} pergunta servida',
              other: '{?} perguntas servidas',
              zero: '{?} perguntas servidas'
            }
          }
        }
      ),
      title: 'Bancos',
      titleTip:
        'Perguntas de cada rubrica servidas no período, face ao que o banco contém.'
    },
    days: {
      before: 'Os {period} anteriores',
      now: 'Estes {period}',
      tip: defineTranslation(
        '{day} · {rounds:plural} · {tables:plural} · {before:plural} a {beforeDay}',
        {
          plural: {
            before: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            },
            rounds: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            },
            tables: { one: '{?} mesa', other: '{?} mesas', zero: '{?} mesas' }
          }
        }
      ),
      tipByMonth: defineTranslation(
        '{month} · {rounds:plural} · {tables:plural} · {before:plural} um ano antes',
        {
          plural: {
            before: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            },
            rounds: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            },
            tables: { one: '{?} mesa', other: '{?} mesas', zero: '{?} mesas' }
          }
        }
      ),
      title: 'Rondas por dia',
      titleByMonth: 'Rondas por mês'
    },
    detail: {
      close: 'Voltar à lista',
      context: 'Contexto',
      copyCommand: 'Copiar o comando',
      delete: 'Apagar',
      deleteFailed: 'O relatório não foi apagado.',
      failed: 'Não foi possível carregar este relatório.',
      frames: 'Últimas mensagens',
      groups: {
        device: 'Aparelho',
        other: 'O resto',
        versions: 'Versões',
        where: 'Onde'
      },
      noFrames: 'Nenhuma mensagem guardada',
      noStack: 'Sem pilha',
      received: 'Recebida',
      sent: 'Enviada',
      stack: 'Pilha'
    },
    dropped: {
      empty: 'Nenhum jogo largado mais de uma vez em sete.',
      tip: 'Os jogos que perdem pelo menos uma ronda em sete antes da revelação.',
      title: 'Os mais largados'
    },
    flagged: {
      clear: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Apagar',
            other: 'Apagar as {?}',
            zero: 'Apagar as {?}'
          }
        }
      }),
      clearFailed: 'Estas sinalizações não foram apagadas.',
      empty: 'Nenhuma pergunta assinalada.',
      open: 'Ver a ronda de {day}, {time}',
      rounds: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} passagem',
            other: '{?} passagens',
            zero: '{?} passagens'
          }
        }
      }),
      stillOpen: 'O detalhe da ronda abre depois de a mesa fechar.',
      success: '{share} de acerto',
      title: 'A rever',
      votes: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} × a rever',
            other: '{?} × a rever',
            zero: '{?} × a rever'
          }
        }
      }),
      votesTip:
        'Jogadores e consolas que tocaram em «Pergunta a rever» na revelação, todas as rondas somadas.'
    },
    games: {
      dropped: 'Largadas',
      droppedCell: defineTranslation('{dropped:plural} em {started:plural}', {
        plural: {
          dropped: {
            one: '{?} ronda largada',
            other: '{?} rondas largadas',
            zero: '{?} rondas largadas'
          },
          started: {
            one: '{?} começada',
            other: '{?} começadas',
            zero: '{?} começadas'
          }
        }
      }),
      droppedTip:
        'Parte das rondas começadas e abandonadas antes da revelação.',
      fewer: 'Menos jogos',
      game: 'Jogo',
      more: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'O outro jogo',
            other: 'Os outros {?} jogos',
            zero: 'Os outros {?} jogos'
          }
        }
      }),
      rounds: 'Rondas',
      roundsCell: defineTranslation(
        '{game}: {rounds:plural}, {before:number} nos {period} anteriores',
        {
          plural: {
            rounds: {
              one: '{?} ronda revelada',
              other: '{?} rondas reveladas',
              zero: '{?} rondas reveladas'
            }
          }
        }
      ),
      roundsTip:
        'Rondas reveladas no período; o contorno tracejado, os {period} anteriores.',
      success: 'Acerto',
      successCell: defineTranslation('{correct:plural}', {
        plural: {
          correct: {
            one: '{?} resposta certa em {answers:number}',
            other: '{?} respostas certas em {answers:number}',
            zero: '{?} respostas certas em {answers:number}'
          }
        }
      }),
      successTip: 'Respostas certas sobre todas as respostas dadas.',
      tables: 'Mesas',
      tablesCell: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} mesa jogou este jogo',
            other: '{?} mesas jogaram este jogo',
            zero: '{?} mesas jogaram este jogo'
          }
        }
      }),
      tablesTip: 'Mesas que jogaram pelo menos uma ronda deste jogo.',
      time: 'Tempo',
      timeTip: 'Tempo de resposta: a média do tempo mediano de cada ronda.',
      title: 'Jogos mais jogados'
    },
    key: {
      label: 'Chave de administração',
      refused: 'Esta chave não abre nada aqui.',
      submit: 'Abrir',
      unreachable: 'O servidor não responde.'
    },
    live: {
      title: 'Em direto'
    },
    nav: {
      activity: 'Atividade',
      contents: 'Conteúdos',
      label: 'Vistas',
      reports: 'Relatórios',
      reportsCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} relatório nas últimas 24 horas',
            other: '{?} relatórios nas últimas 24 horas',
            zero: '{?} relatórios nas últimas 24 horas'
          }
        }
      }),
      sessions: 'Sessões'
    },
    ownDevice: {
      label: 'Este aparelho é meu'
    },
    past: {
      ending: 'Fim',
      endings: {
        abandoned: 'Esvaziada',
        closed: 'Fechada',
        idle: 'Inativa'
      },
      games: 'Jogos',
      length: 'Duração',
      lengthTip: 'Da primeira ronda à última.',
      rounds: 'Rondas',
      seats: 'Lugares',
      seatsTip: 'Lugares ocupados no pico da mesa.',
      wall: 'Ecrã grande',
      yes: 'Sim'
    },
    period: {
      label: 'Período',
      month: '30 dias',
      week: '7 dias',
      year: '12 meses'
    },
    picks: {
      decoy: 'Engodo {n:number}',
      empty: 'Nenhuma pergunta de escolha múltipla jogada no período.',
      overTip:
        '{label}: escolhida {count:number} vezes, mais do que a resposta certa.',
      right: 'Resposta certa',
      tip: '{label}: escolhida {count:number} vezes',
      title: 'Opções'
    },
    reports: {
      any: 'Todos',
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} relatório',
            other: '{?} relatórios',
            zero: '{?} relatórios'
          }
        }
      }),
      empty: 'Nenhum relatório',
      emptyDetail: 'Alarga o período ou retira um filtro.',
      erase: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Apagar',
            other: 'Apagar os {?}',
            zero: 'Apagar os {?}'
          }
        }
      }),
      eraseFailed: 'Estes relatórios não foram apagados.',
      filters: {
        browser: 'Navegador',
        build: 'Versão',
        game: 'Jogo',
        kind: 'Tipo',
        room: 'Código da mesa',
        since: 'Desde'
      },
      more: 'Relatórios mais antigos',
      noMessage: 'Sem mensagem',
      silentClip: 'Excerto sem som',
      tables: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} mesa', other: '{?} mesas', zero: '{?} mesas' }
        }
      }),
      windows: {
        day: '24 horas',
        hour: '1 hora',
        month: '30 dias',
        week: '7 dias'
      }
    },
    rooms: {
      active: 'ativa {when}',
      closed: 'Fechada',
      empty: 'Nenhuma mesa aberta',
      emptyDetail: 'Esta lista atualiza-se a cada dez segundos.',
      lineUp: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Partida de {?} jogo',
            other: 'Partida de {?} jogos',
            zero: 'Partida de {?} jogos'
          }
        }
      }),
      noGame: 'Nenhum jogo escolhido',
      opened: 'aberta {when}',
      phases: {
        buzzed: 'Buzz',
        countdown: 'Contagem',
        finished: 'Terminada',
        lobby: 'Sala',
        playing: 'A jogar',
        revealed: 'Resposta'
      },
      round: 'Ronda {n:number}',
      roundOf: 'Ronda {n:number} de {total:number}',
      seats: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} lugar',
            other: '{?} lugares',
            zero: '{?} lugares'
          }
        }
      }),
      walls: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} ecrã grande',
            other: '{?} ecrãs grandes',
            zero: '{?} ecrãs grandes'
          }
        }
      })
    },
    round: {
      answeredTip: 'Lugares que deram uma resposta antes da revelação.',
      choice: 'Opção {n:number}',
      contentId: 'Conteúdo',
      correctTip: 'Respostas certas, e a sua parte das respostas dadas.',
      details: 'Detalhes',
      dropped: 'Largada antes da revelação',
      elsewhere: 'Noutras mesas',
      elsewhereCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'certas em {?} outra mesa',
            other: 'certas em {?} outras mesas',
            zero: 'certas em {?} outras mesas'
          }
        }
      }),
      elsewhereTip:
        'O mesmo conteúdo nas outras mesas do período: respostas certas sobre as respostas.',
      endedAt: 'Revelada às',
      flags: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} sinalização',
            other: '{?} sinalizações',
            zero: '{?} sinalizações'
          }
        }
      }),
      gone: 'Esta ronda já não está no período.',
      medianTip: 'O tempo mediano das respostas.',
      noFlags: 'Nenhuma sinalização',
      noLabel: 'Nada sorteado',
      noStakes: 'Não guardadas nesta ronda',
      pay: {
        after: 'Tempo',
        cases: 'Casas',
        catchUp: 'recuperação',
        clockOff: 'sem relógio',
        clockOn: 'relógio paga',
        none: 'Sem resposta',
        note: 'Cada lugar é reconhecido pelo seu peão, nunca pelo nome. Pontos: a resposta, depois a parte do relógio; ★ o degrau de cima.',
        paid: 'Pontos',
        points: 'Por pontos',
        seat: 'Lugar',
        team: 'Equipa',
        title: 'Pagamento por lugar',
        track: 'Num tabuleiro',
        verdict: 'Veredicto'
      },
      picks: 'O que a mesa escolheu',
      picksNote:
        'A escolha de cada um nunca é guardada, só quantos escolheram cada opção.',
      players: 'Jogadores',
      playersTip: 'Lugares com que a ronda abriu.',
      position: 'Ronda {n:number} de {count:number}, {time}',
      stakeCounts: {
        cash: '{count:number} em cash',
        duo: '{count:number} com 2 opções',
        square: '{count:number} com 4 opções'
      },
      stakeNames: {
        cash: 'Cash',
        duo: '2 opções',
        square: '4 opções'
      },
      stakes: 'Apostas',
      steps: 'Rondas desta mesa',
      table: 'Mesa das {time}'
    },
    rubrics: {
      cellTip: defineTranslation(
        '{rubric}, {tier}: {share} de respostas certas ({answers:plural} em {rounds:plural}).',
        {
          plural: {
            answers: {
              one: '{?} resposta',
              other: '{?} respostas',
              zero: '{?} respostas'
            },
            rounds: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            }
          }
        }
      ),
      empty: 'Nenhuma ronda deste jogo no período.',
      game: 'Jogo',
      rubric: 'Rubrica',
      thinTip: defineTranslation(
        '{rubric}, {tier}: {count:plural}, são precisas {min:number} para uma taxa fiável.',
        {
          plural: {
            count: {
              one: 'só {?} ronda',
              other: 'só {?} rondas',
              zero: 'só {?} rondas'
            }
          }
        }
      ),
      title: 'Acerto por rubrica'
    },
    search: {
      empty: 'Sem resultados',
      groups: {
        contents: 'Conteúdos',
        games: 'Jogos',
        reports: 'Relatórios'
      },
      label: 'Procurar',
      placeholder: 'Conteúdo, jogo, relatório…',
      rounds: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} ronda', other: '{?} rondas', zero: '{?} rondas' }
        }
      })
    },
    sessions: {
      browsers: {
        chrome: 'Chrome',
        edge: 'Edge',
        firefox: 'Firefox',
        opera: 'Opera',
        other: 'Outro navegador',
        safari: 'Safari',
        'samsung-internet': 'Samsung Internet'
      },
      cityTip:
        'Estimada pela Cloudflare a partir da ligação, logo aproximada. Apagada 30 dias depois do fim da mesa.',
      consoles: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} aparelho',
            other: '{?} aparelhos',
            zero: '{?} aparelhos'
          }
        }
      }),
      consoleTip:
        'Numerado pela ordem da sua primeira mesa no período. Identificador anónimo {id}, sorteado pelo próprio aparelho e guardado 13 meses no máximo.',
      device: '{browser} · {system}',
      empty: 'Nenhuma mesa jogada no período.',
      emptyTables: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} mesa aberta sem ronda jogada, não listada.',
            other: '{?} mesas abertas sem ronda jogada, não listadas.',
            zero: '{?} mesas abertas sem ronda jogada, não listadas.'
          }
        }
      }),
      gameTip: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{game}: {?} ronda',
            other: '{game}: {?} rondas',
            zero: '{game}: {?} rondas'
          }
        }
      }),
      mine: 'O meu aparelho',
      moreGames: '+{count:number}',
      number: 'Aparelho {number:number}',
      open: 'Abrir a mesa das {time}',
      opened: 'Aberta',
      rounds: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} ronda',
            other: '{?} rondas',
            zero: '{?} rondas'
          }
        }
      }),
      seats: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} jogador no máximo',
            other: '{?} jogadores no máximo',
            zero: '{?} jogadores no máximo'
          }
        }
      }),
      span: '{from} → {to}',
      statement: {
        games: 'Jogos',
        gamesTip: 'Jogos jogados pelo menos uma vez.',
        roundsTip: 'Rondas jogadas pelas mesas listadas.',
        seats: 'Jogadores no máximo',
        seatsTip: 'O máximo de lugares ocupados numa mesa.',
        sessions: 'Sessões',
        sessionsTip:
          'As mesas de um mesmo aparelho jogadas com menos de uma hora de intervalo.',
        tablesTip:
          'Mesas terminadas no período com pelo menos uma ronda jogada.'
      },
      systems: {
        android: 'Android',
        chromeos: 'ChromeOS',
        ios: 'iOS',
        linux: 'Linux',
        macos: 'macOS',
        other: 'outro sistema',
        tizen: 'Tizen',
        webos: 'webOS',
        windows: 'Windows'
      },
      tables: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} mesa',
            other: '{?} mesas',
            zero: '{?} mesas'
          }
        }
      }),
      title: 'Quem jogou, e quando',
      unknown: 'Aparelho desconhecido',
      unknownTip:
        'Aberta antes de os aparelhos serem identificados, ou por um que recusa a medição de audiência.'
    },
    statement: {
      before: '{value} antes',
      deltaTip: 'Diferença face aos {period} anteriores.',
      dropped: {
        label: 'Rondas largadas',
        of: '{part:number} de {whole:number}',
        tip: 'Rondas começadas e abandonadas antes da revelação: a mesa mudou de jogo, fechou ou esvaziou.'
      },
      length: {
        hours: '{h:number} h {m}',
        hoursFlat: '{h:number} h',
        label: 'Duração de uma mesa',
        minutes: '{n:number} min',
        tip: 'Duração mediana, da primeira ronda de uma mesa à última.'
      },
      rounds: {
        label: 'Rondas',
        tip: 'Rondas reveladas, mais as abandonadas antes da revelação, no período.'
      },
      seats: {
        label: 'Jogadores por mesa',
        range: 'mediana · {min:number} a {max:number}',
        tip: 'Lugares ocupados no pico de cada mesa: a mediana, depois a mesa mais pequena e a maior.'
      },
      tables: {
        label: 'Mesas',
        tip: 'Mesas terminadas no período com pelo menos uma ronda jogada até à revelação. As outras são contadas à parte.',
        unplayed: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} aberta sem jogar',
              other: '{?} abertas sem jogar',
              zero: '{?} abertas sem jogar'
            }
          }
        })
      }
    },
    table: {
      answered: 'Responderam',
      answeredCell: '{answers:number} / {players:number}',
      answeredColumn: 'Responderam',
      answeredTip: 'Respostas dadas sobre os lugares de cada ronda.',
      byGame: 'Por jogo',
      clock: 'Minuto a minuto',
      closedAt: 'terminada às {time}',
      content: 'Conteúdo',
      correct: 'Certas',
      doors: {
        game: 'Aberta a partir de um jogo',
        lineUp: 'Uma partida composta',
        lobby: 'Aberta a partir do início',
        readyMade: 'Uma partida já pronta'
      },
      dropped: 'Largada',
      droppedCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} largada',
            other: '{?} largadas',
            zero: '{?} largadas'
          }
        }
      }),
      fewer: 'Menos rondas',
      median: 'Mediana',
      mode: 'Modo',
      more: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Mais uma ronda',
            other: 'Mais {?} rondas',
            zero: 'Mais {?} rondas'
          }
        }
      }),
      noRounds: 'Nenhuma ronda jogada.',
      noWall: 'Sem ecrã grande',
      openRound: 'Abrir a ronda das {time}',
      pause: 'pausa de {length}',
      readyMadeChanged: '{name}, alterada',
      rounds: 'As rondas',
      settings: {
        added: 'Adicionado',
        changed: 'Alterado pelo anfitrião',
        dropped: 'Substituído',
        no: 'Não',
        removed: 'Retirado',
        title: 'Definições'
      },
      tail: 'Nenhuma ronda depois das {time}: a mesa ficou aberta até às {end}.',
      time: 'Hora',
      title: 'Mesa das {time}, {day}',
      trail: 'Onde estás',
      wall: 'Com ecrã grande'
    },
    tier: {
      easy: 'Fácil',
      hard: 'Difícil',
      medium: 'Médio',
      none: 'Sem nível'
    },
    title: 'Bastidores',
    unreachable: {
      detail: 'Verifica a ligação e tenta outra vez.',
      retry: 'Tentar outra vez',
      retrying: 'Nova tentativa a cada dez segundos.',
      title: 'Servidor inacessível'
    },
    views: {
      reports: 'Relatórios',
      rooms: 'Mesas a decorrer'
    },
    withoutOwn: {
      hidden: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} ronda afastada',
            other: '{?} rondas afastadas',
            zero: '{?} rondas afastadas'
          }
        }
      }),
      label: 'Sem as minhas mesas',
      tip: defineTranslation(
        'Mesas abertas num dispositivo marcado como teu, ou conduzidas por um programa: {rounds:plural} e {tables:plural} afastadas de todos os números.',
        {
          plural: {
            rounds: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            },
            tables: { one: '{?} mesa', other: '{?} mesas', zero: '{?} mesas' }
          }
        }
      )
    }
  },
  assistant: {
    address: {
      copy: 'Copiar o endereço',
      heading: 'Copia o endereço',
      note: 'Sem conta nem chave: basta o endereço.'
    },
    ask: {
      copy: 'Copiar o exemplo',
      example:
        'Prepara duas horas de jogos para uma família com crianças pequenas, sem nada que o anfitrião tenha de decidir.',
      heading: 'Pede por palavras tuas',
      note: 'Diz quem está à mesa, por quanto tempo e o que deixar de fora.',
      ownQuiz: {
        copy: 'Copiar o quiz da família',
        example:
          'Escreve um quiz de dez perguntas sobre a nossa família — eu falo-te de nós — e põe-no a abrir uma hora de jogos.',
        note: 'O link tem todas as respostas: abre-o tu, em vez de o mandares à mesa.'
      }
    },
    connect: {
      claude: {
        name: 'Claude',
        steps:
          'Configurações → Conectores → Adicionar conector personalizado e, de seguida, cola o endereço.'
      },
      claudeCode: {
        command: 'claude mcp add --transport http melee {url}',
        copy: 'Copiar o comando',
        name: 'Claude Code'
      },
      heading: 'Adiciona-o ao teu assistente',
      other: {
        name: 'Outro assistente',
        steps:
          'Qualquer assistente que aceite um servidor MCP remoto: dá-lhe o endereço como Streamable HTTP.'
      }
    },
    intro:
      'Um assistente de IA como o Claude pode montar a partida por ti: conhece todos os jogos da prateleira e devolve um link que a abre pronta a jogar.',
    outcome:
      'Responde com um link. Abre-o no ecrã que vai conduzir a mesa: a partida fica lá montada, pronta para abrir uma mesa ou para guardar entre as tuas.',
    title: 'Preparar com um assistente'
  },
  atlas: {
    answer: {
      cancel: 'Cancelar',
      confirm: 'Pôr aqui',
      sent: 'O teu peão está pousado. À espera dos outros.'
    },
    asks: {
      name: 'Nomear {places} no mapa',
      place: 'Encontrar {places}',
      places: {
        countries: 'um país',
        frenchCities: 'uma cidade francesa',
        portugueseCities: 'uma cidade portuguesa',
        worldCapitals: 'uma capital'
      }
    },
    country: COUNTRY_NAMES_PT,
    direction: {
      label: 'A ronda pede',
      name: 'Nomear o local assinalado no mapa',
      place: 'Pôr no mapa o local nomeado'
    },
    home: {
      description:
        'Aparece um país, uma capital ou uma cidade de Portugal ou de França, e toda a gente pousa um peão num mapa que se pode ampliar: em cima, conta por inteiro; fora, paga-se ao quilómetro. Na revelação, cada peão traça a sua linha até ao local. Ou ao contrário: o mapa assinala um local, e a mesa diz o nome.',
      rules: {
        first:
          'Aparece um lugar em cada ecrã: um país, uma capital, ou uma cidade de França ou de Portugal.',
        points:
          'Um peão dentro do lugar vale os 100 pontos. Fora, é pago ao quilómetro até à fronteira, cada vez menos, por isso falhar por pouco ainda pontua. O mais perto ganha sempre mais, e a rapidez só desempata respostas perfeitas.',
        second:
          'Cada um põe o seu peão num mapa com zoom, onde acha que fica o lugar.',
        third:
          'Na resposta, cada peão traça a sua linha até ao lugar verdadeiro, e a mesa toda vê quem ficou mais perto. Ao contrário, o mapa acende um lugar e toda a gente o nomeia.'
      }
    },
    howTo: {
      name: 'Descobre o nome do local assinalado.',
      place: 'Pousa o teu peão onde fica o local.'
    },
    map: {
      hint: 'Amplia e pousa o teu peão em cima',
      label: 'Mapa do mundo',
      labelFrance: 'Mapa de França',
      labelPortugal: 'Mapa de Portugal',
      loading: 'A desdobrar o mapa…',
      moveHint: 'Escolhe outro sítio para o mudar',
      whole: 'O mundo inteiro',
      wholeFrance: 'Toda a França',
      wholePortugal: 'Todo o Portugal',
      zoomIn: 'Ampliar',
      zoomOut: 'Reduzir'
    },
    name: 'Atlas',
    naming: {
      capital: 'Que capital é esta?',
      city: 'Que cidade é esta?',
      country: 'Que país é este?'
    },
    places: {
      countries: 'Países do mundo',
      frenchCities: 'Cidades de França',
      label: { name: 'Para nomear', place: 'Para situar' },
      portugueseCities: 'Cidades de Portugal',
      worldCapitals: 'Capitais do mundo'
    },
    play: 'Jogar Atlas',
    prompt: 'Situa {place}',
    reveal: {
      away: 'a {distance} km',
      capitalOf: '{capital}, {country}',
      capitalTitle: 'A capital:',
      cityTitle: 'A cidade:',
      inside: 'Dentro',
      km: '{distance} km',
      onTheSpot: 'Em cheio',
      title: 'O país:'
    },
    roundDuration: 'Tempo por ronda',
    scoring:
      'Toda a gente pousa o peão ao mesmo tempo. Dentro do país vale 100 pontos, e cada vez menos até nada a 1500 km da fronteira — quanto mais perto, mais vale.',
    scoringCapitals:
      'Toda a gente pousa o peão ao mesmo tempo. A menos de 100 km da capital vale 100 pontos, e cada vez menos até nada a 1000 km.',
    scoringCities:
      'Toda a gente pousa o peão ao mesmo tempo, num mapa de França. A menos de 25 km da cidade vale 100 pontos, e cada vez menos até nada a 150 km.',
    scoringMixed:
      'Toda a gente pousa o peão ao mesmo tempo — um país, uma capital ou uma cidade, conforme a ronda. Quanto mais perto o teu peão, mais vale, até 100 pontos.',
    scoringName: {
      choice:
        'O mapa mostra um local e propõe quatro nomes, a toda a gente ao mesmo tempo. O certo vale 100 pontos, e cada um pode mudar até ao fim do tempo.',
      staked:
        'O mapa mostra um local e cada um escolhe como responde: dois nomes, quatro nomes, ou escreve. O certo vale 40, 60 ou 100 pontos. Um nome escolhido pode mudar até ao fim do tempo; o que se escreve só se envia uma vez.',
      typed:
        'O mapa mostra um local e toda a gente escreve o nome ao mesmo tempo. O nome certo vale 100 pontos.'
    },
    scoringPortugueseCities:
      'Toda a gente pousa o peão ao mesmo tempo, num mapa de Portugal. A menos de 12 km da cidade vale 100 pontos, e cada vez menos até nada a 75 km.',
    tagline: 'Um local. Pousa o teu peão em cima, ou diz o nome.'
  },
  blacksquare: {
    answer: {
      found: '«{line}»: encontrada',
      label: 'Uma resposta',
      miss: '«{line}»: nada',
      retry: 'As que quiseres. Uma delas é a palavra negra.'
    },
    answerCount: {
      label: 'Respostas a encontrar',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} resposta',
            other: '{?} respostas',
            zero: '{?} respostas'
          }
        }
      })
    },
    blackWord: {
      ends: 'A tua ronda acaba aqui. Não vale nada.',
      givenBy: 'Dada por',
      nobodyGave: 'Ninguém a deu',
      stamp: 'Palavra negra'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} tema caseiro',
            other: '{?} temas caseiros',
            zero: '{?} temas caseiros'
          }
        }
      }),
      spent: 'Temas caseiros esgotados'
    },
    domains: {
      culture: 'Cultura',
      food: 'Cozinha',
      home: 'Casa e dia a dia',
      label: 'Temas',
      leisure: 'Lazer e desporto',
      nature: 'Natureza e animais',
      world: 'Mundo'
    },
    duration: 'Tempo por ronda',
    found: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} de {total:number} encontrada pela mesa',
          other: '{?} de {total:number} encontradas pela mesa',
          zero: '{?} de {total:number} encontradas pela mesa'
        }
      }
    }),
    grid: 'As respostas',
    home: {
      description:
        'Sai um tema — os filmes de Quentin Tarantino, os países que fazem fronteira com a França — e quatro respostas escondem-se atrás dele — até nove, se quiseres —, as menos óbvias a valer mais. Toda a gente dispara respostas do seu ecrã, quantas quiser. Escondida entre elas está uma palavra negra: uma resposta que parece certa e não é, e quem cair nela perde a ronda.',
      rules: {
        first:
          'Aparece um tema, como os filmes de Quentin Tarantino ou os países que fazem fronteira com França. Atrás dele escondem-se quatro respostas, ou de três a nove, e uma palavra negra.',
        points:
          'Uma grelha completa vale 100 pontos. Uma resposta rara pesa três vezes uma óbvia, e uma que mais ninguém encontrou conta a dobrar. Cair na palavra negra não vale nada nessa ronda.',
        second:
          'Cada um envia respostas do seu ecrã, quantas quiser. A palavra negra parece certa e não é: cai nela e perdes a ronda.',
        third:
          'A resposta vira todas as casas escondidas, e a palavra negra com elas. Em equipas, também se pode jogar em voz alta: uma equipa fala, um jogador de outra marca as respostas.'
      }
    },
    howTo: 'Descobre as respostas escondidas e evita a palavra preta.',
    lone: {
      doubled: '×2',
      hint: 'Uma resposta que só um jogador encontra vale a dobrar.',
      label: 'Mais ninguém a encontrou',
      said: 'Mais ninguém a encontrou, por isso valeu a dobrar'
    },
    name: 'Casa negra',
    nobody: 'Ninguém',
    othersLooking: 'Os outros ainda procuram.',
    play: 'Jogar Casa negra',
    scoring:
      'Há respostas escondidas, e a grelha vale 100 pontos repartidos entre elas: uma óbvia conta uma parte, uma menos conhecida duas, uma rara três. Cai na palavra negra e a tua ronda não vale nada.',
    scoringLoneFinds:
      'Há respostas escondidas, e a grelha vale 100 pontos repartidos entre elas: uma óbvia conta uma parte, uma menos conhecida duas, uma rara três, e uma resposta que mais ninguém encontra conta a dobrar — a grelha continua a valer 100 no máximo. Cai na palavra negra e a tua ronda não vale nada.',
    scoringSpoken:
      'Uma equipa diz as respostas em voz alta e alguém de outra equipa vai-as marcando. A grelha vale 100 pontos repartidos entre as suas respostas: uma óbvia conta uma parte, uma menos conhecida duas, uma rara três. Se a palavra negra for dita, a ronda da equipa não vale nada.',
    spoken: {
      blackWord: {
        ask: 'Disseram-na? A ronda deles acaba e não vale nada.',
        confirm: 'Disseram-na',
        keep: 'Não disseram'
      },
      guessing: 'Em voz alta: <name>{team}</name>',
      hidden: 'Escondida: podes mostrar o ecrã sem revelar nada.',
      hide: 'Esconder a lista',
      keep: 'Tens a lista de <name>{team}</name>. Marca cada resposta que ouvires.',
      keeper: '<name>{nickname}</name> tem a lista',
      show: 'Ver a lista',
      yourTeam:
        'Digam as vossas respostas em voz alta. <name>{nickname}</name> marca-as.'
    },
    tagline: 'Respostas escondidas. Uma palavra negra.',
    /** A cell's tier said aloud, where the pips show it and the sheet's pay is the seat's own figure. */
    tierOf: 'Nível {tier:number} de {most:number}',
    yours: 'Encontraste-a'
  },
  blindtest: {
    answer: {
      anyOrder:
        'O título, o artista, ou os dois — quantas tentativas quiseres.',
      anyOrderFilm:
        'O filme, o compositor, ou os dois — quantas tentativas quiseres.',
      artistFound: 'Artista ✓',
      bothFound: 'Já tens os dois. Relaxa.',
      composerFound: 'Compositor ✓',
      filmFound: 'Filme ✓',
      titleFound: 'Título ✓'
    },
    /**
     * The one screen in the product that admits to being silent. A console that
     * reloaded mid-round never asked the browser for permission, and nothing on
     * the screen would otherwise say so.
     */
    audio: {
      /**
       * What the last press got. Without these the offer above repeats itself
       * for the whole evening and nothing on the screen ever says that every
       * press has already failed.
       *
       * `blocked` names the site's sound permission rather than saying "try
       * again", because the press behind it is always a real gesture — both
       * `unlock()` call sites are synchronous inside `onPress` — so a
       * `NotAllowedError` here is a setting rather than a mistimed press, and
       * pressing again answers it identically for the rest of the evening.
       *
       * All three end on the same way out, so a console that cannot be fixed
       * where it stands is told once what to do instead of three times what
       * went wrong.
       */
      /**
       * A clip the speaker was allowed to play and could not: the file, never
       * the screen, so nothing here asks for a press.
       */
      fault: {
        stalled:
          'A música ficou presa a carregar aqui. Verifica a ligação deste ecrã.',
        unreachable:
          'A música não carrega aqui. Um bloqueador de anúncios, a proteção contra rastreio do navegador ou um filtro de rede costuma bloqueá-la: autoriza este site, ou revela esta música e passa à seguinte.'
      },
      /**
       * Told to the console about the room’s screen, which is the one sounding
       * and the one the host is not looking at.
       */
      onWall: {
        blocked:
          'O ecrã grande fica mudo até alguém carregar lá em Ligar o som.',
        stalled:
          'A música ficou presa a carregar no ecrã grande. Revela esta música e passa à seguinte, ou verifica a ligação desse ecrã.',
        unreachable:
          'O ecrã grande não consegue carregar a música. Um bloqueador de anúncios, a proteção contra rastreio do navegador ou um filtro de rede costuma bloqueá-la lá: autoriza este site nesse ecrã, ou revela esta música e passa à seguinte.'
      },
      pause: 'Pausa',
      playing: 'A música toca aqui agora.',
      refused: {
        blocked:
          'O navegador recusou o som. Autoriza-o para este site, ou conduz a mesa a partir de outro ecrã.',
        broken:
          'Algo falhou do nosso lado. Tenta outra vez, ou conduz a mesa a partir de outro ecrã.',
        unsupported:
          'Este ecrã não consegue tocar o excerto. Conduz a mesa a partir de outro ecrã.'
      },
      replay: 'Do início',
      resume: 'Retomar',
      silent: 'Não sai som daqui.',
      start: 'Ligar o som'
    },
    clip: 'Duração da ronda',
    decade: {
      '1970s': 'Anos 70',
      '1980s': 'Anos 80',
      '1990s': 'Anos 90',
      '2000s': 'Anos 2000',
      '2010s': 'Anos 2010',
      '2020s': 'Anos 2020',
      label: 'Que anos'
    },
    deezerCredit: 'Música do Deezer',
    flash: 'Flash',
    genre: {
      '52': 'Canção francesa',
      '106': 'Eletrónica',
      '113': 'Dance',
      '116': 'Rap e hip-hop',
      '129': 'Jazz',
      '132': 'Pop',
      '144': 'Reggae',
      '152': 'Rock',
      '165': 'R&B',
      '169': 'Soul e funk',
      '197': 'Latina',
      '464': 'Metal',
      label: 'Que música'
    },
    hearing: {
      flashOf: 'Flash de {seconds:number} s',
      label: 'O que se ouve',
      whole: 'Tudo'
    },
    home: {
      description:
        'Às vezes bastam três notas, e a mesa inteira já anda à procura. Título, artista, ou os dois: quem souber primeiro leva a ronda.',
      rules: {
        first:
          'Um excerto de 30 segundos toca no ecrã que dá o som à mesa. O anfitrião escolhe de onde vem a música: os tops, as décadas, as bandas sonoras de filmes, os grandes clássicos ou qualquer playlist do Deezer.',
        points:
          'O título ou o artista sozinho vale 40 pontos, os dois juntos os 100 da ronda. Acertar vem primeiro: a rapidez só paga a última décima parte, o suficiente para separar dois jogadores que sabiam os dois. O anfitrião pode desligar a rapidez para uma mesa de crianças e avós.',
        second:
          'Cada um responde no seu ecrã: escreve o título e o artista, escolhe entre quatro sugestões, ou toca na campainha e diz em voz alta, e o anfitrião decide. Numa banda sonora, é o filme que tens de adivinhar.',
        third:
          'Depois aparece a resposta, com a capa, o título e o artista, e a classificação avança. Em modo flash, a música toca só um segundo ou dois, e respondes em silêncio.'
      }
    },
    howTo: {
      buzzer: 'Carrega na campainha assim que souberes e responde em voz alta.',
      choice: 'Ouve e escolhe o título certo.',
      staked: 'Escolhe entre duas ou quatro respostas, ou escreve a tua.',
      typed: 'Escreve o título e o artista.',
      typedFilm: 'Escreve o filme e o compositor.',
      typedMixed: 'Escreve o título ou o filme, e o artista.'
    },
    listening: 'A ouvir…',
    mixing: {
      crossed: 'Cruzados',
      crossedHint: 'Só faixas de {genres} dos {decades}.',
      crossedHintEvery: 'Só faixas de {genres}, de todas as décadas.',
      label: 'Géneros e décadas',
      mixed: 'Misturados',
      mixedHint:
        'Uma faixa de {genres} do momento, ou qualquer faixa dos {decades}.',
      mixedHintEvery:
        'Uma faixa de {genres} do momento, ou qualquer faixa de qualquer década.'
    },
    name: 'Adivinha a música',
    oneHearing: 'Só se ouve uma vez',
    play: 'Jogar Adivinha a música',
    reveal: {
      title: 'Era'
    },
    scoring: {
      buzzer:
        'Quem tocar primeiro responde em voz alta. O anfitrião decide o título e o artista, 40 pontos cada e 100 pelos dois — uma resposta errada deixa-te fora da ronda até ao fim.',
      choice:
        'Quatro opções sobre o mesmo excerto, toda a gente ao mesmo tempo. A certa vale 100 pontos, e cada um pode mudar até ao fim do tempo.',
      staked:
        'Cada um escolhe como responde sobre o mesmo excerto: duas opções, quatro opções, ou escreve. A certa vale 40, 60 ou 100 pontos; a escrever, título ou artista sozinho vale 40. Uma opção escolhida pode mudar até ao fim do tempo; o que se escreve só se envia uma vez.',
      typed:
        'Toda a gente escreve, sobre o mesmo excerto. Título ou artista sozinho vale 40 pontos, e os dois juntos valem 100.'
    },
    scoringFilm: {
      buzzer:
        'Quem tocar primeiro responde em voz alta. O anfitrião decide o filme e o compositor, 40 pontos cada e 100 pelos dois — uma resposta errada deixa-te fora da ronda até ao fim.',
      typed:
        'Toda a gente escreve, sobre o mesmo excerto. Filme ou compositor sozinho vale 40 pontos, e os dois juntos valem 100.'
    },
    scoringMixed: {
      buzzer:
        'Quem tocar primeiro responde em voz alta: o título e o artista, ou o filme e o compositor quando é música de cinema. O anfitrião decide cada um, 40 pontos cada e 100 pelos dois — uma resposta errada deixa-te fora da ronda até ao fim.',
      typed:
        'Toda a gente escreve, sobre o mesmo excerto: o título e o artista, ou o filme e o compositor quando é música de cinema. Um dos dois sozinho vale 40 pontos, e os dois juntos valem 100.'
    },
    source: {
      catalogue: 'O catálogo',
      chart: 'Os tops',
      children: 'Canções para crianças',
      childrenHint: 'Disney, desenhos animados e canções infantis.',
      classics: 'Os clássicos',
      decades: 'As décadas',
      film: 'Música de cinema',
      label: 'De onde vêm as músicas',
      noneInPlaylist:
        'Nada que se possa tocar nessa playlist. Verifica o identificador.',
      noneInSearch:
        'Nada suficientemente conhecido corresponde. Tenta outra pesquisa.',
      playlist: 'Uma playlist Deezer',
      playlistId: 'Identificador da playlist',
      playlistIdHint: 'O número no fim do endereço Deezer da playlist.',
      preview: 'Ver o que dá',
      query: 'Pesquisar',
      queryHint: 'A tua pesquisa vai para o Deezer, que encontra as músicas.',
      ready: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} música pronta',
            other: '{?} músicas prontas',
            zero: '{?} músicas prontas'
          }
        }
      }),
      search: 'Uma pesquisa',
      strands: 'De onde tira',
      wholeCatalogue: 'O catálogo inteiro'
    },
    tagline: 'Acerta na música antes de toda a gente.',
    verdict: {
      artistOnly: 'Só o artista',
      both: 'Título + artista',
      bothFilm: 'Filme + compositor',
      composerOnly: 'Só o compositor',
      filmOnly: 'Só o filme',
      miss: 'Errado',
      titleOnly: 'Só o título'
    }
  },
  board: {
    at: 'Casa {case:number}',
    back: 'Fazer {team} recuar uma casa',
    case: 'Casa {case:number} de {length:number}',
    finish: 'Chegada',
    fix: 'Corrigir as casas',
    forward: 'Fazer {team} avançar uma casa',
    /** Under the whole track, on a screen in the hand when no wall draws the race. */
    lead: {
      ahead: defineTranslation('À frente por {gap:plural}', {
        plural: {
          gap: { one: '{?} casa', other: '{?} casas', zero: '{?} casas' }
        }
      }),
      behind: defineTranslation(
        '<name>{leader}</name> à frente, por {gap:plural}',
        {
          plural: {
            gap: { one: '{?} casa', other: '{?} casas', zero: '{?} casas' }
          }
        }
      ),
      level: 'Empate na frente'
    },
    more: '+{count:number}',
    points: 'Aos pontos',
    recentre: 'Recentrar',
    rule: {
      answer: 'Uma resposta certa avança 3 casas; em parte certa, menos.',
      noClock: 'A rapidez não conta.',
      quickest:
        'Quando vários acertam, o mais rápido avança mais uma casa se respondeu pelo menos 0,3 s antes do seguinte.'
    },
    setting: {
      catchUp: {
        hint: 'Quem estiver longe do primeiro avança mais uma casa numa ronda em que pontue.',
        label: 'Ajudar os últimos'
      },
      /** The lobby's board preview, which opens the setup on the board's strip. */
      hint: {
        points: 'Pontos em cada ecrã: o maior total ganha.',
        seats:
          'Sem pontos: um peão por jogador num tabuleiro, que avança a cada ronda.',
        teams:
          'Sem pontos: um peão por equipa num tabuleiro, que avança a cada ronda.'
      },
      label: 'Joga-se',
      points: 'Aos pontos',
      /** Under each length on the board's strip, which prints the number alone. */
      unit: 'casas'
    },
    standing: '{team}: casa {case:number} de {length:number}',
    start: 'Partida',
    summary: 'um tabuleiro de {length:number} casas',
    walked: '+{count:number}',
    /** What the round walked a seat's pawn, on the round's podium. */
    walkedSquares: defineTranslation('{count:plural}', {
      plural: {
        count: { one: '+{?} casa', other: '+{?} casas', zero: '+{?} casas' }
      }
    }),
    /** Beside the figure a seat's own round token prints alone: what it counts. */
    walkedUnit: defineTranslation('{count:plural}', {
      plural: { count: { one: 'casa', other: 'casas', zero: 'casas' } }
    })
  },
  buzz: {
    action: 'Tocar',
    blocked: {
      host_away: 'O anfitrião ausentou-se. Está tudo em pausa.',
      round_not_running: 'À espera do anfitrião',
      someone_else_buzzed: 'Alguém foi mais rápido',
      you_already_missed: 'Estás fora desta ronda',
      your_answer_is_pending: 'Diz a tua resposta em voz alta'
    },
    sendFailed: 'O toque não chegou. Toca outra vez.',
    theyBuzzed: '<name>{nickname}</name> tocou',
    won: 'É a tua vez. Di-lo em voz alta'
  },
  buzzer: {
    clearLockouts: 'Pôr toda a gente em jogo',
    home: {
      description:
        'As perguntas trazes tu — uma charada, um quiz numa folha, uma lição, o que a mesa quiser. Aqui só se decide uma coisa: quem foi o mais rápido. E isso nunca está em dúvida.',
      rules: {
        first:
          'O anfitrião traz o conteúdo: uma charada, um quiz em papel, uma aula, um jogo seu. Aqui só há a campainha.',
        points:
          'Uma resposta certa leva os 100 pontos da ronda. A ronda não tem relógio, é o anfitrião que marca o ritmo, e a classificação guarda a pontuação de todos.',
        second:
          'O ecrã de cada um passa a ser uma campainha. Quem tocou primeiro decide-se no instante em que os toques chegam, por isso não há discussão possível.',
        third:
          'Quem tem a palavra responde em voz alta, e o anfitrião diz se está certo ou errado. O anfitrião decide se uma resposta errada fica de fora o resto da ronda, e pode reabrir a corrida.'
      }
    },
    howTo: 'Carrega na campainha assim que tiveres a resposta.',
    lockout: 'Uma resposta errada deixa-te fora',
    name: 'Campainha',
    play: 'Jogar à Campainha',
    running: 'Faz a tua pergunta',
    scoring:
      'O mais rápido responde em voz alta, e o anfitrião diz se está certo. 100 pontos se estiver — e uma resposta errada deixa-te fora até o anfitrião te pôr de novo em jogo.',
    tagline: 'As tuas perguntas, e uma corrida à campainha.'
  },
  challenge: {
    atTheTable: 'Joga-se à mesa — o anfitrião anuncia a classificação.',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} desafio caseiro',
            other: '{?} desafios caseiros',
            zero: '{?} desafios caseiros'
          }
        }
      }),
      spent: 'Desafios caseiros esgotados'
    },
    hand: {
      aloud: 'Digo-o em voz alta',
      own: 'O teu desafio',
      spent: 'O banco esgotou-se: escreve o desafio, ou di-lo em voz alta.',
      write: 'Escrever o meu',
      writePlaceholder: 'Ou escreve o teu…'
    },
    home: {
      description:
        'Cortar um legume em duas metades com o mesmo peso, empilhar o maior número de batatas: o desafio joga-se à mesa, longe dos ecrãs. O anfitrião mostra-o no ecrã grande, diz quem ficou em primeiro, segundo e terceiro, e os pontos entram na classificação como os de qualquer ronda.',
      rules: {
        first:
          'O anfitrião mostra um desafio no ecrã grande, escrito ou tirado de uma lista: cortar um legume em duas metades com o mesmo peso, empilhar o maior número de batatas de raclette.',
        points:
          'O primeiro leva 100 pontos, o segundo dois terços, o terceiro um terço. Em equipas, o anfitrião ordena as equipas. Um desafio encaixa numa partida entre quaisquer outros jogos.',
        second:
          'A mesa joga-o a sério, longe dos ecrãs. Toda a gente assiste, torce e contesta.',
        third:
          'O anfitrião diz quem ficou em primeiro, segundo e terceiro, e os pontos chegam à classificação como em qualquer outra ronda.'
      }
    },
    howTo: 'Lê o desafio e joga-o à mesa.',
    line: {
      aloud: 'Se ficar vazio, dizes-o em voz alta.',
      description:
        'Se ficar vazio, joga-se o desafio mostrado — ou escreve o teu.',
      label: 'O desafio',
      redeal: 'Tirar outro desafio'
    },
    name: 'Desafio',
    own: {
      add: 'Adicionar',
      description:
        'Jogados antes do banco, por esta ordem, mesmo numa ronda que arranca sozinha. Guardados neste ecrã.',
      field: 'Desafio {index:number}',
      new: 'Um novo desafio',
      newPlaceholder: 'Escreve um desafio…',
      played: 'Jogado',
      remove: 'Remover o desafio {index:number}',
      summary: '{count:number} por vir',
      title: 'Os teus desafios'
    },
    places: {
      confirm: 'Confirmar a classificação',
      first: '1.º',
      label: 'Classificação',
      nobody: 'Ninguém ganha',
      none: '—',
      second: '2.º',
      third: '3.º'
    },
    play: 'Jogar ao Desafio',
    scoring:
      'Joga-se à mesa. O anfitrião classifica os três primeiros: 100 pontos para o primeiro, 67 para o segundo, 33 para o terceiro — um empate partilha o lugar.',
    tagline: 'Joga-se à mesa, conta para a classificação.',
    untitled: 'Um desafio à mesa'
  },
  chat: {
    allows: {
      emotes: 'Emojis',
      everything: 'Texto e emojis',
      label: 'Chat',
      nothing: 'Desligado'
    },
    emote: {
      clap: 'Boa',
      cool: 'Que estilo',
      cry: 'A chorar',
      fire: 'Em chamas',
      heart: 'Coração',
      laugh: 'A rir',
      scream: 'Assustado',
      think: 'A pensar'
    },
    field: 'A tua mensagem',
    label: 'Chat',
    opens: {
      always: 'Sempre',
      alwaysHint: 'Alguém pode soprar a resposta durante uma ronda.',
      betweenRounds: 'Entre as rondas',
      label: 'Quando'
    },
    send: 'Enviar'
  },
  compose: {
    addGame: 'Adicionar um jogo',
    count: defineTranslation('{games:plural} · {rounds:plural}', {
      plural: {
        games: { one: '{?} jogo', other: '{?} jogos', zero: '{?} jogos' },
        rounds: { one: '{?} ronda', other: '{?} rondas', zero: '{?} rondas' }
      }
    }),
    entry: {
      drag: 'Mover {name}',
      duplicate: 'Duplicar {name}',
      remove: 'Eliminar {name}'
    },
    lid: {
      caption: 'Compor',
      name: 'A tua partida'
    },
    name: {
      label: 'Nome da partida',
      placeholder: 'A minha partida'
    },
    or: 'ou',
    order: 'Jogos, por ordem',
    play: 'Jogar',
    save: 'Guardar',
    saved: 'Guardada',
    shelf: {
      done: 'OK',
      removeOne: 'Retirar um {name}',
      title: 'Adicionar'
    },
    startFrom: 'Partir de',
    table: 'Regras',
    templateName: '{name} à minha maneira'
  },
  connection: {
    closed: 'A voltar a ligar…',
    connecting: 'A ligar…',
    latency: '· {milliseconds:number} ms',
    open: 'Ligado',
    refused: 'Desligado',
    updating: 'A atualizar…'
  },
  /**
   * These three sentences are not blurb. CC BY-SA 4.0 §3(a)(1)(B) asks that a
   * modification be indicated, and it is the one item on that list owed
   * whatever the upstream supplied — so each has to stay true to what the
   * ingestion in `apps/server/scripts/` actually does to that bank.
   */
  credits: {
    enable:
      'As suas palavras de duas a nove letras foram mantidas, escritas em maiúsculas, como todas as palavras que um jogador pode tentar em inglês.',
    flagIcons:
      'Cada bandeira é desenhada tal como é distribuída, renomeada a partir do seu próprio desenho e não do seu país, e o código do país escrito em cada ficheiro foi substituído, para que o ficheiro enviado a um ecrã nada diga da resposta. Sete bandeiras desenhadas exatamente como a de outro país foram deixadas de fora.',
    frequencyWords:
      'As suas contagens de palavras portuguesas, tiradas de legendas de filmes, ordenam as palavras escondidas em três níveis e escolhem as palavras longas que a mesa reconheceria na revelação; nenhuma palavra é tirada daí.',
    lexique:
      'Cada forma foi escrita nas maiúsculas de A a Z — sem acentos, Œ e Æ escritos com duas letras — e as que tinham um hífen, um apóstrofo ou um espaço foram deixadas de fora, tal como as de menos de duas letras ou de mais de nove. As palavras a descobrir são tiradas dos seus nomes, adjetivos e infinitivos de cinco a oito letras, ordenados pela frequência com que os filmes os dizem, sem palavras grosseiras nem algumas outras que uma revisão considerou impróprias.',
    licences: {
      publicDomain: 'Domínio público',
      scowl: 'Licença SCOWL'
    },
    mintaka:
      'Fornece perguntas e nenhuma resposta errada: as três opções ao lado de cada resposta certa foram construídas aqui, a partir de entidades que o Wikidata classifica no mesmo tipo que a resposta e que são lidas mais ou menos tanto quanto ela em francês. Cinco das suas oito rubricas foram mantidas e associadas aos temas usados aqui, tal como quatro das suas nove formas de pergunta — as outras nomeiam as suas próprias opções na pergunta, aceitam mais respostas do que registam, ou perguntam em dois passos. As perguntas que nomeiam o presente foram deixadas de fora, por o corpus estar fixado em outubro de 2021. Do que restou, só entraram no banco aquelas cuja resposta e cujo tema têm um artigo da Wikipédia em francês que as pessoas realmente leem, e nenhuma resposta aparece mais de cinco vezes num mesmo tema. Parte das suas perguntas foi traduzida para português europeu, sem as que só um país conhece.',
    mmmlu:
      'Uma tradução profissional para francês do MMLU, um teste de referência e não um quiz, filtrada para cultura geral: só foram mantidos os temas que uma mesa pode jogar e, dentro deles, só as perguntas que uma revisão considerou ao alcance de uma mesa. Algumas perguntas foram reformuladas ou corrigidas e algumas respostas erradas substituídas.',
    natura:
      'Cada radical foi desdobrado pelas suas regras de afixos em todas as formas que aceita, na grafia do Acordo Ortográfico de 1990, e cada forma escrita nas maiúsculas de A a Z — sem acentos nem cedilha. Os nomes próprios, as abreviaturas e as formas com hífen ficaram de fora, tal como as de menos de duas letras ou mais de nove. As palavras escondidas saem dos seus substantivos comuns, adjetivos e infinitivos de cinco a oito letras, ordenados pela frequência com que os filmes os dizem, sem as palavras grosseiras e algumas que uma leitura considerou impróprias.',
    openquizzdb:
      'As suas rubricas foram associadas aos temas usados aqui, as suas curiosidades mantidas como a linha mostrada quando a resposta é pública, e as suas perguntas para adultos marcadas para que o anfitrião as possa deixar de fora. As perguntas que não tinham exatamente três respostas erradas foram deixadas de fora, tal como aquelas cujas respostas erradas não se distinguem da certa depois de escritas. Uma resposta escrita de forma diferente da sua própria curiosidade foi corrigida. Parte das suas perguntas foi traduzida para português europeu, sem as que só um país conhece.',
    opentdb:
      'O seu texto chega codificado em HTML e foi descodificado, as suas categorias foram associadas aos temas usados aqui, e as perguntas que não tinham exatamente três respostas erradas foram deixadas de fora, tal como aquelas cujas respostas erradas não se distinguem da certa depois de escritas. Parte das suas perguntas foi traduzida para português europeu, sem as que só um país conhece.',
    others: {
      ai: 'Boa parte do que o Mêlée escreve ele próprio — as perguntas e os enigmas que nenhuma fonte acima assina, os temas, as frases e as pistas dos seus jogos, e toda a tradução para português europeu — foi escrita com um modelo de IA, o Claude, criado pela Anthropic. Tudo foi verificado antes de ser publicado; o português apenas pelo modelo, já que o editor do Mêlée não lê português.',
      deezer:
        'Os excertos, as capas e os títulos do blind test vêm do <deezer>Deezer</deezer>, tocados e mostrados tal como o Deezer os serve.',
      heading: 'Tipos de letra, ícones, mapa, música e escrita',
      notices:
        'Os textos completos das licenças estão em dois ficheiros: <libraries>as bibliotecas de código aberto</libraries> com que o Mêlée é construído e <data>as bandeiras, as perguntas e as palavras</data> que inclui.'
    },
    photographs: 'Fotografias',
    photographsChanges:
      'Cada fotografia é reduzida a 640 píxeis no lado maior e guardada em WebP; nada mais é alterado.',
    polyfact:
      'É construído a partir do Wikidata em catorze formas de pergunta, e sete delas foram mantidas e associadas aos temas usados aqui — as outras perguntam sobre aldeias de que ninguém ouviu falar, ou revelam a resposta na pergunta. Do que restou, só entraram no banco as perguntas cujo tema e cujas quatro opções têm todos um artigo da Wikipédia em francês que as pessoas realmente leem. Uma resposta errada a que a fonte recorria demasiadas vezes foi trocada por outra que quase não usava, e as perguntas cujas respostas erradas não se distinguem da certa depois de escritas foram deixadas de fora.',
    scowl:
      'Os seus três tamanhos mais pequenos dão as palavras a descobrir em inglês: as de cinco a oito letras, em minúsculas e presentes no ENABLE, nunca uma forma flexionada, sem as suas próprias listas de insultos e palavrões nem algumas outras que uma revisão considerou impróprias. O tamanho de onde vem uma palavra diz a sua dificuldade.',
    shareAlike:
      'O banco de perguntas montado e os bancos de palavras inglês e francês são partilhados sob CC BY-SA 4.0, o banco de palavras português sob LGPL 2.1, e o código que os monta é aberto.',
    title: 'Créditos',
    vikidia:
      'Os seus quizzes estão escritos em wikitexto e foram lidos linha a linha para tirar uma pergunta, uma resposta e três respostas erradas. Cada uma das suas páginas foi associada à mão a um dos temas usados aqui, por a wiki não ter rubricas; as que falam da própria wiki foram deixadas de fora. As perguntas com menos de quatro opções, as que têm várias respostas certas e aquelas que dependem de uma fórmula matemática, de código ou de uma imagem foram deixadas de fora. As predefinições que traziam uma unidade ou uma citação foram substituídas pelo que mostram. Cada pergunta mantida foi lida uma vez: as falsas foram retiradas, as que já não nomeavam o seu próprio tema foram completadas, e as que só se ganham escolhendo foram marcadas. Parte das suas perguntas foi traduzida para português europeu, sem as que só um país conhece.',
    whatChanged: 'O que mudámos'
  },
  error: {
    already_buzzed: 'Alguém foi mais rápido.',
    api: {
      rate_limited: 'São muitas mesas. Espera um minuto e tenta outra vez.',
      rejected: 'Isso não passou. Tenta outra vez.',
      unexpected_response:
        'Não soubemos o que fazer com isso. Tenta outra vez.',
      unreachable: 'Não conseguimos chegar ao Mêlée. Tenta daqui a pouco.'
    },
    chat_too_fast: 'Espera um instante antes de enviares outra.',
    colour_still_shown: 'Espera que a cor desapareça antes de enviares a tua.',
    colour_taken: 'Alguém acabou de ficar com essa peça — escolhe outra.',
    false_start: 'Cedo demais. Espera que mude.',
    host_already_connected: 'Alguém já está a conduzir esta mesa.',
    host_away: 'O anfitrião ausentou-se. A ronda fica à espera.',
    host_only_action: 'Só o anfitrião pode fazer isso.',
    host_reconnecting:
      'Esta mesa acabou de perder o anfitrião e está à espera que volte.',
    illegal_move:
      'Esse movimento não é possível: o teu tabuleiro foi atualizado.',
    internal_error: 'Algo falhou do nosso lado. Tenta outra vez.',
    invalid_calculation:
      'Essas peças não dão isso: uma peça usada duas vezes, uma subtração abaixo de um ou uma divisão com resto.',
    invalid_message: 'Não percebemos. Tenta outra vez.',
    joined_mid_round: 'Jogas a partir da próxima ronda.',
    judging_round: 'Estás a julgar esta ronda, e voltas a jogar na próxima.',
    letter_not_in_draw:
      'Essa palavra leva uma letra que não saiu, ou mais vezes do que saiu.',
    music_source_unavailable:
      'O Deezer, de onde vem a música, não responde. Não são as tuas colunas: tenta daqui a pouco.',
    nickname_kept_for_guests: 'Esse nome está reservado aos convidados.',
    nickname_of_away_seat:
      'Um lugar com este nome espera o seu jogador, cujo ecrã se desligou.',
    nickname_taken: 'Esse nome já está ocupado.',
    no_content_available: 'Não resta nada para jogar. Muda as definições.',
    no_game_chosen: 'Escolhe primeiro um jogo.',
    not_in_dictionary: 'Não está no dicionário.',
    not_one_word: 'Uma só palavra, só letras.',
    not_your_turn: 'Esta ronda é um duelo entre dois outros jogadores.',
    opened_elsewhere: 'O teu lugar está agora aberto noutro ecrã.',
    pairing_not_found:
      'Esse código de ecrã expirou. Abre o ecrã outra vez para ter um novo.',
    player_locked_out: 'Estás fora desta ronda.',
    pot_not_climbing: 'O pote ainda não está a subir. Espera que comece.',
    protocol_version_mismatch: 'Esta página está desatualizada. Recarrega-a.',
    rate_limited:
      'É muita coisa de uma vez. Espera um instante e tenta outra vez.',
    removed_by_host: 'O anfitrião tirou-te da mesa.',
    room_closed: 'O anfitrião fechou a mesa.',
    room_full: 'Essa mesa está cheia.',
    room_not_found: 'Não há nenhuma mesa com esse código.',
    room_paused: 'O jogo está em pausa. Espera pelo anfitrião.',
    room_plays_aloud: 'Esta mesa responde em voz alta, sem ecrã para entrar.',
    screen: {
      build: 'versão {build}',
      description:
        'O jogo deparou-se com algo de que não conseguiu recuperar. Recarregar resolve quase sempre — e se o site foi atualizado enquanto este separador estava aberto, resolve sempre.',
      reload: 'Recarregar a página',
      report: 'Já recebemos o relatório:',
      title: 'Algo falhou'
    },
    sheet_not_full:
      'Para dizer stop, cada linha precisa de uma palavra com a letra.',
    spoken_needs_two_teams:
      'Equipa a equipa precisa de duas equipas com alguém em cada uma.',
    stale_round: 'Essa ronda já acabou.',
    teams_locked: 'As equipas já não podem mudar assim.',
    vote_finished: 'Disseste que terminaste: o teu voto está fechado.',
    wall_dismissed: 'O anfitrião dispensou este ecrã.',
    wall_not_paired:
      'Este ecrã não está emparelhado. Emparelha-o a partir do ecrã que conduz a mesa.',
    wrong_first_letter: 'A palavra começa pela letra mostrada.',
    wrong_length: 'Não é o número certo de letras.',
    wrong_phase: 'Tarde demais, o jogo já avançou.'
  },
  estimate: {
    answer: {
      label: 'A tua estimativa',
      send: 'Enviar',
      sent: 'Estimativa enviada. À espera dos outros.'
    },
    asks: {
      area: {
        city: 'Qual é a área desta localidade?',
        country: 'Qual é a área deste país?',
        department: 'Qual é a área deste departamento?',
        region: 'Qual é a área desta região?'
      },
      elevation: { mountain: 'Qual é a altitude desta montanha?' },
      height: { building: 'Qual é a altura deste edifício?' },
      length: { river: 'Qual é o comprimento deste rio?' },
      population: {
        city: 'Quantas pessoas vivem nesta cidade?',
        country: 'Quantas pessoas vivem neste país?',
        department: 'Quantas pessoas vivem neste departamento?',
        region: 'Quantas pessoas vivem nesta região?'
      },
      price: { item: 'Quanto custa?' }
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} número da casa',
            other: '{?} números da casa',
            zero: '{?} números da casa'
          }
        }
      }),
      spent: 'Números da casa esgotados'
    },
    format: {
      estimate: 'Estimar',
      higherlower: 'Mais ou menos',
      label: 'Formato'
    },
    home: {
      description:
        'Uma pergunta cuja resposta é um número — quantas pessoas vivem no Japão, qual a altitude do Monte Branco, quanto custava uma PlayStation 5 no lançamento — e toda a gente escreve a sua estimativa. Ninguém precisa de saber: quanto mais perto, mais pontos, e a revelação põe cada palpite lado a lado com o valor real. Ou dois de uma vez — duas cidades, dois rios — e basta dizer qual é o maior.',
      rules: {
        first:
          'Aparece uma pergunta cuja resposta é um número: quantas pessoas vivem no Japão, qual é a altura do Monte Branco, quanto custava uma PlayStation 5 quando saiu.',
        points:
          'O número exato vale 100 pontos, e quanto mais longe, menos paga, em proporção, por isso falhar por metade pesa o mesmo numa população e numa altura. Três vezes acima ou abaixo não vale nada. No Mais ou menos, cada escolha certa pontua.',
        second: 'Cada um escreve uma estimativa. Ninguém precisa de saber.',
        third:
          'A resposta alinha cada estimativa com o número verdadeiro. Mais ou menos joga-se a partir da mesma caixa: duas cidades, dois rios, e basta dizer qual é o maior.'
      }
    },
    howTo: 'Escreve um número. Quem ficar mais perto marca mais.',
    line: {
      divided: '÷{factor}',
      times: '×{factor}'
    },
    name: 'O número certo',
    /** A number the evening asked in its own unit, which is written as given. */
    ownUnit: '{value} {unit}',
    play: 'Jogar O número certo',
    reveal: {
      over: 'Demasiado alto · ×{factor}',
      spotOn: 'Em cheio',
      under: 'Demasiado baixo · ÷{factor}',
      yours: 'Disseste {guess}'
    },
    roundDuration: 'Tempo para estimar',
    scoring:
      'Uma pergunta cuja resposta é um número, e toda a gente escreve a sua estimativa. Acertar em cheio vale 100 pontos, descendo até zero a três vezes acima ou abaixo do valor — quanto mais perto, mais vale. Sem bónus de rapidez.',
    tagline: 'Ninguém sabe. Quem chega mais perto?',
    /** What the host ticks to choose the questions, each a measure rather than a source. */
    topics: {
      area: 'Áreas',
      height: 'Alturas',
      label: 'Perguntas sobre',
      length: 'Comprimentos',
      population: 'Populações',
      price: 'Preços'
    },
    unitNames: {
      euros: '€',
      kilometres: 'km',
      metres: 'm',
      people: 'habitantes',
      squareKilometres: 'km²'
    },
    units: {
      euros: '{value} €',
      kilometres: '{value} km',
      metres: '{value} m',
      people: '{value} habitantes',
      squareKilometres: '{value} km²'
    }
  },
  /** The page a line-up shared as a link opens on. */
  eveningLink: {
    documentTitle: '{name} — Mêlée',
    open: 'Abrir uma mesa',
    save: 'Guardar',
    saved: 'Guardada',
    /** Under the save press once the line-up is kept. */
    savedWhere: 'Fica à tua espera na página inicial, em «As tuas partidas».',
    unreadable: {
      description:
        'O link ficou provavelmente cortado pelo caminho. Pede-o outra vez, inteiro.',
      documentTitle: 'Link cortado — Mêlée',
      title: 'Esta partida não abre'
    }
  },
  fiveclues: {
    answer: {
      animal: 'Um animal',
      character: 'Uma personagem',
      country: 'Um país',
      film: 'Um filme',
      landmark: 'Um monumento',
      person: 'Uma personalidade'
    },
    climbing: '{count:number} ainda em jogo',
    clue: {
      area: 'área',
      capital: 'Capital',
      inhabitants: 'habitantes',
      reference: 'Comparado com'
    },
    clueDuration: 'Tempo por pista',
    home: {
      description:
        'Um país, uma personalidade, um filme, uma personagem, um animal ou um monumento esconde-se atrás de cinco pistas, da mais difícil à mais óbvia. A mesa inteira sobe a escada uma pista de cada vez, uma resposta por pista. Descobri-lo logo na primeira vale mais, esperar pela última vale menos.',
      rules: {
        first:
          'Há algo escondido: um país, uma pessoa, uma personagem, um filme, um animal ou um monumento.',
        points:
          'Descoberto à primeira pista vale 100 pontos, depois 80, 60, 40 e 20. Quem descobrir na mesma pista é desempatado pela rapidez, mas o mais lento numa pista ganha sempre ao mais rápido na seguinte.',
        second:
          'Cinco pistas abrem-se umas atrás das outras em cada ecrã, da mais difícil à mais óbvia. Uma resposta por pista.',
        third:
          'Quando escolhes entre quatro sugestões, podes mudar de ideias até à próxima pista, mas um erro elimina-te até ao fim da ronda. Quando escreves ou tocas na campainha, tentas outra vez na pista seguinte.'
      }
    },
    howTo: 'Lê as pistas e descobre a resposta o mais cedo possível.',
    kind: {
      cities: 'Cidades',
      comparison: 'Tamanho comparado',
      flag: 'Bandeira e capital',
      image: 'Imagem',
      outline: 'Silhueta',
      text: 'Pista'
    },
    name: 'Cinco pistas',
    outCount: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} eliminado',
          other: '{?} eliminados',
          zero: '{?} eliminados'
        }
      }
    }),
    play: 'Jogar Cinco pistas',
    rung: 'Pista {index:number}, {worth:number} pontos',
    scoring:
      'Quanto mais cedo o encontrares, mais pontos ganhas: 100 na primeira pista, depois 80, 60, 40 e 20 na última.',
    subjects: {
      animal: 'Animais',
      character: 'Personagens',
      country: 'Países',
      film: 'Filmes',
      label: 'Por descobrir',
      landmark: 'Monumentos',
      person: 'Personalidades'
    },
    tagline: 'Descobre-o antes dos outros.',
    you: {
      found: 'Encontrado na pista {index:number}',
      held: 'Uma resposta por pista. Próxima tentativa na pista {index:number}',
      heldLast: 'Uma resposta por pista, e esta era a última',
      kept: 'Resposta guardada até à próxima pista. Carrega nela outra vez para a anular.',
      keptLast:
        'Resposta guardada até ao fim do tempo. Carrega nela outra vez para a anular.',
      lockedLast: 'Erraste, e já não há pistas',
      lockedUntil: 'Erraste. Voltas a carregar na pista {index:number}',
      out: 'Eliminado: escolha errada'
    }
  },
  gamePage: {
    howToPlay: 'Como jogar',
    needs: 'O que é preciso',
    needsText:
      'Um ecrã grande mostra o jogo e o seu código QR: uma televisão, um portátil ou um projetor. Os outros entram com o que tiverem à mão, telemóvel, tablet ou computador, lendo o código QR ou escrevendo o código de quatro caracteres. Nada para instalar, nenhuma conta para criar. Até 24 jogadores, sozinhos ou em equipas, e o anfitrião também pode sentar-se e jogar.',
    otherGames: 'Os outros jogos',
    points: 'Pontos',
    round: 'Uma ronda, passo a passo'
  },
  higherlower: {
    answer: {
      counter: 'Par {index:number} de {count:number}',
      sent: 'Escolha enviada. À espera dos outros.'
    },
    asks: {
      area: {
        city: 'Que localidade ocupa mais área?',
        country: 'Que país é maior?',
        department: 'Que departamento é maior?',
        region: 'Que região é maior?'
      },
      elevation: { mountain: 'Que montanha é mais alta?' },
      height: { building: 'Que edifício é mais alto?' },
      length: { river: 'Que rio é mais comprido?' },
      population: {
        city: 'Que cidade tem mais habitantes?',
        country: 'Que país tem mais habitantes?',
        department: 'Que departamento tem mais habitantes?',
        region: 'Que região tem mais habitantes?'
      },
      price: { item: 'Qual custa mais?' }
    },
    dealt: 'Dois nomes. Qual é o maior?',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} par da casa',
            other: '{?} pares da casa',
            zero: '{?} pares da casa'
          }
        }
      }),
      spent: 'Pares da casa esgotados'
    },
    home: {
      description:
        'Duas cidades, dois rios, duas montanhas: qual tem mais habitantes, qual é mais comprido, qual é mais alta? Um par por ronda, uma escolha, e a revelação mostra os dois números.'
    },
    howTo: 'Lê a pergunta e escolhe uma das duas respostas.',
    name: 'Mais ou menos',
    play: 'Jogar Mais ou menos',
    reveal: {
      higher: 'o maior',
      score: '{right:number} de {count:number} certos',
      yourPick: 'a tua escolha'
    },
    roundDuration: 'Tempo para escolher',
    scoring:
      'Duas coisas do mesmo tipo — duas cidades, dois rios, duas montanhas — e escolhes a maior. Uma escolha certa vale 100 pontos.',
    tagline: 'Dois nomes. Qual deles é maior?'
  },
  home: {
    /** The press that ticks every game of one family, or unticks them once all are. */
    allOfFamily: 'Tudo',
    /** The rows the shelf groups its games into. */
    families: {
      culture: 'Cultura',
      instinct: 'Instinto',
      logic: 'Lógica',
      table: 'Entre vocês',
      words: 'Palavras'
    },
    /** Over the games with no content of their own, shelved under the families. */
    hostTools: 'Tu trazes as perguntas',
    opening: 'A abrir a mesa…',
    openWith: defineTranslation('Abrir uma mesa · {count:plural}', {
      plural: {
        count: { one: '{?} jogo', other: '{?} jogos', zero: 'nenhum jogo' }
      }
    }),
    /** When the last table on a line-up was played, on its ticket. */
    played: {
      days: defineTranslation('Jogada {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'day' } }
      }),
      months: defineTranslation('Jogada {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'month' } }
      }),
      weeks: defineTranslation('Jogada {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'week' } }
      })
    },
    /** Under the statement, on a first visit: what it costs to try, in three answers. */
    promise: 'Grátis · Sem conta · Nada para instalar',
    resume: 'Voltar à mesa',
    /** The press that asks again for a table the room service refused. */
    retryOpening: 'Tentar outra vez',
    rules: 'Regras',
    rulesOf: 'Regras de {game}',
    /** A ticket's star, pressed when the line-up is saved, which leads the row. */
    saveLineUp: 'Guardar «{name}»',
    shelf: 'Ou os teus próprios jogos',
    /** Under the wordmark, on a first visit only: what the product is, in one sentence. */
    statement: 'Jogos para jogar juntos, cada um no seu ecrã.',
    tickAll: 'Marcar todos',
    /** What a family’s press is heard as. */
    tickFamily: 'Marcar tudo: {family}',
    title: 'Mêlée',
    untickAll: 'Desmarcar todos',
    /** The row of line-ups the host starred or played on this machine. */
    yourLineUps: {
      copyLink: 'Copiar a ligação de «{name}»',
      edit: 'Editar «{name}»',
      editTip: 'Editar',
      forget: 'Esquecer «{name}»',
      forgetTip: 'Esquecer',
      gamesAndMore: defineTranslation('{games} e {count:plural}', {
        plural: { count: { other: 'mais {?}' } }
      }),
      played: 'Jogadas recentemente',
      putBack: 'Repor',
      remove: 'Retirar «{name}»',
      removed: '«{name}» retirada',
      removeTip: 'Retirar',
      saveTip: 'Guardar',
      title: 'As tuas partidas'
    }
  },
  host: {
    answered: defineTranslation('{count:plural} de {total:number}', {
      plural: {
        count: {
          one: '{?} resposta',
          other: '{?} respostas',
          zero: '{?} respostas'
        }
      }
    }),
    answerMode: {
      buzzer: 'Quem tocar primeiro',
      calculation: 'Acertar na conta',
      choice: 'Quatro opções',
      colour: 'Refazer a cor',
      flip: 'Virar cartas',
      label: 'Como se responde',
      letters: 'Fazer a palavra mais longa',
      match: 'Pensar como a mesa',
      move: 'Mover o fósforo',
      number: 'Escrever um número',
      order: 'Pôr por ordem',
      pairs: 'Escolher o maior',
      point: 'Marcar no mapa',
      size: 'Redimensionar à escala',
      solve: 'Resolver os quebra-cabeças',
      spoken: 'Equipa a equipa',
      staked: 'À escolha',
      tap: 'Apanhar os quadrados',
      typed: 'Escrever',
      vote: 'Votar em alguém',
      word: 'Encontrar a palavra'
    },
    answerWindow: {
      label: 'Tempo para responder depois de tocar'
    },
    /** A seat taken while a game runs, said for a few seconds and gone. */
    arrival: '<name>{nickname}</name> chega à mesa',
    autoAdvance: 'Tempo até à ronda seguinte',
    backToRoom: 'Voltar à mesa',
    changeGame: {
      confirm: 'Mudar',
      label: 'Mudar de jogo',
      warning: 'Todos ficam no seu lugar, e as pontuações recomeçam do zero.'
    },
    closeRoom: {
      confirm: 'Fechar',
      label: 'Fechar a mesa',
      warning: 'Toda a gente sai, e o código deixa de funcionar.'
    },
    countdown: 'Contagem decrescente',
    difficulty: {
      easy: 'Fácil',
      evening: 'Nível de todos os jogos',
      hard: 'Difícil',
      label: 'Nível',
      mixed: 'Misto'
    },
    endGame: {
      confirm: 'Terminar',
      label: 'Terminar a partida',
      warning: 'Passamos à classificação final.'
    },
    evening: {
      actions: 'Opções de {name}',
      add: 'Adicionar um jogo',
      addHint: 'Outro jogo, ou o mesmo configurado de outra forma',
      challengeLine:
        'O desafio escolhe-se quando chega a sua ronda, entre três: primeiro os teus, depois os do banco.',
      chance: {
        among: defineTranslation('entre {count:plural}', {
          plural: {
            count: { one: '{?} jogo', other: '{?} jogos', zero: '{?} jogos' }
          }
        }),
        drawn: '{count:number} ao acaso',
        endless: 'Depois ao acaso',
        over: defineTranslation('{total:plural}', {
          plural: {
            total: {
              one: 'a mais para {?} ronda',
              other: 'a mais para {?} rondas',
              zero: 'a mais para {?} rondas'
            }
          }
        }),
        overHint:
          'Cada jogo previsto joga-se uma vez: a partida precisa de mais rondas.',
        race: 'Depois ao acaso, até alguém chegar ao fim',
        raise: 'Passar para {count:number}'
      },
      detail: {
        allSubjects: 'Todos os temas',
        drawnCategories: '{count:number} categorias sorteadas',
        everyDecade: 'Todas as décadas',
        loneFinds: 'Uma resposta única vale o dobro',
        oneGo: 'Uma tentativa cada',
        openField: 'Tentativas ilimitadas',
        playlist: 'Playlist Deezer {id}',
        search: '«{query}»',
        swatch: 'Mostrada {shown:number} s, {rebuild:number} s para a refazer',
        without: 'Sem {letters}'
      },
      drag: 'Mover a ronda {number:number}, {name}',
      draw: {
        add: 'Adicionar um jogo ao sorteio',
        addHint: 'Só por sorteio, sem ronda prevista',
        brought:
          'Um jogo cujo conteúdo trazes tu joga-se uma vez: nunca é sorteado.',
        empty: 'Nenhum jogo no sorteio: pode sair qualquer jogo previsto.',
        heading: 'Ao acaso',
        inDraw: 'No sorteio',
        inDrawNamed: '{name} no sorteio',
        onlyDrawn: 'Só no sorteio',
        said: 'Cada ronda depois das previstas é sorteada entre estes jogos.',
        takeOut: 'Tirar {name} do sorteio'
      },
      duplicate: 'Duplicar',
      earlier: 'Mais cedo',
      fills: 'Preenche o resto',
      fixed: 'Já jogada: já não muda.',
      fold: {
        fewer: 'Mostrar menos',
        more: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'Mostrar a seguinte',
              other: 'Mostrar as {?} seguintes',
              zero: 'Mostrar as {?} seguintes'
            }
          }
        })
      },
      later: 'Mais tarde',
      next: 'O que falta',
      once: 'Joga-se uma vez',
      order: {
        balanced: 'Equilibrada',
        hint: {
          balanced: 'Os jogos alternam, nunca o mesmo duas vezes seguidas.',
          random: 'Cada ronda sorteia um jogo, e o mesmo pode voltar.'
        },
        label: 'Ordem',
        random: 'Ao acaso'
      },
      pastThePlan: {
        draw: 'Sorteio',
        hint: {
          draw: 'Jogada a lista, cada ronda sorteia um jogo.',
          repeat: 'Jogada a lista, volta a jogar-se pela mesma ordem.'
        },
        label: 'Depois da lista',
        repeat: 'Do início'
      },
      pick: 'Adicionar um jogo',
      pickHint:
        'Um jogo cujo conteúdo trazes tu joga-se uma vez. Os outros preenchem as rondas que não preparaste.',
      planned: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Previsto',
            other: 'Previsto {?}×',
            zero: 'Previsto {?}×'
          }
        }
      }),
      rounds: 'Jogos previstos',
      settings: 'Configurar',
      span: {
        all: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} ronda',
              other: '{?} rondas',
              zero: '{?} rondas'
            }
          }
        }),
        endless: 'até parares',
        from: 'a partir da ronda {from:number}',
        last: 'ronda {number:number}',
        race: 'até alguém chegar ao fim',
        rest: 'rondas {from:number} a {to:number}'
      },
      stamp: {
        beyond: 'Fora do plano',
        count: '{count:number}×',
        first: 'Primeira',
        next: 'A seguir',
        now: 'Agora',
        once: 'Uma vez',
        played: 'Jogada'
      },
      takenOut: 'Retirado da partida: {name}',
      undo: 'Desfazer'
    },
    eveningEnd: {
      finish: 'Chegada',
      finishSummary: 'Ganha quem chegar primeiro',
      hint: {
        countOnTrack:
          'Chegar ao fim não a termina: espera-se lá pela última ronda.',
        finish: 'A partida acaba assim que alguém chega à última casa.'
      },
      label: 'Fim da partida'
    },
    familyFriendly: {
      hint: {
        off: 'O quiz pode calhar em perguntas para adultos.',
        on: 'Nenhuma pergunta para adultos.'
      },
      label: 'Para toda a família',
      summaryOff: 'com perguntas para adultos'
    },
    final: {
      nobody: 'Ninguém pontuou'
    },
    game: {
      label: 'A que jogamos',
      prompt:
        'Escolhe um jogo para o planear. Podes juntar outros para jogar de seguida.'
    },
    holdReveal: 'Esperar',
    homeContent: {
      music: {
        FRA: {
          beside: 'Misturada',
          hint: {
            beside: 'Música francesa no meio do resto.',
            none: 'Nenhuma playlist francesa.',
            only: 'Só música francesa, enquanto houver.'
          },
          label: 'Música francesa',
          none: 'Nenhuma',
          only: 'Só'
        },
        PRT: {
          beside: 'Misturada',
          hint: {
            beside: 'Música portuguesa no meio do resto.',
            none: 'Nenhuma playlist portuguesa.',
            only: 'Só música portuguesa, enquanto houver.'
          },
          label: 'Música portuguesa',
          none: 'Nenhuma',
          only: 'Só'
        }
      },
      questions: {
        FRA: {
          beside: 'Misturadas',
          hint: {
            beside: 'Perguntas sobre França no meio das outras.',
            none: 'Nenhuma pergunta própria de França.',
            only: 'Só perguntas sobre França, enquanto houver.'
          },
          label: 'Perguntas sobre França',
          none: 'Nenhuma',
          only: 'Só'
        },
        PRT: {
          beside: 'Misturadas',
          hint: {
            beside: 'Perguntas sobre Portugal no meio das outras.',
            none: 'Nenhuma pergunta própria de Portugal.',
            only: 'Só perguntas sobre Portugal, enquanto houver.'
          },
          label: 'Perguntas sobre Portugal',
          none: 'Nenhuma',
          only: 'Só'
        }
      }
    },
    hostDecides: 'Tu decides',
    inPlay: defineTranslation('{count:plural} de {total:number} em jogo', {
      plural: { count: { other: '{?}' } }
    }),
    /** Over the games the host judges however they are answered, last in the list to pick from. */
    judgedGames: 'Estes jogos és tu que os julgas: não jogas.',
    /** On a judged answer mode. */
    judgedMark: {
      host: 'O anfitrião decide',
      you: 'Tu decides, sem jogar'
    },
    judgesGames:
      'Julgas {games} tu mesmo: se também jogares, ficas de fora dessas rondas.',
    keepPlaying: 'Continuar a jogar',
    lineUp: {
      takeOut: 'Retirar'
    },
    needsGame: 'Escolhe a que joga a mesa',
    needsPlayer: 'É preciso pelo menos uma pessoa à mesa',
    /** Beside *Next round*: opens it as two seats of two teams head to head, the room watching. */
    nextDuel: 'Em duelo',
    nextRound: 'Ronda seguinte',
    onTrial: 'Em ensaio',
    /**
     * The console's own panel beside the stage, or its screens behind a tab bar
     * below the split. `stage` is the bar's first tab, the game itself.
     */
    panel: {
      close: 'Fechar o painel',
      fold: 'Recolher o painel',
      label: 'Definições',
      /** Past the lobby, in place of the teams and the board the server no longer lets change. */
      settled: 'Fixado para esta partida',
      tabs: {
        game: 'Jogos',
        players: 'Jogadores',
        room: 'Sala',
        stage: 'Jogar',
        table: 'Regras'
      },
      unfold: 'Manter o painel ao lado'
    },
    /** The reveal of a turn with another team still to play its round. */
    playAgain: 'Jogar outra vez',
    players: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} jogador',
            other: '{?} jogadores',
            zero: '{?} jogadores'
          }
        }
      }),
      remove: 'Retirar da mesa',
      removeNamed: 'Retirar <name>{nickname}</name>'
    },
    /** The console laid out in three zones while a wall shows the game. */
    podium: {
      /** Names the roster's row menu, whose trigger is a bare glyph. */
      actions: '{nickname}, {standing}: alterar ou retirar',
      change: '{nickname}, {standing}: alterar',
      empty:
        'Ainda ninguém. Lê {code} em voz alta, ou mostra o código QR no ecrã grande.',
      /** The roster's summary on a narrow screen, after its first three seats. */
      more: '+{count:number}',
      roster: 'Jogadores',
      settings: 'Definições',
      tied: 'empate'
    },
    /**
     * Points by hand, for a bonus nobody planned or a challenge played at the
     * table. `give` and `take` name a row's +1 and −1 for whoever cannot see the
     * name they sit beside.
     */
    points: {
      add: 'Juntar',
      amount: 'Quantos',
      erase: 'Apagar',
      give: 'Mais um ponto para {name}',
      label: 'Pontos',
      oneLess: '−1',
      oneMore: '+1',
      remove: 'Tirar',
      take: 'Menos um ponto para {name}',
      unit: 'pontos'
    },
    ready: {
      everyone: 'Toda a gente cá está',
      hostAlone: {
        hint: {
          off: 'Assim que toda a mesa disser «Cá estou», o jogo arranca, passa de ronda em ronda, mostra os resultados e recomeça sozinho.',
          on: 'Ninguém tem de dizer «Cá estou»: o jogo, cada ronda, os resultados e a desforra arrancam quando os lançares.'
        },
        label: 'Tu lanças tudo'
      }
    },
    recovery: {
      action: 'Conduzir a mesa daqui',
      description: 'Está no separador Sala da consola, em Este ecrã.',
      field: 'Código de recuperação',
      hint: 'Escreve-o noutro ecrã para conduzir a mesa a partir de lá.',
      invalid: 'Isto não é um código de recuperação.',
      refused: 'Este código não corresponde a esta mesa.',
      retry: 'Tentar outra vez',
      reveal: 'Mostrar o código de recuperação'
    },
    reveal: 'Dar a resposta',
    /** The console's Room tab: the room drawn from above, each shape the button for what it does. */
    roomScene: {
      here: {
        mark: 'Aqui',
        name: 'Este ecrã',
        playsToo: 'E também jogas nele.',
        runs: 'É este ecrã que conduz a mesa.',
        showsGame: 'Mostra o jogo e toca o som.',
        state: 'és tu que conduzes'
      },
      label: 'A mesa vista de cima',
      seat: {
        betweenRounds: 'Podes ocupar um lugar entre duas rondas.',
        free: 'livre',
        launchSeats:
          'Ainda ninguém se sentou: começar a partida dá-te um lugar.',
        lines:
          'Conduzes a mesa sem jogar. Ocupa um lugar para responder a partir deste ecrã, como os outros a partir do seu.',
        name: 'O teu lugar',
        title: 'Jogar também',
        titleTaken: 'O teu lugar à mesa'
      },
      sound: {
        everywhere: 'Todos os ecrãs',
        here: 'Aqui',
        identify: 'Mostrar qual ecrã é qual',
        playsOn: 'Toca em',
        title: 'O som',
        wall: 'O ecrã grande',
        wallNumbered: 'Ecrã {number:number}'
      },
      table: {
        count: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} jogador',
              other: '{?} jogadores',
              zero: '{?} jogadores'
            }
          }
        }),
        empty: 'Ainda ninguém à mesa',
        emptyButYou: 'Ainda não há mais ninguém à mesa'
      },
      wall: {
        anotherLines:
          'Também mostra o jogo. Abre o Mêlée nele, escolhe «Tornar-se o ecrã grande» e escreve aqui o código que ele mostra.',
        anotherTitle: 'Mais um ecrã',
        dismiss: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'Libertar o ecrã grande',
              other: 'Libertar os ecrãs grandes',
              zero: 'Libertar os ecrãs grandes'
            }
          }
        }),
        linesOff:
          'Por agora, este ecrã mostra o jogo e toca o som. Não é preciso mais nada: joga-se muito bem assim.',
        linesOn: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'Mostra o jogo. Este ecrã fica com os comandos.',
              other: 'Mostram o jogo. Este ecrã fica com os comandos.',
              zero: 'Mostram o jogo. Este ecrã fica com os comandos.'
            }
          }
        }),
        name: 'O ecrã grande',
        off: 'nenhum por agora',
        on: defineTranslation('{count:plural}', {
          plural: {
            count: { one: 'ligado', other: '{?} ligados', zero: '{?} ligados' }
          }
        }),
        pairLines:
          'Abre o Mêlée nele e escolhe «Tornar-se o ecrã grande», depois escreve aqui o código que ele mostra.',
        pairTitle: 'Um ecrã ao lado',
        tabTitle: 'Ou um separador deste',
        titleOff: 'Pôr o jogo noutro ecrã',
        titleOn: 'O ecrã grande'
      }
    },
    roundCount: {
      open: 'Sem fim',
      openSummary: 'Até parares',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} ronda', other: '{?} rondas', zero: '{?} rondas' }
        }
      })
    },
    rounds: 'Rondas',
    saved: {
      door: 'Partidas guardadas',
      doorCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} guardada',
            other: '{?} guardadas',
            zero: '{?} guardadas'
          }
        }
      }),
      doorEmpty: 'Guarda esta para a repetir noutro dia',
      empty:
        'Ainda não há partidas guardadas. Dá um nome a esta para a repetir noutro dia.',
      endless: 'Sem fim',
      export: 'Exportar',
      forget: 'Esquecer {name}',
      heading: 'Partidas guardadas',
      import: 'Importar',
      imported: defineTranslation('{evenings:plural} e {lines:plural}.', {
        plural: {
          evenings: {
            one: '{?} partida importada',
            other: '{?} partidas importadas',
            zero: 'Nenhuma partida importada'
          },
          lines: {
            one: '{?} frase nova adicionada',
            other: '{?} frases novas adicionadas',
            zero: 'nenhuma frase nova'
          }
        }
      }),
      importRefused: 'Este ficheiro não é uma exportação do Mêlée.',
      inLobby: 'Uma partida guardada lança-se antes da primeira ronda.',
      loaded: 'A jogar «{name}»',
      name: 'Nome da partida',
      replace: 'Substituir',
      replaces:
        'Já há uma partida guardada com este nome: esta fica no lugar dela.',
      rounds: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} ronda', other: '{?} rondas', zero: '{?} rondas' }
        }
      }),
      run: 'Lançar {name}',
      save: 'Guardar',
      savedOver: '«{name}» está atualizada',
      saveOver: 'Guardar por cima',
      saveOverNamed: 'Guardar por cima de «{name}»'
    },
    seat: {
      action: 'Ocupar um lugar',
      /**
       * What the seat costs, which is not the same thing in a game with no
       * answer to hold back: there the screen is the whole of it, and promising
       * a hidden answer would name something the round does not have.
       */
      cost: {
        hiddenAnswer: 'Deixas de ver a resposta antes dos outros.',
        sharedScreen: 'Corres no ecrã que a mesa inteira está a ver.'
      },
      label: 'Jogar a partir deste ecrã, como',
      leave: 'Deixar o lugar',
      offer: 'Jogar a partir deste ecrã',
      sittingOut: 'Decides esta ronda e voltas a jogar na seguinte.',
      taken: 'Estás a jogar como <name>{nickname}</name>.',
      /**
       * Why there is no seat here, one line per `SeatWithheldReason`. `mode`
       * names the way out rather than the rule, because the strip that undoes
       * it is on the same screen a few lines up.
       */
      withheld: {
        aloud:
          'As equipas respondem em voz alta e tu decides, por isso não há lugar aqui.'
      }
    },
    seatCap: {
      tag: '{cap:number} no máximo',
      warning:
        '{seats:number} na sala: {cap:number} no máximo por ronda, cada um na sua vez.'
    },
    seeResults: 'Ver os resultados',
    setup: {
      group: {
        room: 'A sala',
        table: 'As regras'
      },
      roundInPlay: 'As alterações valem a partir da ronda seguinte',
      summary: {
        holdOpen: 'Próxima ronda quando quiseres'
      }
    },
    skipRound: 'Saltar esta ronda',
    speedBonus: {
      hint: {
        off: 'Só conta a resposta certa: vale os 100 pontos.',
        on: 'Uma resposta perfeita vale 90, e dá-la cedo acrescenta até 10.'
      },
      label: 'Bónus de rapidez',
      summaryOff: 'sem bónus de rapidez'
    },
    standings: 'Classificação',
    startGame: 'Para a mesa!',
    /** The room's own screen while the teams sit down: the evening's card and the trays under it. */
    table: {
      arrivals: {
        chosen: '{count:number} à mesa, a escolher as equipas',
        drawn: '{count:number} à mesa, à espera do sorteio',
        seats: '{count:number} à mesa, cada um com um peão na Partida'
      },
      evening: 'Partida em equipas',
      eveningSeats: 'Cada um por si',
      /** The seats a list on the wall has no room left to name. */
      more: '+{count:number}',
      rules: {
        points: defineTranslation(
          '{rounds:plural}: ganha a equipa que marcar mais.',
          {
            plural: {
              rounds: {
                one: '{?} ronda',
                other: '{?} rondas',
                zero: '{?} rondas'
              }
            }
          }
        ),
        pointsOpen: 'Ganha a equipa que marcar mais.',
        seatTrack: defineTranslation(
          '{rounds:plural}, {length:number} casas: ganha quem for mais longe.',
          {
            plural: {
              rounds: {
                one: '{?} ronda',
                other: '{?} rondas',
                zero: '{?} rondas'
              }
            }
          }
        ),
        seatTrackOpen:
          '{length:number} casas, sem fim: ganha quem estiver mais longe no fim.',
        seatTrackRace: '{length:number} casas: ganha quem chegar primeiro.',
        track: defineTranslation(
          '{rounds:plural}, {length:number} casas: ganha a equipa que for mais longe.',
          {
            plural: {
              rounds: {
                one: '{?} ronda',
                other: '{?} rondas',
                zero: '{?} rondas'
              }
            }
          }
        ),
        trackOpen:
          '{length:number} casas, sem fim: ganha a equipa mais avançada no fim.',
        trackRace: '{length:number} casas: ganha a primeira equipa a chegar.'
      }
    },
    /** How the rounds from here are played, offered where a round can be one team's. */
    verdict: {
      alsoSaid: 'Também responderam:',
      right: 'Certo',
      showAnswer: 'Mostrar a resposta',
      wrong: 'Errado'
    }
  },
  innerclock: {
    counted: defineTranslation('{seconds:number} s', {
      number: {
        seconds: { maximumFractionDigits: 1, minimumFractionDigits: 1 }
      }
    }),
    deadOn: 'Em cheio',
    endCount: 'Parar a contagem',
    gap: defineTranslation('{seconds:number} s', {
      number: {
        seconds: {
          maximumFractionDigits: 1,
          minimumFractionDigits: 1,
          signDisplay: 'exceptZero'
        }
      }
    }),
    go: 'Conta.',
    home: {
      description:
        'O ecrã grande dá um número de segundos e depois todos os ecrãs ficam parados: sem relógio, nada que se mexa. Conta de cabeça e carrega uma só vez quando achares que lá estás — quanto mais perto parares, mais pontos fazes. A mesa pode à vontade distrair-te em voz alta.',
      rules: {
        first: 'Aparece um número de segundos: conta-os de cabeça.',
        points:
          'Em cheio vale 100 pontos, descendo até zero a um quarto do alvo, adiantado ou atrasado. Um só toque, sem segunda oportunidade.',
        second:
          'Todos os ecrãs ficam parados: sem relógio, nada a mexer. Carrega uma vez quando achares que chegaste. A mesa pode distrair-te em voz alta à vontade.',
        third:
          'A resposta mostra a distância de cada toque, adiantado ou atrasado.'
      }
    },
    howTo: 'Conta de cabeça e carrega uma só vez.',
    name: 'Relógio interno',
    nobody: 'Ninguém carregou',
    play: 'Jogar Relógio interno',
    press: 'Parar',
    pressed: 'Registado. Ainda há quem esteja a contar.',
    prompt: {
      after: 'segundos de cabeça',
      before: 'Conta até'
    },
    scoring:
      'Conta de cabeça e carrega uma vez. 100 pontos em cheio, nada a um quarto da contagem de distância — quanto mais perto, mais pontos.',
    silent: 'não carregou',
    tagline: 'Conta de cabeça. Para no segundo exato.',
    target: {
      description: 'Em segundos, de 10 a 180.',
      draw: 'Sortear outro',
      label: 'Contar até'
    }
  },
  invite: {
    action: 'Convidar',
    copied: 'Copiado',
    copyCode: 'Copiar o código',
    copyFailed: 'Não foi possível copiar',
    copyLink: 'Copiar a ligação',
    documentTitle: 'Convite — Mêlée',
    joinLate: 'Entra quando quiseres',
    nextRound: 'Quem chegar durante uma ronda joga a partir da seguinte.',
    project: 'Mostrar o código QR em grande',
    share: 'Partilhar',
    shareTitle: 'Entra na mesa {code} no Mêlée',
    title: 'Lê o código para jogar',
    typeIt: 'Escreve-o em <address>{host}</address>',
    unknown: {
      description:
        'Este código não abre nenhuma mesa. Pode ter sido fechada, ou o código mal lido.',
      title: 'Nenhuma mesa aqui'
    }
  },
  join: {
    host: {
      action: 'Abrir uma mesa'
    },
    player: {
      action: 'Entrar',
      /** The player's door on the home page, named as the person arriving would say it. */
      title: 'Tenho um código'
    },
    /**
     * The door beside *open a table*: the table opens with whoever pressed it
     * already seated and the first round under way, and stays open to anyone
     * arriving after. Never *solo*, because the others can still come.
     */
    rightAway: {
      action: 'Jogar já',
      as: 'Como <name>{nickname}</name>',
      change: 'Mudar',
      name: 'Como te chamamos?',
      starting: 'A pôr a mesa…'
    },
    roomCode: {
      label: 'Código da mesa',
      unknown: 'Nenhuma mesa com este código.',
      unsupportedCharacters: 'Um código de mesa nunca tem {characters}.',
      wrongLength: defineTranslation('{length:plural}', {
        plural: {
          length: {
            one: 'Um código de mesa tem {?} carácter.',
            other: 'Um código de mesa tem {?} caracteres.',
            zero: 'Um código de mesa tem {?} caracteres.'
          }
        }
      })
    }
  },
  legal: {
    host: {
      body: 'O Mêlée é alojado, e as suas mesas conduzidas, por:',
      heading: 'Alojamento',
      location:
        'A Cloudflare, Inc. é uma empresa norte-americana. As mesas, os emparelhamentos dos ecrãs grandes e os relatórios ficam guardados nos seus centros de dados na União Europeia; os seus registos de pedidos ficam na sua rede mundial. O que sai da União Europeia sai ao abrigo do acordo de tratamento de dados da Cloudflare, que assenta no Quadro de Privacidade de Dados UE–EUA e nas cláusulas contratuais-tipo da Comissão Europeia.'
    },
    intro:
      'Quem publica o Mêlée, o que guarda sobre quem joga e durante quanto tempo, e como mudar isso.',
    measurement: {
      body: 'As visitas são contadas por uma ferramenta que eu próprio construí e mantenho a funcionar, em analytics.adrienlcp.com, sem cookies. Uma visualização de página regista o endereço da página sem nada depois dele, o nome do site de onde vens e se chegaste de fora, o idioma e o tema do teu navegador, se a sua janela é de um telemóvel, de um tablet ou de um computador, o país para onde aponta o teu endereço IP, se tocaste, deslizaste ou escreveste na página, se um programa conduzia o navegador, e a rapidez com que a página se desenhou. O endereço IP em si nunca é guardado. Uma chave tirada de novo para cada visualização liga-lhe o teu primeiro gesto e depois é apagada: nada distingue um visitante de outro, nem sequer de uma página para a seguinte.',
      counted: 'As tuas visitas são contadas, de forma anónima.',
      exemption:
        'Segundo as orientações da CNIL, esta medição não exige consentimento, e podes mesmo assim recusá-la neste navegador.',
      heading: 'Medição de audiência',
      refused: 'As tuas visitas não são contadas neste navegador.',
      refusedByBrowser:
        'O teu navegador envia Global Privacy Control, por isso as tuas visitas nunca são contadas.',
      retention: defineTranslation(
        'Cada registo é guardado {months:plural}, no máximo.',
        {
          plural: {
            months: { one: '{?} mês', other: '{?} meses', zero: '{?} meses' }
          }
        }
      ),
      saveFailed:
        'O teu navegador não guardou esta escolha. Tenta outra vez, ou ativa o Global Privacy Control.',
      storageBlocked:
        'Este navegador bloqueia o armazenamento dos sites, por isso não é possível guardar aqui uma recusa. Ativar o Global Privacy Control no teu navegador recusa a medição em todos os sites.',
      switch: 'Contar as minhas visitas'
    },
    publisher: {
      address:
        'Enquanto editor não profissional, indico a identidade do fornecedor de alojamento em vez de um endereço postal, como permite a lei francesa sobre a confiança na economia digital (LCEN).',
      body: 'O Mêlée é publicado por {name}, um particular, não uma empresa. Podes escrever-me nesta <contact>página de contacto</contact>.',
      heading: 'Editor'
    },
    rights: {
      bases:
        'Guardar a mesa a que te juntas e lembrar as tuas escolhas no teu navegador é o que pediste ao Mêlée (RGPD, artigo 6.º, n.º 1, alínea b)). Proteger o site de abusos, os relatórios de erro, os relatórios que envias e a medição de audiência assentam no seu interesse legítimo num site que funcione e não seja inundado (alínea f)), a que te podes opor.',
      body: 'Ao abrigo do RGPD, podes aceder ao que te diz respeito, corrigi-lo, apagá-lo, pedir que o seu uso seja limitado, recebê-lo num formato que possas usar noutro lado ou opor-te ao seu uso. Quase tudo vive no teu navegador, e apagar os dados deste site apaga-o. Para o resto, pede através da <contact>página de contacto</contact>; respondo no prazo de um mês.',
      complaint:
        'Se consideras que os teus direitos não são respeitados, podes apresentar uma reclamação à <authority>CNIL</authority>.',
      content:
        'Uma mesa é privada: só quem tem o seu código vê o que lá se escreve, e tudo desaparece quando a mesa acaba. O anfitrião pode retirar qualquer lugar, e qualquer conteúdo ilícito visto no Mêlée pode ser denunciado através da <contact>página de contacto</contact>, com o código da mesa.',
      heading: 'Os teus direitos'
    },
    storage: {
      adminKey:
        'A chave da página de administração do editor, no seu próprio aparelho depois de a escrever, esquecida assim que o servidor a recusa.',
      analyticsOptOut:
        'A tua recusa da medição de audiência, se a desligares mais abaixo.',
      bugReports:
        'Se carregares em «Comunicar um problema» no menu, esse ecrã envia ao Mêlée o que lá escreveste, se escreveste alguma coisa, com o que sabe nesse momento: a cadeia de identificação completa do navegador, a aplicação em que foi aberto, o tamanho do ecrã, o seu zoom e as suas margens de segurança, o teu tema e o teu idioma, o endereço da página, o código da mesa, o seu jogo, a sua fase e a sua ronda, a mesa tal como esse ecrã a mostra — incluindo os nomes de quem lá está —, o estado da sua ligação e o que o ecrã passou nos últimos dois minutos: redimensionamentos, rotações, a abertura do teclado, que tipo de campo tinha o foco — nunca o que lá foi escrito — e os seus erros. O editor é avisado por um e-mail, recebido na sua caixa do Gmail (Google), que contém apenas o número do relatório e uma ligação para ele: nem a tua nota, nem nada do que o ecrã enviou. Nada sai antes de carregares em Enviar, nenhum endereço IP é guardado com ele, e o relatório é apagado ao fim de 30 dias.',
      challengeLines:
        'As frases de desafio que o anfitrião escreveu antecipadamente, e quais delas já foram jogadas.',
      chat: 'Uma mensagem do chat passa pelo servidor para aparecer nos ecrãs da mesa. Não é guardada.',
      consoleId:
        'Um identificador que este aparelho sorteia da primeira vez que abre uma mesa e envia com cada mesa que abre, salvo se recusaste a medição de audiência: o editor lê as mesas de um mesmo aparelho como uma só sessão. Nunca enviado para outro lado, e sorteado de novo ao fim de 13 meses.',
      device:
        'O Mêlée não usa cookies. O que memoriza fica no teu navegador, só para este site, até o apagares:',
      errorReports:
        'Quando algo avaria num ecrã — uma página que não se desenha, um excerto que fica em silêncio —, esse ecrã envia um relatório ao Mêlée: o erro e o sítio do código onde aconteceu, o endereço da página, o nome e a versão do navegador, o tamanho do ecrã, o código da mesa, o seu jogo, a sua fase e a sua ronda, se o ecrã toca o som, a que volume e o que o navegador respondeu quando foi ativado, e os tipos das últimas mensagens que trocou, nunca o que diziam. Não contém nenhum nome, nenhuma resposta, nada do que escreveste nem nenhum endereço IP, e é apagado ao fim de 30 dias. Serve para corrigir uma falha vista uma única vez numa televisão, não para medir a audiência, por isso o interruptor de audiência mais abaixo não o desliga.',
      heading: 'O que o Mêlée guarda',
      history:
        'A Cloudflare guarda o seu próprio histórico de recuperação depois de um apagamento: até 30 dias para uma mesa, 7 dias para um relatório. O Mêlée nunca restaura nada a partir dele.',
      hostSetup:
        'Como configuraste a última mesa que conduziste, jogo a jogo, para que a próxima abra da mesma maneira.',
      hostTokens:
        'A chave de cada mesa que abriste, que te deixa retomá-la a partir de outro ecrã. Esquecida ao fim de um dia.',
      locale: 'O idioma que escolheste.',
      logs: 'A Cloudflare guarda um registo de cada pedido durante sete dias, para descobrir o que avariou: contém o teu endereço IP, mais ou menos para onde aponta, o nome do teu navegador e o endereço pedido — com o código da mesa —, e nunca um nome nem o que respondeste.',
      mostlikelyLines:
        'As frases de «Quem de nós?» que o anfitrião escreveu antecipadamente, e quais delas já foram jogadas.',
      nickname:
        'O nome com que jogaste da última vez, para que a próxima mesa o preencha por ti.',
      ownDevice:
        'Que este aparelho é o do editor, se ele o indicou na sua página de administração: as mesas que abre ficam fora das estatísticas.',
      ownLineUpsHeight:
        'A altura com que as tuas partidas foram desenhadas na página inicial, e a que largura de janela, para que a próxima visita lhes guarde o espaço antes de carregarem.',
      ownSound:
        'A mesa em que ligaste ou desligaste o som neste ecrã, para manter a tua escolha se a página recarregar.',
      panelFolded:
        'Se recolheste, da última vez, o painel ao lado da mesa que conduzes.',
      pawn: 'O peão que escolheste da última vez — a sua cor e a sua cabeça —, que a próxima mesa te dá se ainda ninguém lá o tiver.',
      recentContent:
        'Os identificadores das perguntas, temas e faixas sorteados nas tuas últimas mesas — os últimos mil —, enviados com a próxima mesa que abrires para que sorteie primeiro outra coisa.',
      recentTables:
        'As partidas das últimas mesas que conduziste, cada uma com o seu código, quando foi jogada e quantas rondas durou, para voltares a conduzir uma.',
      rounds:
        'Por cada ronda jogada, o Mêlée guarda uma linha de números: o jogo, a rubrica, o nível e a língua, o identificador do que foi tirado e o seu enunciado tal como o Mêlée o escreveu — um tema, uma pergunta, o título e o artista de uma música —, o modo de resposta, quantos jogaram, responderam e acertaram, o tempo de resposta mediano, quantos escolheram cada opção, quantos escolheram cada aposta, quantos ecrãs pediram para rever a pergunta e, para cada jogador reconhecido só pela cor e forma do seu peão, a aposta que escolheu, se a resposta estava certa ou a que distância ficou, quanto tempo levou, o que a ronda lhe pagou e quantas casas avançou. Por cada mesa, quando fecha: quanto durou, o maior número de jogadores, se um ecrã grande a mostrou, os seus jogos e número de rondas, como terminou, de onde foi aberta, as suas definições e as da partida já pronta que carregou — nunca uma palavra escrita pelo anfitrião, nem o nome de uma partida, nem uma playlist, nem uma pesquisa, nem uma categoria sua —, se um programa controlava o navegador que a abriu e, salvo se esse aparelho recusar a medição de audiência, o identificador que ele sorteou para si com o seu navegador e sistema, para que as mesas que um aparelho abre seguidas se leiam como uma só sessão, e a cidade onde a Cloudflare situa a sua ligação, para saber onde se joga Mêlée — essa cidade é apagada ao fim de 30 dias. As duas estão ligadas por um identificador tirado ao acaso, nunca o código da mesa, e não contêm alcunha, nem a tua resposta em si, nem nada do que escreveste, nem endereço IP. Servem para corrigir as perguntas e equilibrar os jogos, e são apagadas ao fim de 13 meses.',
      savedEvenings:
        'As partidas que guardaste com um nome, cada jogo com as suas definições, e o seu ritmo, para as voltares a conduzir.',
      seats:
        'O lugar que ocupas em cada mesa onde entraste, para que um recarregamento ou um ecrã bloqueado te traga de volta a ele com a tua pontuação. Esquecido ao fim de um dia.',
      server:
        'Enquanto uma mesa está a ser jogada, os servidores da Cloudflare guardam-na: os nomes de quem lá está, as respostas dadas, as pontuações, as definições, as perguntas ou frases que a partida e o anfitrião trouxeram, e a chave de cada ecrã e do anfitrião, guardada apenas como uma impressão digital da qual a chave não pode ser recuperada. Tudo é apagado quando o anfitrião fecha a mesa, uma hora depois de o último ecrã a deixar, ou um dia depois de alguém lá ter jogado pela última vez, mesmo com um ecrã ainda aberto. Não há contas, e nada sobre ti sobrevive à mesa, exceto um relatório que alguém lá envie (abaixo).',
      session:
        'Estes são guardados apenas para o separador aberto, e desaparecem quando ele fecha:',
      shelfChanges:
        'Os jogos que assinalaste ou desmarcaste na prateleira da página inicial; todos os outros ficam assinalados.',
      slateKeys:
        'As respostas de uma ardósia que o anfitrião escreveu antecipadamente, antes de a mesa abrir.',
      staleBuild:
        'Quando este separador se recarregou sozinho numa versão mais recente do site, para que não se recarregue sem parar.',
      theme: 'O tema que escolheste: claro, escuro ou o do teu sistema.',
      thinkalikeLines:
        'As propostas de «Pensa como a mesa» que o anfitrião escreveu antecipadamente, e quais delas já foram jogadas.',
      volume:
        'O último volume definido a partir deste ecrã: o do som que ele toca para ti, e o volume com que começa a próxima mesa que ele abrir.',
      wallKeys:
        'A chave com que cada ecrã grande foi emparelhado a uma mesa, que o deixa voltar depois de reiniciar e não abre mais nada. Esquecida ao fim de um dia.',
      wallSessions:
        'Que ecrã grande é este separador, para que um recarregamento o mantenha e um segundo separador seja outro ecrã.'
    },
    thirdParties: {
      assistant:
        'Se preparares a partida com um assistente, o seu fornecedor envia ao Mêlée o que ele compôs — a partida e as perguntas que tenha escrito para ti, como um quiz sobre a tua família — e recebe uma ligação de volta. O Mêlée não guarda nada disso pelo caminho: as perguntas viajam apenas na ligação e, numa mesa aberta a partir dela, duram tanto como essa mesa. O que dizes ao assistente rege-se pelos termos do próprio fornecedor.',
      cloudflare:
        'A Cloudflare, o fornecedor de alojamento, recebe o teu endereço IP em cada pedido, para entregar a página e proteger o site de abusos. A maioria dos pedidos — abrir ou entrar numa mesa, emparelhar um ecrã grande, uma pesquisa, uma capa, um excerto, um teste de som, um relatório — fica contada no teu endereço IP durante um minuto, para que ninguém possa inundar o site; o endereço em si nunca é guardado.',
      deezer:
        'O jogo Adivinha a música vai buscar as músicas ao Deezer. O que o anfitrião procura, ou a playlist que indica, é enviado ao Deezer pelo servidor do Mêlée, sem nada sobre ti. As capas dos álbuns também passam pelo servidor do Mêlée, tal como os excertos de 30 segundos quando ligas o som no teu ecrã de jogador: o Deezer não recebe nada sobre ti. Já o ecrã que dá o som à mesa carrega-os diretamente dos servidores do Deezer, tal como o ecrã do anfitrião ou um ecrã grande em que também se ligue o som, e o Deezer recebe por isso o endereço IP e o nome do navegador desses ecrãs. A <policy>política de privacidade do Deezer</policy> aplica-se a eles.',
      google:
        'Quando alguém envia um relatório a partir do menu, um e-mail avisa-me no Gmail. A Google só vê nele o número do relatório e uma ligação que só eu posso abrir.',
      heading: 'Quem mais recebe os teus dados',
      nobodyElse:
        'Nenhum outro serviço é chamado. Os tipos de letra são servidos pelo próprio Mêlée, e o código QR é desenhado no teu navegador.'
    },
    title: 'Aviso legal e privacidade'
  },
  lights: {
    board: 'A grelha',
    cell: {
      dark: 'Vazia',
      lit: 'Quadrado',
      trap: 'Cruz'
    },
    hasTraps: 'Armadilhas',
    home: {
      description:
        'Uma grelha de nove casas no ecrã de cada um, um só quadrado de cada vez: apanha-o e o seguinte aparece noutro sítio. Vinte segundos para apanhar o máximo possível, e de vez em quando aparece uma cruz ao mesmo tempo: carrega nela e a tua grelha bloqueia por um segundo. O ecrã grande mostra a corrida, uma barra por jogador, a subir a cada acerto.'
    },
    howTo: 'Apanha o quadrado aceso, depois o seguinte.',
    instruction: {
      plain: 'Apanha o quadrado.',
      trapped: 'Apanha o quadrado, evita a cruz.'
    },
    name: 'Luzes',
    play: 'Jogar Luzes',
    race: 'A corrida',
    scoring:
      'Cada quadrado acertado conta: quem acertar mais na ronda marca 100 pontos, metade disso marca 50.',
    tagline: 'Apanha o quadrado. Depois o seguinte.',
    trapped: 'Armadilha · 1 s',
    traps: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} armadilha',
          other: '{?} armadilhas',
          zero: '{?} armadilhas'
        }
      }
    }),
    window: 'Duração'
  },
  lineUpColours: {
    label: 'Cor',
    labelOf: 'Cor de «{name}»',
    names: {
      apricot: 'Damasco',
      blue: 'Azul',
      coral: 'Coral',
      lilac: 'Lilás',
      lime: 'Lima',
      mint: 'Menta',
      rose: 'Rosa',
      sky: 'Céu',
      sun: 'Sol'
    },
    none: 'Sem cor'
  },
  loading: 'A carregar…',
  longestword: {
    bestSaid: defineTranslation('O sorteio tinha {word}, {count:plural}', {
      plural: {
        count: { one: '{?} letra', other: '{?} letras', zero: '{?} letras' }
      }
    }),
    draw: 'O sorteio',
    drawSaid: 'O sorteio: {letters}',
    emptyWord: 'A tua palavra, vazia',
    erase: 'Apagar',
    home: {
      description:
        'Nove letras aparecem em todos os ecrãs. Cada um escreve a palavra mais longa que consegue formar com elas, cada letra usada uma vez, quantas palavras quiser: só vale a mais longa. A mesa vê o comprimento da palavra de cada um, nunca a palavra, até a revelação mostrar a mais longa que o sorteio escondia.',
      rules: {
        first: 'Aparecem nove letras em cada ecrã.',
        points:
          'Uma palavra tão longa como a mais longa possível leva os 100 pontos. Uma mais curta é paga pelo tamanho face a esse recorde, por isso um sorteio difícil não é uma ronda perdida.',
        second:
          'Cada um escreve a palavra mais longa que consegue formar com elas, cada letra uma só vez. Tenta quantas palavras quiseres: só a mais longa conta.',
        third:
          'O ecrã grande mostra o tamanho da palavra de cada um, nunca a palavra, até a resposta revelar a mais longa que o sorteio permitia.'
      }
    },
    howTo: 'Escreve a palavra mais longa com nove letras.',
    kept: ', a palavra guardada',
    language: 'Palavras em',
    name: 'Palavra mais longa',
    noWord: 'Nenhuma palavra',
    play: 'Jogar Palavra mais longa',
    ranking: 'A palavra mais longa de cada um',
    refusal: {
      already_buzzed:
        'A tua palavra já é tão longa como a mais longa do sorteio.',
      letter_not_in_draw:
        'Uma letra não está no sorteio, ou foi usada duas vezes.',
      not_in_dictionary: 'Não está no dicionário.',
      not_one_word: 'Uma só palavra, só letras.'
    },
    reveal: {
      alsoLong: defineTranslation('{length:plural}: {words}', {
        plural: {
          length: {
            one: 'Também com {?} letra',
            other: 'Também com {?} letras',
            zero: 'Também com {?} letras'
          }
        }
      }),
      title: 'O sorteio tinha'
    },
    roundDuration: 'Tempo para procurar',
    scoring:
      'A tua palavra mais longa vale pelo comprimento face à mais longa do sorteio: do mesmo tamanho vale 100 pontos, mais curta vale menos, e com três letras ou menos não vale nada.',
    seat: 'A tua palavra mais longa',
    send: 'Enviar',
    shuffle: 'Baralhar',
    tagline: 'Nove letras, uma palavra, o mais longa possível.',
    tower: {
      best: defineTranslation('{name}: uma palavra de {count:plural}', {
        plural: {
          count: { one: '{?} letra', other: '{?} letras', zero: '{?} letras' }
        }
      }),
      none: '{name}: ainda sem palavra'
    },
    typing: 'A tua palavra: {word}',
    words: 'As tuas palavras aceites'
  },
  makenumber: {
    distance: 'a {distance:number}',
    exact: 'Conta certa!',
    hint: 'Escolhe uma peça, um sinal, depois outra peça.',
    home: {
      description:
        'Seis peças com números e um alvo aparecem em todos os ecrãs. Cada um junta as peças duas a duas — somar, subtrair, multiplicar, dividir — rumo ao alvo, quantas contas quiser: só vale a mais próxima. A mesa vê o número de cada um, nunca como lá chegou, até a revelação mostrar o caminho mais curto que as peças permitiam.',
      rules: {
        first: 'Aparecem seis placas numeradas e um alvo em cada ecrã.',
        points:
          'Acertar no alvo vale os 100 pontos. Cada unidade de diferença tira uma décima parte, e a dez de distância não se pontua. Só uma conta exata corre contra o relógio pela última décima parte.',
        second:
          'Cada um junta as placas duas a duas, a somar, subtrair, multiplicar ou dividir, para chegar o mais perto possível do alvo. Só o teu melhor resultado conta.',
        third:
          'O ecrã grande mostra o número de cada um, nunca a conta, até a resposta escrever o caminho mais curto que as placas permitiam.'
      }
    },
    howTo: 'Combina as peças para te aproximares do número.',
    kept: ', a conta guardada',
    made: ', uma peça calculada',
    name: 'Conta certa',
    nearest: {
      exact: 'certo',
      exactSeat: '{name}: conta certa',
      label: 'O número de cada um, do mais perto ao mais longe',
      seat: '{name}: {value:number}, a {distance:number}',
      waiting: 'ainda não',
      waitingSeat: '{name}: ainda sem número'
    },
    operator: {
      add: 'Mais',
      divide: 'Dividido por',
      multiply: 'Vezes',
      subtract: 'Menos'
    },
    operators: 'As operações',
    play: 'Jogar Conta certa',
    rack: 'As tuas peças',
    refusal: {
      already_buzzed: 'Já acertaste na conta: nada mais a enviar.',
      invalid_calculation: 'Essa conta não bate certo com estas peças.'
    },
    reveal: {
      none: 'Nenhuma conta',
      ranking: 'A conta de cada um, a mais próxima primeiro',
      shortest: 'A mais curta, para {target:number}',
      unsent: 'não enviada',
      yours: 'A tua conta'
    },
    roundDuration: 'Tempo para contar',
    scoring:
      'A tua conta mais próxima vale conforme a distância: o alvo exato vale 100 pontos, cada unidade de diferença tira dez, e a dez ou mais não vale nada.',
    seat: 'A tua conta',
    send: 'Enviar',
    sends: 'As tuas contas enviadas',
    startOver: 'Recomeçar',
    tagline: 'Seis peças, um alvo, todas as operações.',
    target: 'O número a atingir: ',
    tilesSaid: 'As peças: {tiles}. O número a atingir: {target:number}.',
    undo: 'Desfazer',
    work: 'A tua conta até agora'
  },
  matchsticks: {
    duration: 'Tempo por enigma',
    goal: {
      biggest: 'Move um fósforo para fazer o maior número',
      equation: 'Move um fósforo para a igualdade ficar certa',
      smallest: 'Move um fósforo para fazer o menor número'
    },
    goals: {
      biggest: 'Maior número',
      equation: 'Igualdades',
      label: 'Enigmas',
      smallest: 'Menor número'
    },
    home: {
      description:
        'Uma igualdade falsa desenhada com fósforos — ou um número a tornar o maior, ou o menor, possível. Cada um pega num fósforo no seu ecrã e pousa-o noutro sítio: a resposta certa vale mais, os números logo a seguir um pouco menos. Ou joga-se em voz alta: o primeiro a tocar a campainha diz que fósforo se move e para onde, e o anfitrião decide. Cada enigma é gerado na hora, por isso o jogo nunca se esgota, e todos têm resposta.',
      rules: {
        first:
          'Aparece uma igualdade falsa desenhada com fósforos, ou um número para tornar o maior, ou o menor, possível com um só movimento.',
        points:
          'A resposta certa vale os 100 pontos, e os dois melhores números seguintes ainda pontuam. Só um movimento perfeito corre contra o relógio pela última décima parte.',
        second:
          'Cada um pega num fósforo no seu ecrã e pousa-o noutro sítio, até a igualdade ficar certa ou encontrar o melhor número.',
        third:
          'Ou em voz alta: quem tocar primeiro diz que fósforo se mexe e para onde, e o anfitrião diz se está certo. Cada enigma é tirado de novo, e todos têm solução.'
      }
    },
    howTo: {
      buzzer: 'Carrega na campainha assim que souberes que fósforo mover.',
      move: 'Move um só fósforo para encontrar a solução.'
    },
    move: {
      groove: 'Espaço vazio {slot}, no {glyph} na posição {position:number}',
      label: 'Os fósforos',
      layDown: 'Agora pousa-o num espaço vazio.',
      pickUp: 'Pega num fósforo e pousa-o noutro sítio.',
      placed: 'Envia esta jogada, ou volta a mover um fósforo.',
      send: 'Enviar',
      sent: 'A tua jogada foi enviada. À espera dos outros.',
      slot: {
        a: 'em cima',
        b: 'em cima à direita',
        c: 'em baixo à direita',
        d: 'em baixo',
        e: 'em baixo à esquerda',
        f: 'em cima à esquerda',
        g: 'ao meio',
        h: 'deitado',
        v: 'de pé'
      },
      stick: 'Fósforo {slot}, no {glyph} na posição {position:number}',
      undo: 'Repor',
      unreadable: 'Fósforos que não formam algarismos nem sinais'
    },
    name: 'Fósforos',
    numberRule: {
      buzzer: 'Só conta o melhor número. Um número nunca começa por 0.',
      move: 'Um número nunca começa por 0.'
    },
    play: 'Jogar Fósforos',
    reveal: {
      right: 'certo',
      second: 'segundo melhor',
      short: 'melhor, mas não o suficiente',
      third: 'terceiro melhor',
      title: 'A jogada:',
      wrong: 'falhou',
      yours: 'A tua jogada:'
    },
    scoring:
      'Um fósforo a mover. O primeiro a tocar diz a jogada em voz alta, e o anfitrião decide — 100 pontos se acertar.',
    scoringMove:
      'Um fósforo a mover, toda a gente ao mesmo tempo. A resposta certa vale 100 pontos — num número, o segundo melhor 67 e o terceiro 33.',
    tagline: 'Um fósforo move-se. Descobre qual.'
  },
  menu: {
    build: 'Versão {build}',
    buildDated: 'Versão de {date} · {build}',
    fullscreen: {
      enter: 'Ecrã inteiro',
      exit: 'Sair do ecrã inteiro'
    },
    home: 'Início',
    install: {
      action: 'Instalar Mêlée',
      /** Safari's own words for the two steps, which is what the visitor will look for. */
      apple: 'Para instalar: Partilhar, depois «Adicionar ao ecrã principal».'
    },
    label: 'Menu',
    leaveRoom: 'Sair da mesa',
    /**
     * `label` names the row and its summary is the name itself, which is the
     * only place a screen that skipped the join form ever shows it. `field` is
     * what the empty box below asks for, and it says *new* because the row
     * above is already carrying the old one.
     */
    nickname: {
      action: 'Mudar',
      field: 'Novo nome',
      label: 'Nome'
    },
    reload: 'Recarregar',
    /**
     * `attached` sits under the field because what it lists leaves the device
     * whether or not anything is typed.
     */
    report: {
      attached:
        'Vai com o que este ecrã sabe: o navegador, o tamanho, a mesa e os últimos dois minutos.',
      failed: 'Não foi enviado. Tenta outra vez.',
      field: 'O que aconteceu (opcional)',
      label: 'Comunicar um problema',
      retry: 'Tentar outra vez',
      send: 'Enviar',
      sent: 'Obrigado, já vai a caminho.',
      tooSoon: 'Já foi um há instantes. Tenta outra vez daqui a um minuto.'
    },
    /** Said by the host, about the machine rather than the table: it outlives the room. */
    sound: {
      off: 'Desligar o som',
      on: 'Ligar o som',
      volume: 'Volume'
    },
    thisDevice: {
      qrCode: {
        action: 'Mostrar',
        description: 'Para um ecrã à entrada, sem entrar no jogo.',
        label: 'Mostrar o código QR de uma mesa'
      },
      wall: {
        label: 'Tornar-se o ecrã grande'
      }
    }
  },
  mostlikely: {
    ballot: {
      label: 'Quem é?',
      sent: 'O teu voto foi enviado. À espera dos outros.',
      you: 'Tu'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} frase da casa',
            other: '{?} frases da casa',
            zero: '{?} frases da casa'
          }
        }
      }),
      spent: 'Frases da casa esgotadas'
    },
    home: {
      description:
        'Aparece uma frase — quem de nós seria capaz de falar com as plantas? — e cada um vota numa das pessoas da mesa, incluindo em si. Ninguém vê os votos antes da revelação, que mostra quem votou em quem, e quem votou com a mesa ganha pontos.',
      rules: {
        first:
          'Aparece uma frase sobre as pessoas à mesa: quem tem mais probabilidade de falar com as plantas?',
        points:
          'Todos os que votaram com a mesa, na pessoa com mais votos, ganham 100 pontos. Se cada voto for para um lado diferente, a mesa não escolheu ninguém.',
        second:
          'Cada um vota numa pessoa da mesa, incluindo em si próprio. Ninguém vê os votos antes da resposta.',
        third: 'A resposta mostra quem votou em quem, e quem a mesa escolheu.'
      }
    },
    howTo: 'Lê a frase e vota em alguém da mesa.',
    name: 'Quem de nós?',
    own: {
      add: 'Adicionar',
      description:
        'Tiradas antes do banco, por esta ordem, mesmo numa ronda que arranca sozinha. Guardadas neste ecrã.',
      field: 'Frase {index:number}',
      new: 'Uma nova frase',
      newPlaceholder: 'Quem de nós seria capaz de…',
      played: 'Jogada',
      remove: 'Remover a frase {index:number}',
      summary: '{count:number} por vir',
      title: 'As tuas frases'
    },
    play: 'Jogar Quem de nós?',
    reveal: {
      chose: 'A mesa escolheu',
      nobody: 'Ninguém: os votos foram para todo o lado.',
      votedBy: 'Votaram aqui',
      votes: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} voto', other: '{?} votos', zero: '{?} votos' }
        }
      }),
      yourVote: 'O teu voto'
    },
    roundDuration: 'Tempo para votar',
    scoring:
      'Aparece uma frase sobre um de vocês e cada um vota num lugar, incluindo o seu. Vota com a mesa e ganhas 100 pontos. Sem bónus de rapidez.',
    tagline: 'Uma frase, um de vocês. Quem é?'
  },
  /**
   * The way back to the front door, from any page that is a dead end without
   * one. Three screens show it — nothing here, a refused socket, the credits —
   * and one destination is named one way or the product has three fronts.
   */
  mysteryword: {
    found: {
      stillLooking: 'Ainda à procura',
      title: defineTranslation('Encontrada em {count:plural}', {
        plural: {
          count: {
            one: '{?} tentativa',
            other: '{?} tentativas',
            zero: '{?} tentativas'
          }
        }
      })
    },
    grid: 'As tuas tentativas',
    home: {
      description:
        'Uma palavra está escondida, com a primeira letra e o comprimento em todos os ecrãs. Seis tentativas cada um para a encontrar, cada letra colorida: no sítio, noutro sítio da palavra, ou ausente. A mesa vê todas as grelhas a cores, nunca as letras.',
      rules: {
        first:
          'Há uma palavra escondida. Cada ecrã mostra a primeira letra e o tamanho.',
        points:
          'Encontrar a palavra à primeira ou à segunda tentativa vale os 100 pontos. Cada tentativa a seguir vale menos, e uma palavra nunca encontrada não vale nada. A mesa joga numa só língua de cada vez.',
        second:
          'Cada um tem seis tentativas. Depois de cada uma, cada letra ganha uma cor: no sítio certo, noutro sítio da palavra, ou fora dela.',
        third:
          'O ecrã grande mostra a grelha de cada um em cores, nunca as letras, e a mesa segue a corrida sem estragar nada.'
      }
    },
    howTo: 'Descobre a palavra escondida em seis tentativas.',
    keyboard: {
      erase: 'Apagar',
      label: 'Letras',
      send: 'Tentar'
    },
    language: 'Palavras em',
    legend: {
      absent: 'não está',
      placed: 'no sítio',
      present: 'noutro sítio'
    },
    length: '{count:number} letras',
    lengths: '{lengths} letras',
    mark: {
      absent: 'não está na palavra',
      placed: 'no sítio',
      present: 'noutro sítio da palavra'
    },
    name: 'Palavra mistério',
    notFound: 'Não encontrada',
    play: 'Jogar Palavra mistério',
    refusal: {
      not_in_dictionary: 'Não está no dicionário.',
      not_one_word: 'Uma só palavra, só letras.',
      wrong_first_letter: 'A palavra começa pela letra dada.',
      wrong_length: 'Preenche todas as letras primeiro.'
    },
    reveal: {
      title: 'A palavra era'
    },
    roundDuration: 'Tempo para a encontrar',
    scoring:
      'Uma palavra encontrada à primeira ou à segunda tentativa vale 100 pontos, depois 85, 70, 55 e 40 nas seguintes; uma palavra não encontrada não vale nada.',
    skeleton: '{length:number} letras, começa por {letter}',
    spent: {
      detail: 'A palavra fica escondida até ao fim da ronda.',
      title: 'Sem tentativas'
    },
    tagline: 'Seis tentativas para encontrar a palavra escondida.',
    tower: {
      found: defineTranslation('{name}: encontrada em {count:plural}', {
        plural: {
          count: {
            one: '{?} tentativa',
            other: '{?} tentativas',
            zero: '{?} tentativas'
          }
        }
      }),
      searching: defineTranslation('{name}: {placed:plural}, {count:plural}', {
        plural: {
          count: {
            one: '{?} tentativa',
            other: '{?} tentativas',
            zero: '{?} tentativas'
          },
          placed: { other: '{?} no sítio' }
        }
      }),
      tries: '{used:number}/{count:number}'
    },
    typing: 'A tua tentativa: {word}',
    wallLegend: 'Um degrau por letra no sítio, na melhor tentativa de cada um',
    wordLength: 'Letras'
  },
  navigation: {
    back: 'Voltar aos jogos',
    skipToContent: 'Saltar para o conteúdo'
  },
  notFound: {
    description: 'Esse jogo acabou, ou o código foi mal escrito.',
    documentTitle: 'Ninguém aqui — Mêlée',
    title: 'Ninguém aqui'
  },
  notice: {
    dismiss: 'Fechar',
    /** What a sound check found, on the screen that played it or, `onWall`, on the console. */
    soundCheck: {
      blocked: 'O navegador recusou o som aqui.',
      catalogue:
        'O catálogo de música não responde. Tenta outra vez daqui a pouco.',
      heard: 'Aqui ouve-se o som.',
      onWall: {
        blocked:
          'O ecrã grande fica em silêncio até alguém lá carregar em Ligar o som.',
        heard: 'Ouve-se o som no ecrã grande.',
        stalled:
          'A música fica presa a carregar no ecrã grande. Verifica a ligação desse ecrã.',
        unreachable:
          'O ecrã grande não consegue carregar a música. Um bloqueador de anúncios, a proteção contra rastreio do navegador ou um filtro de rede costuma bloqueá-la: autoriza este site nesse ecrã.'
      },
      stalled:
        'A música fica presa a carregar aqui. Verifica a ligação deste ecrã.',
      start: 'Ligar o som',
      tooMany: 'São muitos testes. Espera um minuto e tenta outra vez.',
      unreachable:
        'A música não carrega aqui. Um bloqueador de anúncios, a proteção contra rastreio do navegador ou um filtro de rede costuma bloqueá-la: autoriza este site.'
    }
  },
  pairsbrawl: {
    board: 'O tabuleiro',
    card: {
      down: 'Carta {index:number}, virada para baixo',
      shown: 'Carta {index:number}, {picture}, mostrada por {name}',
      won: 'Carta {index:number}, {picture}, encontrada por {name}'
    },
    cleared: 'Todas encontradas',
    home: {
      description:
        'Um só tabuleiro de cartas viradas para baixo, o mesmo em todos os ecrãs, e todos viram cartas ao mesmo tempo. Duas cartas iguais, e o par é teu. Uma carta virada mostra-se a toda a mesa durante uns instantes: fica de olho no que os outros descobrem. Acima de oito jogadores, a mesa joga por vagas, uma ronda cada.',
      rules: {
        first:
          'O mesmo tabuleiro de cartas viradas para baixo aparece em cada ecrã.',
        points:
          'Cada um ganha pelos seus pares: 100 pontos para quem encontrou mais, metade para quem encontrou metade.',
        second:
          'Todos viram cartas ao mesmo tempo, e cada carta virada mostra-se a toda a mesa durante uns instantes.',
        third:
          'Duas cartas iguais viradas pelo mesmo jogador dão-lhe o par. A ronda acaba quando todos os pares forem levados.'
      }
    },
    howTo: 'Vira as cartas e encontra os pares antes dos outros.',
    left: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} par por encontrar',
          other: '{?} pares por encontrar',
          zero: '{?} pares por encontrar'
        }
      }
    }),
    mine: 'Os teus pares',
    name: 'Pares',
    noPair: 'Nenhum par',
    pairs: defineTranslation('{count:plural}', {
      plural: {
        count: { one: '{?} par', other: '{?} pares', zero: '{?} pares' }
      }
    }),
    picture: {
      anchor: 'âncora',
      apple: 'maçã',
      bell: 'sino',
      boat: 'barco',
      cloud: 'nuvem',
      cup: 'chávena',
      fish: 'peixe',
      heart: 'coração',
      house: 'casa',
      key: 'chave',
      leaf: 'folha',
      moon: 'lua',
      star: 'estrela',
      sun: 'sol',
      tree: 'pinheiro',
      umbrella: 'guarda-chuva'
    },
    play: 'Jogar aos Pares',
    rule: 'Vira duas cartas: se forem iguais, o par é teu. Todos jogam ao mesmo tempo.',
    scoring:
      'Cada um ganha pelos seus pares: 100 pontos para quem encontrou mais, metade para quem encontrou metade.',
    standings: 'Os pares de cada um',
    status: {
      done: 'Todos os pares foram encontrados',
      find: 'Encontra o par: {picture}',
      held: 'Mostrada por {name}: espera que se vire',
      idle: 'Vira uma carta',
      late: 'Tarde demais: {name} apanhou-a primeiro',
      miss: 'Não são iguais: vão virar-se',
      pair: 'Mais um par: é teu!',
      won: 'Já encontrada por {name}'
    },
    tagline: 'Um só baralho, todos ao mesmo tempo.',
    watching: 'A tua mesa joga outra ronda: vê o tabuleiro.',
    wave: 'Mesa {index:number} de {count:number}'
  },
  pawn: {
    /** Under the pieces while a round plays, which is when the server refuses a change. */
    betweenRounds: 'Muda-se entre duas rondas, não durante uma.',
    /** One pawn's colour, where `team.colour` is what a team of them is called. */
    colour: {
      pawn1: 'Vermelho',
      pawn2: 'Azul',
      pawn3: 'Amarelo',
      pawn4: 'Verde',
      pawn5: 'Roxo',
      pawn6: 'Laranja',
      pawn7: 'Rosa',
      pawn8: 'Turquesa',
      pawn9: 'Verde-lima',
      pawn10: 'Castanho',
      pawn11: 'Magenta',
      pawn12: 'Celeste'
    },
    /** The head a seat's piece wears beside its colour, as `piece` names it. */
    head: {
      point: 'cabeça pontiaguda',
      round: 'cabeça redonda',
      square: 'cabeça quadrada'
    },
    /** Names the pieces: a seat's own pawn, or its team's when it sits in one. */
    label: {
      seat: 'O meu peão',
      team: 'O peão da minha equipa'
    },
    /** A seat's piece, named whole: its colour's word, then its head. */
    piece: '{colour}, {head}',
    /**
     * `label` is all the host's team recolour press prints; `sheet` names the
     * sheet a seat's own row opens, its name above its pawn.
     */
    press: {
      label: 'Cor',
      sheet: 'O teu nome e o teu peão'
    },
    taken: '{pawn}, já escolhido',
    takenBy: '{pawn}, escolhido por {holder}',
    /** Under a team's twelve: the seat is not the only one it repaints. */
    teamHint: 'Toda a tua equipa muda de cor com ele.'
  },
  petitbac: {
    category: {
      animal: 'Animal',
      bodyPart: 'Parte do corpo',
      brand: 'Marca',
      cartoonCharacter: 'Personagem de desenhos animados',
      cheese: 'Queijo',
      city: 'Cidade',
      clothing: 'Roupa',
      colour: 'Cor',
      country: 'País',
      dish: 'Prato',
      drink: 'Bebida',
      famousPerson: 'Pessoa famosa',
      fictionalCharacter: 'Personagem de ficção',
      film: 'Filme',
      firstName: 'Nome próprio',
      fruitOrVegetable: 'Fruta ou legume',
      gift: 'Presente',
      hobby: 'Passatempo',
      instrument: 'Instrumento musical',
      job: 'Profissão',
      kitchenThing: 'Algo numa cozinha',
      lateExcuse: 'Desculpa para um atraso',
      personalityTrait: 'Traço de personalidade',
      plant: 'Planta',
      series: 'Série de TV',
      singer: 'Cantor ou cantora',
      sport: 'Desporto',
      thingInABag: 'Algo numa mala',
      tool: 'Ferramenta',
      toy: 'Brinquedo',
      vehicle: 'Veículo'
    },
    home: {
      description:
        'Sai uma letra e cada ecrã recebe a mesma folha — um país, um animal, um nome próprio — para preencher com palavras começadas por ela. Quem acabar a sua primeiro pode dizer stop. Depois a mesa vota categoria a categoria, e uma palavra que mais ninguém escreveu vale o dobro.',
      rules: {
        first:
          'Aparece uma letra, e cada ecrã recebe a mesma folha de categorias: um país, um animal, um nome próprio, e outras.',
        points:
          'A folha vale 100 pontos, repartidos pelas categorias. Uma palavra que mais ninguém escreveu leva a parte toda, uma que outro também escreveu leva metade. O Stop de sempre, sem papel nem lápis.',
        second:
          'Cada um preenche a sua folha com palavras começadas por essa letra. Quem acabar primeiro pode dizer stop.',
        third:
          'Depois a mesa vota, categoria a categoria, nas palavras que contam.'
      }
    },
    host: {
      callStop: 'Dizer stop',
      cancelStop: 'Anular o stop',
      nextCategory: 'Categoria seguinte',
      toScores: 'Ver as pontuações'
    },
    howTo: 'Em cada linha, escreve uma palavra que comece pela letra.',
    letter: 'Letra {letter}',
    name: 'Stop',
    play: 'Jogar Stop',
    reveal: {
      outcome: {
        empty: 'Em branco',
        offLetter: 'Não é um {letter}',
        refused: 'Não conta',
        shared: 'Repetida',
        unique: 'Mais ninguém'
      },
      strike: 'Riscar: {answer}',
      strikeHint: 'Escolhe uma palavra para a riscar ou repor',
      title: 'A tua folha'
    },
    scoring:
      'Uma letra, uma palavra por categoria. A folha vale 100 pontos, repartidos por igual entre as categorias, e a mesa vota cada resposta: a que mais ninguém escreveu ganha a parte inteira, uma repetida ganha metade.',
    setup: {
      add: 'Adicionar',
      bank: 'Já feitas',
      categories: 'Categorias',
      count: 'Categorias por ronda',
      drawn: 'Novas a cada ronda',
      duration: 'Tempo para escrever',
      fixed: 'As mesmas em cada ronda',
      letters: 'Letras que podem sair',
      new: 'Uma categoria tua',
      newPlaceholder: 'Algo verde',
      own: 'As tuas categorias',
      remove: 'Remover {label}',
      stop: 'Uma folha cheia pode dizer stop',
      summary: defineTranslation(
        '{count:plural} · entre {min:number} e {max:number}',
        {
          plural: {
            count: {
              one: '{?} categoria',
              other: '{?} categorias',
              zero: '{?} categorias'
            }
          }
        }
      )
    },
    sheet: {
      field: '{category}, começa por {letter}',
      label: 'A tua folha'
    },
    stop: {
      barred: 'O teu stop foi anulado: os outros acabam a ronda.',
      called: '<name>{nickname}</name> disse stop',
      calledByHost: 'O anfitrião disse stop',
      calledByYou: 'Disseste stop',
      filling: 'Stop · {filled:number}/{count:number}',
      offLetter:
        'Para dizer stop, cada linha precisa de uma palavra começada por {letter}.',
      press: 'Stop!'
    },
    tagline: 'Uma letra. Preenche cada linha.',
    vote: {
      done: 'Acabei',
      doneCount: defineTranslation(
        '{done:plural} · a votação avança quando toda a gente acabar',
        {
          plural: {
            done: {
              one: '{?} acabou',
              other: '{?} acabaram',
              zero: '{?} acabaram'
            }
          }
        }
      ),
      moveOn: 'A votação avança quando toda a gente acabar.',
      of: '{index:number} de {count:number}',
      refuse: 'Não conta',
      refuseRow: 'Não conta: {answer}',
      yours: 'A tua'
    },
    wall: {
      against: '{refusals:number} contra',
      grid: 'Todas as folhas da ronda, letra {letter}',
      legendNothing: 'Não conta, não é um {letter} ou em branco · nada',
      lines: 'As categorias',
      progress: '{filled:number}/{count:number}',
      roundTotal: 'Ronda',
      sheets: 'Linhas preenchidas'
    }
  },
  player: {
    /** A seat whose screen has gone quiet — beside that name, on every board. */
    away: 'ausente',
    /** A seat that pressed *ready* between two rounds, said to a screen reader beside its name. */
    back: 'de volta à mesa',
    choosingGame: 'O anfitrião está a escolher um jogo',
    final: {
      placing: 'Ficaste em',
      rank: defineTranslation('{rank:plural}', {
        plural: {
          rank: {
            other: '{?}.º',
            type: 'ordinal'
          }
        }
      })
    },
    /** The game's last reveal, waiting on the final board. */
    gameOver: {
      detail: 'À espera dos resultados',
      title: 'Fim do jogo'
    },
    guest: {
      name: 'Convidado {number:number}',
      rename: 'OK'
    },
    lineUp: {
      ready: 'Cá estou',
      start: 'Começar'
    },
    midRound: 'Ronda\u00a0em\u00a0curso. Jogas\u00a0na\u00a0próxima.',
    nickname: {
      action: 'Entrar',
      label: 'Nome',
      takeBack: {
        action: 'Retomar o meu lugar',
        question: 'És tu? O teu lugar espera por ti, com os teus pontos.'
      },
      title: 'Como te chamamos?'
    },
    points: defineTranslation('{points:plural}', {
      plural: { points: { one: 'ponto', other: 'pontos', zero: 'pontos' } }
    }),
    room: 'Mesa {code}',
    roomSize: '{count:number} à mesa',
    rules: 'Regras',
    score: '{points:number}',
    seating: 'A arranjar-te um lugar…',
    standing: {
      /** Where this seat placed in the round just revealed, among the seats it paid. */
      ofRound: defineTranslation('{rank:plural} nesta ronda', {
        plural: {
          rank: {
            other: '{?}.º',
            type: 'ordinal'
          }
        }
      }),
      /**
       * This seat's place on the game's board, at the end of the overall
       * standings' heading — which is what says it is the game's.
       */
      overall: defineTranslation('{rank:plural} de {count:number}', {
        plural: {
          rank: {
            other: '{?}.º',
            type: 'ordinal'
          }
        }
      })
    },
    /** Names the lobby roster for a reader who cannot see whose names those are. */
    table: 'À mesa',
    upNext: 'Jogas a seguir',
    you: 'Tu'
  },
  preferences: {
    language: 'Idioma',
    music: {
      arcade: 'Arcade',
      drift: 'Deriva',
      label: 'Música',
      lofi: 'Lo-fi',
      lounge: 'Jazz de salão',
      marimba: 'Marimba na esplanada',
      mix: 'Aleatória',
      off: 'Nenhuma'
    },
    soundCheck: {
      press: 'Testar o som',
      stop: 'Parar o teste'
    },
    theme: {
      dark: 'Escuro',
      label: 'Tema',
      light: 'Claro',
      system: 'Sistema'
    },
    volume: 'Volume da mesa'
  },
  puzzles: {
    allCleared: 'Os três tabuleiros estão feitos',
    boardCleared: 'Feito',
    boardCovered: '{percent:number} % do caminho feito no fim',
    boardOf: 'Tabuleiro {number:number} de {total:number}',
    boardUnopened: 'Não aberto',
    cleared: 'Tabuleiro {number:number} feito',
    clearedLast: defineTranslation('Em {moves:plural}.', {
      plural: {
        moves: { one: '{?} jogada', other: '{?} jogadas', zero: '{?} jogadas' }
      }
    }),
    clearedNext: defineTranslation(
      'Em {moves:plural}. Aí vem o tabuleiro {next:number}.',
      {
        plural: {
          moves: {
            one: '{?} jogada',
            other: '{?} jogadas',
            zero: '{?} jogadas'
          }
        }
      }
    ),
    columnBrick: 'Peça de pé, linha {row:number}, coluna {column:number}',
    duelBoard: 'O tabuleiro de {name}',
    duration: 'Tempo dos três tabuleiros',
    finishedSeats: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} de {total:number} já acabou. O fim soa para os outros.',
          other: '{?} de {total:number} já acabaram. O fim soa para os outros.',
          zero: '{?} de {total:number} já acabaram. O fim soa para os outros.'
        }
      }
    }),
    home: {
      description:
        'Cada um recebe os mesmos três quebra-cabeças no seu ecrã, do mais fácil ao mais difícil: tijolos para deslizar, canos para rodar, peças para encaixar, uma bandeira para pôr em ordem. Um minuto para ir o mais longe possível. O ecrã grande mostra onde está cada um, e o fim repete a solução do tabuleiro onde a mesa encravou.',
      rules: {
        first:
          'Três tabuleiros do mesmo quebra-cabeças abrem-se um a seguir ao outro em cada ecrã, do mais fácil ao mais difícil.',
        points:
          'Os três tabuleiros valem 20, 30 e 50 pontos. O que está em curso no fim paga o caminho percorrido: não acabar não faz perder nada.',
        second:
          'Cada um resolve os seus, e passa ao seguinte assim que acaba um.',
        third:
          'No fim do tempo, a solução do tabuleiro onde a mesa encravou é repetida jogada a jogada.'
      }
    },
    howTo: 'Resolve três quebra-cabeças, do mais fácil ao mais difícil.',
    kinds: {
      label: 'Que quebra-cabeças',
      pipes: 'Canos',
      slidingBlocks: 'Tijolos',
      slidingTiles: 'Deslizar',
      tiling: 'Peças'
    },
    markedBrick: 'Peça vermelha, linha {row:number}, coluna {column:number}',
    moves: defineTranslation('{count:plural}', {
      plural: {
        count: { one: '{?} jogada', other: '{?} jogadas', zero: '{?} jogadas' }
      }
    }),
    name: 'Quebra-cabeças',
    payLegend:
      '20, 30 e 50 pontos no máximo. O tabuleiro em curso no fim conta pelo caminho feito.',
    pipeJoined: 'Cano cheio, linha {row:number}, coluna {column:number}',
    pipeLoose: 'Cano vazio, linha {row:number}, coluna {column:number}',
    play: 'Jogar aos Quebra-cabeças',
    replayCount: 'Jogada {step:number} de {total:number}',
    replayPieceCount: 'Peça {step:number} de {total:number}',
    replayTileCount: 'Cano {step:number} de {total:number}',
    replayTitle: 'O tabuleiro {number:number}, pelo caminho mais curto',
    restart: 'Recomeçar este tabuleiro',
    rowBrick: 'Peça deitada, linha {row:number}, coluna {column:number}',
    rules: {
      pipes:
        'Carrega num cano para o rodar, até a água do disco vermelho os encher a todos.',
      slidingBlocks:
        'Desliza as peças no sentido do comprimento para tirar a peça vermelha pela porta.',
      slidingTiles:
        'Desliza as peças para a casa vazia para refazer a bandeira.',
      tiling:
        'Arrasta as peças para dentro da forma até a encheres. Carrega numa peça da reserva para a rodar.'
    },
    scoring:
      'Três tabuleiros, do mais fácil ao mais difícil: 20, 30 e 50 pontos. No fim, o tabuleiro em curso paga o caminho percorrido.',
    seatCleared: defineTranslation('{count:plural}', {
      plural: { count: { other: '{?} de {total:number} tabuleiros feitos' } }
    }),
    step: {
      done: 'Tabuleiro {number:number} feito',
      later: 'Tabuleiro {number:number} por vir',
      now: 'Tabuleiro {number:number} em curso'
    },
    tableRules: {
      pipes:
        'Três tabuleiros, cada um no seu ecrã: rodar os canos até a água os encher a todos.',
      slidingBlocks:
        'Três tabuleiros, cada um no seu ecrã: tirar a peça vermelha pela porta.',
      slidingTiles:
        'Três tabuleiros, cada um no seu ecrã: refazer a bandeira deslizando as peças.',
      tiling:
        'Três tabuleiros, cada um no seu ecrã: encher a forma com todas as peças.'
    },
    tagline: 'Três quebra-cabeças, um minuto. Vai o mais longe possível.',
    tilesModel: 'O modelo',
    tilesModelAlt: 'A bandeira a refazer',
    tilesPiece:
      'Peça {number:number}, linha {row:number}, coluna {column:number}',
    tilesPieceMovable:
      'Peça {number:number}, ao lado da casa vazia, linha {row:number}, coluna {column:number}',
    tilingPiecePlaced: 'Peça {number:number}, na forma',
    tilingPieceTray: 'Peça {number:number}, na reserva',
    total: 'Total',
    yourRound: 'A tua ronda'
  },
  quiz: {
    category: {
      arts: 'Artes e cultura',
      capitals: 'Capitais',
      celebrities: 'Celebridades',
      cinema: 'Cinema e TV',
      everyday: 'Dia a dia',
      flags: 'Bandeiras',
      geography: 'Geografia',
      history: 'História',
      kids: 'Perguntas para miúdos',
      label: 'Que temas',
      logic: 'Lógica',
      quotes: 'Citações',
      rebus: 'Emojis',
      science: 'Ciências',
      silhouettes: 'Silhuetas',
      sport: 'Desporto',
      videogames: 'Videojogos'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} pergunta da casa',
            other: '{?} perguntas da casa',
            zero: '{?} perguntas da casa'
          }
        }
      }),
      spent: 'Perguntas da casa esgotadas'
    },
    duration: 'Tempo por pergunta',
    figure: {
      alt: 'A figura a ler'
    },
    flag: {
      alt: 'A bandeira a identificar'
    },
    home: {
      description:
        'História, ciência, desporto e perguntas que ninguém vê chegar. Toda a gente responde ao mesmo tempo, e a resposta certa mais rápida leva a ronda.',
      rules: {
        first:
          'Aparece uma pergunta em cada ecrã: história, geografia, ciência, artes, cinema e televisão, celebridades, desporto, videojogos, dia a dia. Algumas rubricas mostram uma bandeira, o contorno de um país, uma capital para descobrir ou um título escrito em emojis.',
        points:
          'Uma resposta certa vale até 100 pontos, escrita ou escolhida. Nove décimas partes pagam acertar e a última paga a rapidez, por isso a resposta certa mais rápida leva mais. Uma errada não vale nada. As perguntas existem em português, francês e inglês.',
        second:
          'Toda a gente responde ao mesmo tempo, escolhendo entre quatro respostas ou escrevendo a sua. No modo campainha, quem tocar primeiro responde em voz alta e o anfitrião diz se está certo.',
        third:
          'A resposta aparece para a mesa toda, e segue-se a pergunta seguinte. Uma rubrica para miúdos deixa uma criança de dez anos jogar ao lado dos adultos.'
      }
    },
    howTo: {
      buzzer: 'Carrega na campainha assim que souberes e responde em voz alta.',
      choice: 'Escolhe a resposta certa.',
      staked: 'Escolhe entre duas ou quatro respostas, ou escreve a tua.',
      typed: 'Escreve a resposta.'
    },
    language: 'Língua das perguntas',
    name: 'Quiz',
    play: 'Jogar Quiz',
    rebus: {
      alt: 'Os emojis a decifrar:'
    },
    reveal: {
      title: 'A resposta era'
    },
    scoring: {
      buzzer:
        'Quem tocar primeiro responde em voz alta, e o anfitrião decide se está certo. 100 pontos se acertar — e uma resposta errada deixa-te fora da ronda até ao fim.',
      choice:
        'Quatro opções, e toda a gente responde ao mesmo tempo. A certa vale 100 pontos, e cada um pode mudar até ao fim do tempo.',
      staked:
        'Cada um escolhe como responde: duas opções, quatro opções, ou escreve. A certa vale 40, 60 ou 100 pontos. Uma opção escolhida pode mudar até ao fim do tempo; o que se escreve só se envia uma vez.',
      typed:
        'Toda a gente escreve a resposta ao mesmo tempo. A certa vale 100 pontos.'
    },
    silhouette: {
      alt: 'A silhueta a identificar'
    },
    tagline: 'Uma pergunta, e quem a sabe primeiro.'
  },
  readyMade: {
    change: 'Mudar',
    custom: 'Partida à medida',
    heading: 'Partidas já prontas',
    lineUps: {
      bestOf: {
        caption: 'Quase todos os jogos: ganha quem chegar primeiro à casa 40.',
        name: 'Best-of'
      },
      calm: {
        caption: 'Jogos simples, com tempo para responder.',
        name: 'Com calma'
      },
      family: {
        caption: 'Miúdos e graúdos à mesma mesa, a rapidez não conta.',
        name: 'Em família'
      },
      firstGame: {
        caption: 'Nada para julgar nem explicar.',
        name: 'Primeira partida'
      },
      generalKnowledge: {
        caption: 'Para brilhar à mesa.',
        name: 'Cultura geral'
      },
      grandMix: {
        caption:
          'Um pouco de tudo, sem juiz: ganha quem chegar primeiro à casa 100.',
        name: 'Vale tudo'
      },
      international: {
        caption: 'Cada ecrã na sua língua, nada de um só país.',
        name: 'Sem fronteiras'
      },
      music: {
        caption:
          'Três versões de Adivinha a música: anos 80, anos 90 e bandas sonoras.',
        name: 'Especial música'
      },
      quick: {
        caption: 'A mais curta, quase nada para ler.',
        name: 'Partida rápida'
      },
      trial: {
        caption: 'Os jogos em teste, antes de chegarem de vez.',
        name: 'Banco de ensaio'
      }
    },
    loaded: '{name} está carregada.',
    oneAtATime: 'Ou um jogo de cada vez',
    open: 'Abrir',
    rounds: defineTranslation('{count:plural}', {
      plural: {
        count: { one: '{?} ronda', other: '{?} rondas', zero: '{?} rondas' }
      }
    })
  },
  reflex: {
    falseStart: {
      detail: 'Esta, vês do banco.',
      title: 'Partiste antes de o ecrã mudar.'
    },
    flip: 'JÁ',
    format: {
      label: 'Formato',
      lights: 'Luzes',
      reflex: 'Sinal'
    },
    home: {
      description:
        'Nada para saber, nada para dizer. O ecrã fica parado, depois muda — e os três mais rápidos pontuam, o primeiro mais do que todos. Carrega antes de mudar e essa vês do banco. Ou uma grelha de nove casas, um só quadrado de cada vez: vinte segundos para acertar em tantos quantos as tuas mãos conseguirem.',
      rules: {
        first:
          'Cada ecrã mostra uma cor e fica parado. Nada para saber, nada para responder: é só esperar.',
        points:
          'Os três mais rápidos pontuam: 100 pontos para o primeiro, depois 60 e 30. Luzes joga-se a partir da mesma caixa: uma grelha de nove casas, um só quadrado de cada vez, vinte segundos para acertar no maior número possível, e uma cruz que bloqueia a tua grelha durante um segundo. Quem acertar mais leva os 100 pontos.',
        second: 'Depois o ecrã muda de cor. Carrega o mais depressa possível.',
        third:
          'Carrega antes de mudar e é uma falsa partida: ficas a ver o resto da ronda do banco.'
      }
    },
    howTo: 'Espera que o ecrã mude de cor e carrega depressa.',
    landed: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} jogador carregou',
          other: '{?} jogadores carregaram',
          zero: '{?} jogadores carregaram'
        }
      }
    }),
    name: 'Reflexo',
    nobody: 'Ninguém se mexeu',
    notYet: 'Espera que o ecrã mude',
    play: 'Jogar Reflexo',
    pressed: 'Já está.',
    reaction: '{milliseconds:number} ms',
    scoring:
      'O ecrã muda: o mais rápido leva 100 pontos, o segundo 60, o terceiro 30. Carrega antes de mudar e ficas fora da ronda.',
    tagline: 'O ecrã muda. O mais rápido ganha.',
    tooEarly: 'cedo demais',
    waiting: 'Olho no ecrã.'
  },
  room: {
    documentTitle: '{game} — Mêlée',
    documentTitleLobby: 'Mêlée',
    openingRefused: {
      music_source_unavailable:
        'A música não responde. Voltamos a tentar daqui a uns segundos.',
      no_content_available:
        'Não resta nada de novo para jogar com estas definições: o anfitrião tem de as mudar.',
      spoken_needs_two_teams:
        'Em voz alta, são precisas duas equipas com pelo menos um jogador cada.',
      title: 'A ronda não pôde começar'
    },
    pause: {
      detail: 'A ronda continua onde parou.',
      press: 'Pausa',
      resume: 'Retomar o jogo',
      title: 'Em pausa'
    }
  },
  round: {
    answer: {
      correct: 'Acertaste. Agora descansa.',
      label: 'A tua resposta',
      /**
       * Read together with `retry` under the field: this half says what the
       * guess did, that half says the way out. It is proof of delivery as much
       * as a grade — without it a wrong guess and a dropped frame look alike.
       */
      missed: 'Não é essa.',
      precision: {
        magnitude: 'Indica se são milhares, milhões…',
        magnitudeShort: 'Milhares, milhões…?',
        unit: 'Indica a unidade.'
      },
      retry: 'Tenta as vezes que quiseres.',
      submit: 'Enviar',
      waiting: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} já respondeu',
            other: '{?} já responderam',
            zero: '{?} já responderam'
          }
        }
      })
    },
    /**
     * What the round paid, on the screen the whole room is watching. The clock's
     * share is split off rather than folded in, in the `+N` the product uses
     * everywhere else, because a lone `+4` beside a `+2` says only that two
     * players differ — the split is the rule saying itself, and it is how the
     * table learns that answering early pays without anybody explaining it.
     */
    awardWithSpeed: '{answer:number} +{speed:number}',
    /** The final board's strip of each game the evening played and who played it best. */
    bestPerGame: {
      more: '+{count:number}',
      played: 'Jogos jogados',
      title: 'Por jogo',
      topped: 'melhor em:'
    },
    /**
     * The figure beside a round clock. A clock of a minute or more reads
     * `minutes` from its first second to its last; one under a minute reads
     * `seconds`.
     */
    clock: {
      minutes: defineTranslation('{minutes:number}:{seconds:number}', {
        number: { seconds: { minimumIntegerDigits: 2 } }
      }),
      seconds: '{seconds:number}'
    },
    duration: {
      minutes: '{minutes:number} min',
      minutesSeconds: '{minutes:number} min {seconds:number} s',
      seconds: defineTranslation('{seconds:number} s', {
        number: { seconds: { maximumFractionDigits: 1 } }
      })
    },
    /** One entry of an evening's line-up nothing else tells from another of its game. */
    entryNumbered: '{name} {number:number}',
    /** The ruled heading over the board that ends the game. */
    finalStandings: 'Classificação final',
    /** The round's podium tally, under the three it paid the most: how many of those it was played on scored. */
    found: defineTranslation('{found:plural}', {
      plural: {
        found: {
          one: '{?} de {total:number} acertou',
          other: '{?} de {total:number} acertaram',
          zero: '{?} de {total:number} acertaram'
        }
      }
    }),
    index: 'Ronda {index:number} de {total:number}',
    indexOpen: 'Ronda {index:number}',
    /** The word printed before the round's figures, which alone read as a score. */
    label: 'Ronda',
    /**
     * The zero arm of `scored`, and the reason the reveal draws a block on
     * every player's screen rather than only on the ones that gained: a round
     * that paid you nothing is a result, and a screen that says nothing about
     * it leaves its owner to work out from an absence whether it was even
     * scored.
     */
    missed: 'Nada desta vez.',
    /** The round's podium cut to its first: how many more it paid. */
    named: 'Ronda {number:number}: {name}',
    nobody: 'Ninguém acertou',
    othersScored: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '+ {?} outro',
          other: '+ {?} outros',
          zero: '+ {?} outros'
        }
      }
    }),
    /**
     * The ruled heading over the game so far at a reveal, beside the round's
     * own block: no figure under it is the round's.
     */
    overallStandings: 'Classificação geral',
    reviewFlag: {
      label: 'Pergunta a rever'
    },
    scored: '+{points:number}',
    silent: 'Sem resposta',
    /**
     * Why two players who both got it right did not get the same. The clock
     * replaced a rank the room could count, so what it paid has to be said.
     */
    speedBonus: 'dos quais {points:number} pela rapidez',
    speedRule:
      'Contra o relógio, uma resposta perfeita vale 90 pontos, e dá-la cedo soma até mais 10.',
    stake: {
      cash: 'Escrever',
      duo: 'Duas opções',
      label: 'Quanta ajuda?',
      oneTry: 'Uma só tentativa: põe na linha tudo o que sabes.',
      othersAnswering: 'Os outros ainda estão a responder.',
      sent: 'Resposta enviada',
      square: 'Quatro opções',
      worth: '{points:number} pts'
    },
    /**
     * The ruled heading under the answer over every figure the round alone
     * paid — your own result, its podium, who found it.
     */
    thisRound: 'Esta ronda',
    /** A seat that never sent, paid on what its screen held as the round closed. */
    unsent: 'Não enviado: conta o que estava no teu ecrã.',
    unsentSeats: 'Não enviado, conta o que estava no ecrã: <name>{names}</name>'
  },
  rush: {
    burst: 'Rebentou!',
    burstAt: 'Rebentou aos {points:number}',
    burstNote:
      'Rebentou aos {points:number}. Cada um ganha o que levou; quem ficou dentro, nada.',
    burstWhy: 'Ainda estavas dentro: nada nesta ronda.',
    home: {
      description:
        'Um pote sobe em todos os ecrãs, e cada um carrega quando quiser para o levar: a jogada vale o que ele tinha nesse instante. Esperar rende mais, mas o pote acaba por rebentar, e quem ainda lá está sai sem nada. A partir de três jogadores, o último a ficar também não ganha nada. O ecrã grande mostra quem sai, e quando.',
      rules: {
        first: 'Um pote sobe em cada ecrã.',
        points:
          'A tua jogada vale o que o pote tinha quando carregaste, até 100 pontos. Ainda dentro quando rebenta: nada. A partir de três jogadores, o último a ficar: nada também.',
        second:
          'Cada um carrega quando quiser para o levar, e sai com o que ele vale nesse instante.',
        third:
          'Acaba por rebentar: quem ainda lá está não ganha nada. A partir de três jogadores, o último a ficar também não.'
      }
    },
    howTo: 'Fica com o prémio antes que rebente.',
    inAtBurst: 'ainda dentro quando rebentou',
    lastIn: 'Último dentro',
    lastInRow: 'último dentro',
    lastNote:
      'Todos os outros levaram: {name}, o último dentro, não ganha nada.',
    lastWhy: 'Todos os outros levaram antes de ti: nada nesta ronda.',
    name: 'A corrida',
    nobodyYet: 'Ainda ninguém levou.',
    notYet: 'Vai começar a subir…',
    play: 'Jogar à Corrida',
    pot: defineTranslation('Pote: {points:plural}', {
      plural: {
        points: { one: '{?} ponto', other: '{?} pontos', zero: '{?} pontos' }
      }
    }),
    potBurst: 'Pote rebentado aos {points:number} pontos',
    rule: 'O pote está a subir: carrega para o levar antes que rebente.',
    safe: 'pontos guardados · vê os outros a aguentar',
    scoring:
      'A tua jogada vale o que o pote tinha nesse instante, até 100 pontos. Ainda dentro quando rebenta: nada. A partir de três jogadores, o último a ficar: nada também.',
    seatsIn: '{count:number} dentro de {total:number}',
    stillIn: 'Ainda dentro',
    stillInCount: 'Ainda {count:number} dentro de {total:number}',
    tagline: 'O pote está a subir. Leva-o antes que rebente.',
    take: 'Levo',
    taken: 'Levaram',
    took: 'Levaste',
    tookAt: 'levou aos {points:number}',
    twoLeft: 'Só dois dentro: não sejas o último!',
    twoLeftRoom: 'Só dois dentro: o último não ganha nada.',
    unit: defineTranslation('{points:plural}', {
      plural: { points: { one: 'ponto', other: 'pontos', zero: 'pontos' } }
    }),
    worth: defineTranslation('{points:plural}', {
      plural: {
        points: { one: '{?} ponto', other: '{?} pontos', zero: '{?} pontos' }
      }
    }),
    wouldHaveBurst: 'Teria rebentado aos {points:number}'
  },
  scale: {
    adjusting: 'a ajustar',
    answered: 'validado',
    centimetres: '{size} cm',
    hint: 'Puxa a pega para cima ou para baixo, belisca o desenho, ou usa as setas para cima e para baixo do teclado.',
    home: {
      description:
        'Duas silhuetas lado a lado em todos os ecrãs, um animal, um monumento, um objeto, e uma delas não tem o tamanho certo. Cada um aumenta-a ou diminui-a até ao seu verdadeiro tamanho ao lado da outra. A revelação traça a altura verdadeira e põe cada tentativa ao lado dela: quanto mais perto, mais ganhas.',
      rules: {
        first:
          'Dois desenhos aparecem lado a lado em cada ecrã, um deles sem o tamanho certo.',
        points:
          'No tamanho certo, a 3 % de margem, vale 100 pontos, depois cada vez menos até nada no dobro ou na metade.',
        second: 'Cada um redimensiona-o até lhe parecer à escala do outro.',
        third:
          'A resposta traça o tamanho verdadeiro e põe cada tentativa ao lado.'
      }
    },
    howTo: 'Aumenta ou diminui o desenho até ao tamanho verdadeiro.',
    length: '{size} de comprimento',
    metres: '{size} m',
    millimetres: '{size} mm',
    name: 'À escala',
    noSize: 'Nenhum tamanho enviado',
    notToScale: 'Fora de escala',
    play: 'Jogar a À escala',
    prompt: 'no seu verdadeiro tamanho ao lado de: {reference}',
    reveal: {
      title: 'A resposta era'
    },
    roundDuration: 'Tempo para ajustar',
    rule: 'Devolve ao desenho o seu verdadeiro tamanho ao lado do outro: quanto mais perto, mais ganhas.',
    scoring:
      'Todos redimensionam ao mesmo tempo. No tamanho certo, a 3 % de margem, vale 100 pontos, depois cada vez menos até nada no dobro ou na metade.',
    send: 'É o tamanho certo',
    sent: 'Validado',
    sentCount: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} de {total:number} validou',
          other: '{?} de {total:number} validaram',
          zero: '{?} de {total:number} validaram'
        }
      }
    }),
    sentWait: 'O teu tamanho fica assim. À espera dos outros.',
    sizeLabel: 'Tamanho: {name}',
    spotOn: 'A {percent:number} % de margem',
    tableRule:
      'Cada um devolve ao desenho o seu verdadeiro tamanho no seu ecrã.',
    tagline: 'Dois desenhos, um só tamanho verdadeiro.',
    tooBig: '{percent:number} % grande demais',
    tooSmall: '{percent:number} % pequeno demais',
    yourSize: 'O teu: {yours}'
  },
  slate: {
    board: {
      close: 'Recolher',
      closeItem: 'Recolher {item} e corrigir já',
      markItem: 'Corrigir {item}',
      sheets: 'As folhas',
      show: 'Corrigir',
      state: {
        closed: 'Por corrigir',
        marked: 'Corrigido',
        open: defineTranslation('{filled:plural}', {
          plural: {
            filled: {
              one: '{?}/{count:number} escrita',
              other: '{?}/{count:number} escritas',
              zero: '{?}/{count:number} escritas'
            }
          }
        })
      }
    },
    correct: {
      blanks: 'Em branco: <name>{names}</name>',
      finish: 'Ver as pontuações',
      judge: 'Certo',
      key: {
        reveal: 'Revelar a resposta',
        title: 'A resposta'
      },
      next: 'Seguinte',
      nobody: 'Ninguém escreveu nada para este.',
      previous: 'Anterior'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} solução da casa',
            other: '{?} soluções da casa',
            zero: '{?} soluções da casa'
          }
        }
      }),
      spent: 'Soluções da casa esgotadas'
    },
    home: {
      description:
        'Coisas numeradas para adivinhar — copos para provar, fotos, preços — e cada um escreve numa folha que mais ninguém vê, pela ordem que quiser. Depois o anfitrião corrige as folhas número a número, e cada resposta que aceita vale a sua parte dos 100 pontos da folha.',
      rules: {
        first:
          'O anfitrião prepara coisas numeradas para adivinhar: copos para provar, fotografias, preços, perguntas lidas de uma folha. Cada um recebe uma ardósia no seu ecrã.',
        points:
          'Uma ardósia é uma ronda de 100 pontos, repartidos pelos seus números: cada resposta aceite vale a parte do seu número. Sem relógio nem corrida, por isso não há pressa.',
        second:
          'Cada um escreve na sua ardósia, pela ordem que quiser, e mais ninguém a vê. Quando a mesa acaba, o anfitrião recolhe as ardósias.',
        third:
          'No ecrã grande, o anfitrião corrige um número de cada vez, com as respostas de todos lado a lado, e aceita ou recusa cada uma.'
      }
    },
    howTo: 'Escreve as tuas respostas. Mais ninguém as vê.',
    item: 'N.º {index:number}',
    itemOf: 'N.º {index:number} de {count:number}',
    items: {
      add: 'Mais um',
      label: 'Coisas para adivinhar',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} coisa para adivinhar',
            other: '{?} coisas para adivinhar',
            zero: '{?} coisas para adivinhar'
          }
        }
      })
    },
    key: {
      field: 'Resposta para {item}',
      hint: 'Ficam neste ecrã e seguem quando as folhas abrem.',
      label: 'Soluções',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'Ocultas · {?} anotada',
            other: 'Ocultas · {?} anotadas',
            zero: 'Ocultas · {?} anotadas'
          }
        }
      })
    },
    labels: {
      duplicate: 'Outra coisa já tem este nome.',
      hint: 'Deixa um campo vazio para manter o número.',
      label: 'Nomes das coisas a adivinhar',
      none: 'Numeradas 1, 2, 3…',
      some: defineTranslation('{count:plural}', {
        plural: { count: { other: '{?} com nome' } }
      })
    },
    marking: {
      now: 'Em correção'
    },
    name: 'A Ardósia',
    play: 'Jogar à Ardósia',
    prepare: {
      keys: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} resposta anotada',
            other: '{?} respostas anotadas',
            zero: '{?} respostas anotadas'
          }
        }
      }),
      title: 'Preparar a folha'
    },
    progress: '{filled:number}/{count:number}',
    scoring:
      'Cada um preenche a sua folha em segredo, depois o anfitrião corrige cada resposta. A folha vale 100 pontos, repartidos por igual entre os seus números.',
    sheet: {
      blank: 'Em branco',
      closedBeforeYou: 'Recolhido antes de chegares',
      field: 'A tua resposta para {item}',
      grid: 'A tua folha',
      key: 'Resposta: {key}',
      next: 'Seguinte',
      previous: 'Anterior',
      saved: 'Podes mudar uma resposta até o anfitrião a recolher.',
      tile: {
        empty: '{item}, vazio',
        filled: '{item}: {answer}',
        locked: '{item}, recolhido'
      }
    },
    tagline: 'Cada um escreve. Ninguém espreita.',
    verdict: {
      pending: 'O anfitrião está a corrigir…',
      right: 'Aceite',
      wrong: 'Desta vez não'
    },
    wall: {
      allCollected: 'Todas as folhas recolhidas.',
      collect: 'Recolher as folhas',
      collectRest: 'Recolher o resto',
      filling:
        'As folhas estão abertas. Escrevam o que acham que é cada número.',
      toList: 'Voltar à lista',
      toSheets: 'Voltar às folhas',
      toWall: 'Voltar à correção'
    },
    yourAnswer: 'Escreveste',
    yourSheet: 'A tua folha toda'
  },
  swatch: {
    answer: {
      hue: 'Matiz',
      label: 'A tua cor',
      send: 'Enviar a minha cor',
      sent: 'A tua cor foi enviada. À espera dos outros.',
      tone: 'Tom e luminosidade'
    },
    hidden: 'Desapareceu. Refá-la de memória.',
    home: {
      description:
        'Uma cor aparece em todos os ecrãs — um azul-petróleo desbotado, um ocre quente — durante uns segundos, e depois esconde-se. Cada um refá-la no seu ecrã, e a revelação põe cada tentativa ao lado da verdadeira, a mais próxima primeiro. Em cheio vale mais, e perto ainda pontua.',
      rules: {
        first:
          'Aparece uma cor em cada ecrã, um verde-azulado desbotado ou um ocre quente, durante alguns segundos, e depois esconde-se.',
        points:
          'A cor exata vale 100 pontos, e cada vez menos à medida que te afastas, por isso chegar perto ainda pontua. Nada para saber, só olho e memória.',
        second: 'Cada um refá-la de memória no seu ecrã.',
        third:
          'A resposta põe cada tentativa ao lado da cor verdadeira, da mais próxima para a mais afastada.'
      }
    },
    howTo: 'Olha bem para a cor e refá-la de memória.',
    name: 'Tons',
    play: 'Jogar aos Tons',
    rebuildDuration: 'Tempo para a refazer',
    remember: 'Memoriza esta cor',
    reveal: {
      table: 'As cores da mesa',
      title: 'A cor',
      yours: 'A tua',
      yoursUnsent: 'A tua, tirada de onde estava o cursor'
    },
    scoring:
      'Uma cor aparece, esconde-se, e tens de a refazer. Em cheio são 100 pontos, descendo até nada quanto mais longe ficares. Sem envio a tempo, conta onde estiver o teu cursor. Sem bónus de velocidade.',
    showDuration: 'Cor mostrada durante',
    tagline: 'Uma cor, uns segundos. Refá-la.'
  },
  team: {
    aloud: {
      artist: 'Artista',
      composer: 'Compositor',
      confirm: 'Pontuar',
      film: 'Filme',
      hadIt: 'Acertou',
      label: 'Quem acertou?',
      needsScreens: 'Precisa de um ecrã para cada um.',
      nobody: 'Ninguém acertou',
      title: 'Título'
    },
    /**
     * What a team is called until the host renames it, by its pawn's colour.
     * Plural nouns standing alone, so they read as a heading, beside a score
     * and after "Move to" alike.
     */
    colour: {
      pawn1: 'Vermelhos',
      pawn2: 'Azuis',
      pawn3: 'Amarelos',
      pawn4: 'Verdes',
      pawn5: 'Roxos',
      pawn6: 'Laranjas',
      pawn7: 'Rosas',
      pawn8: 'Turquesas',
      pawn9: 'Limas',
      pawn10: 'Castanhos',
      pawn11: 'Magentas',
      pawn12: 'Celestes'
    },
    count: 'Quantas equipas',
    draw: 'Sortear as equipas',
    drawNeeds:
      'Pelo menos {count:number} jogadores para fazer {count:number} equipas — ou escolhe menos equipas.',
    /** Two seats head to head, each named beside its team's pawn. */
    duel: {
      title: '<name>{first}</name> contra <name>{second}</name>'
    },
    empty: 'Ainda ninguém',
    final: {
      podium: 'Pódio individual'
    },
    join: 'Entrar',
    move: {
      label: 'Mudar {nickname} para outra equipa',
      short: 'Equipa',
      to: 'Para os <name>{team}</name>'
    },
    needsSeats:
      'As equipas começam com {count:number} jogadores — até lá, cada um joga por si.',
    pick: 'Escolhe a tua equipa',
    /** `action` names the colour press on a team's head, starting with its printed word. */
    recolour: {
      action: 'Cor dos {team}',
      label: 'Cor do peão'
    },
    redraw: 'Novo sorteio',
    rename: {
      action: 'Renomear os {team}',
      label: 'Nome da equipa',
      submit: 'Renomear'
    },
    scoring: {
      balanced: 'Equilibrada',
      balancedHint:
        'Cada equipa marca a média por jogador, para uma equipa maior não ganhar só pelo número.',
      label: 'Pontuação das equipas',
      sum: 'Somada',
      sumHint: 'Cada equipa marca todos os pontos dos seus jogadores.'
    },
    setting: {
      aloud: 'Em voz alta',
      aloudHint:
        'Ninguém entra: o ecrã grande pergunta, as equipas gritam, e tu escolhes quem acertou.',
      aloudNeedsNoPhone:
        'Responder em voz alta exige uma mesa onde ninguém entrou: pede a toda a gente que saia primeiro.',
      chosen: 'À escolha',
      drawn: 'Sorteadas',
      label: 'Equipas',
      off: 'Cada um por si'
    },
    summary: {
      aloud: '{count:number} equipas em voz alta',
      chosen: '{count:number} equipas à escolha',
      drawn: '{count:number} equipas sorteadas',
      off: 'Sem equipas'
    },
    title: 'As equipas',
    unassigned: {
      chosen: 'Ainda sem equipa',
      drawn: 'À espera do sorteio'
    },
    yours: 'A tua equipa'
  },
  thinkalike: {
    answer: {
      label: 'A tua resposta',
      length: '{length:number}/{max:number}',
      placeholder: 'Escreve aqui a tua palavra',
      send: 'Enviar',
      sent: 'A tua carta está pousada, virada para baixo.'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} tema da casa',
            other: '{?} temas da casa',
            zero: '{?} temas da casa'
          }
        }
      }),
      spent: 'Temas da casa esgotados'
    },
    home: {
      description:
        'Um tema aparece em todos os ecrãs — uma fruta vermelha, algo que se encontra num frigorífico — e cada um escreve a primeira coisa que lhe vem à cabeça, uma só vez, antes de o tempo acabar. Ninguém vê uma palavra antes da revelação, que vira as respostas das mais raras às mais repetidas, e cada resposta vale conforme quantos outros a escreveram também.',
      rules: {
        first:
          'Aparece uma pista em cada ecrã: um fruto vermelho, uma coisa que se encontra no frigorífico.',
        points:
          'Cada resposta é paga pelo número de outros jogadores que escreveram a mesma. Se todos os outros escreveram a tua palavra, levas os 100 pontos; sozinho, não pontuas. Pensa como a mesa, não como tu.',
        second:
          'Cada um escreve uma só palavra, a primeira que lhe vem à cabeça, antes de o tempo acabar.',
        third:
          'A resposta vira as palavras, das solitárias até ao maior grupo. O anfitrião pode juntar duas respostas que querem dizer o mesmo, como carro e automóvel.'
      }
    },
    howTo: 'Escreve a palavra que os outros vão escrever.',
    language: 'Temas em',
    name: 'Pensa como a mesa',
    own: {
      add: 'Adicionar',
      description:
        'Saem antes dos da casa, por esta ordem, mesmo numa ronda que arranca sozinha. Guardados neste ecrã.',
      field: 'Tema {index:number}',
      new: 'Um novo tema',
      newPlaceholder: 'Algo que…',
      played: 'Jogado',
      remove: 'Retirar o tema {index:number}',
      summary: '{count:number} por vir',
      title: 'Os teus temas'
    },
    play: 'Jogar Pensa como a mesa',
    reveal: {
      blank: 'Nada escrito',
      crowd: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} carta', other: '{?} cartas', zero: '{?} cartas' }
        }
      }),
      yours: 'A tua pilha'
    },
    roundDuration: 'Tempo para escrever',
    scoring:
      'A tua resposta vale conforme quantos outros a escreveram: todos, 100 pontos; metade, 50; ninguém, nada.',
    sort: {
      close: 'Voltar às respostas',
      drag: 'Mover «{answer}»',
      hint: 'Arrasta uma resposta para cima de outra para as contar como uma só.',
      into: 'Com «{answer}»',
      label: 'As respostas, para juntar',
      mergeWith: 'Juntar «{answer}» a…',
      open: 'Agrupar respostas',
      takeOut: 'Separar «{answer}»'
    },
    table: defineTranslation('{count:plural} de {total:number}', {
      plural: {
        count: {
          one: '{?} carta pousada',
          other: '{?} cartas pousadas',
          zero: '{?} cartas pousadas'
        }
      }
    }),
    tagline: 'Escreve o que toda a gente vai escrever.',
    waiting: 'À espera de {count:number}'
  },
  timeline: {
    answer: {
      earliest: 'O mais antigo',
      hint: 'Arrasta uma carta, ou usa as setas dela. 1 é o mais antigo.',
      label: 'A tua ordem, do mais antigo ao mais recente',
      latest: 'O mais recente',
      moveDown: 'Passar «{event}» para mais tarde',
      moveUp: 'Passar «{event}» para mais cedo',
      send: 'Enviar a minha ordem',
      sent: 'A tua ordem foi enviada. À espera dos outros.'
    },
    dealt:
      'Qual veio primeiro? Põe-nos por ordem, do mais antigo ao mais recente.',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} acontecimento da casa',
            other: '{?} acontecimentos da casa',
            zero: '{?} acontecimentos da casa'
          }
        }
      }),
      spent: 'Acontecimentos da casa esgotados'
    },
    duration: 'Tempo por ronda',
    eras: {
      before1800: 'Antes de 1800',
      from1800: '1800–1949',
      from1950: '1950–1999',
      label: 'Que anos',
      since2000: 'Desde 2000'
    },
    home: {
      description:
        'Cinco acontecimentos aparecem de uma vez — os primeiros passos na Lua, a queda do Muro de Berlim, o primeiro iPhone, uma final do Mundial. Cada um põe-nos por ordem, do mais antigo ao mais recente, e os anos saem na revelação. Tudo certo vale o máximo, e um par trocado ainda pontua.',
      rules: {
        first:
          'Aparecem cinco acontecimentos datados de uma vez: os primeiros passos na Lua, a queda do Muro de Berlim, o primeiro iPhone, uma final do Mundial.',
        points:
          'Os cinco por ordem valem 100 pontos. Um par trocado ainda pontua, mas uma ordem certa só a metade, tal como o acaso, não vale nada. A rapidez só desempata ordens perfeitas.',
        second:
          'Cada um ordena-os no seu ecrã, do mais antigo ao mais recente. Os anos ficam escondidos.',
        third:
          'A resposta revela os anos e a ordem certa ao lado da de cada um.'
      }
    },
    howTo: 'Ordena os acontecimentos do mais antigo ao mais recente.',
    name: 'Linha do tempo',
    play: 'Jogar Linha do tempo',
    reveal: {
      perfect: 'Por ordem',
      swapped: defineTranslation('{pairs:plural}', {
        plural: {
          pairs: {
            one: '{?} par trocado',
            other: '{?} pares trocados',
            zero: '{?} pares trocados'
          }
        }
      }),
      title: 'A ordem:',
      unsent: 'A ordem',
      yours: 'A tua ordem'
    },
    scoring:
      'Cinco acontecimentos para pôr por ordem, do mais antigo ao mais recente. Tudo certo vale 100 pontos, um par trocado 67, dois pares 33.',
    tagline: 'Cinco acontecimentos. Qual veio primeiro?',
    themes: {
      culture: 'Cultura',
      film: 'Cinema',
      history: 'História',
      label: 'Perguntas sobre',
      music: 'Música',
      science: 'Ciências',
      sport: 'Desporto',
      tech: 'Tecnologia'
    }
  },
  tooSmallScreen: {
    detail: 'Junta-te à mesa num ecrã maior.',
    title: 'Ecrã demasiado pequeno'
  },
  wall: {
    arriving: 'A mesa está a caminho…',
    hostAway: {
      takeOver: 'Conduzir a mesa daqui',
      title: 'O anfitrião afastou-se. O jogo espera pelo seu regresso.'
    },
    menu: {
      description: 'Abre a mesa noutro ecrã e escreve o código que ele mostra.',
      failed: 'Esse código não corresponde a nada. O ecrã pode ter um novo.',
      handOver: {
        hint: 'Lê-o a partir do ecrã que vai conduzir a mesa. Entrega a mesa a quem o abrir: guarda-o para ti.',
        label: 'Conduzir a mesa noutro ecrã',
        summary: 'Este ecrã passa a ser o ecrã grande.'
      },
      label: 'Código do ecrã',
      openHere: 'Mostrar o jogo num novo separador',
      pair: 'Mostrar a mesa lá',
      paired: 'Código aceite: a mesa está a caminho desse ecrã…'
    },
    number: 'Ecrã {number:number}',
    numberSpeaking: 'Ecrã {number:number}, com o som',
    pair: {
      backToTable: 'Voltar à minha mesa',
      description:
        'O ecrã que mostra {code} vai exibir a tua mesa, sem respostas e sem nada para carregar.',
      documentTitle: 'Mostrar uma mesa — Mêlée',
      done: 'A tua mesa está nesse ecrã.',
      failed:
        'Não resultou. O código pode ter expirado — o ecrã mostra um novo.',
      nothingHeld: {
        description:
          'Só o ecrã que conduz uma mesa a pode mostrar noutro lado. Lê o código QR a partir desse.',
        title: 'Nenhuma mesa para mostrar'
      },
      show: 'Mostrar a mesa {room}',
      title: 'Mostrar a tua mesa nesse ecrã?'
    },
    pairAgain: 'Emparelhar este ecrã',
    pairing: {
      caption: 'Lê-o a partir do ecrã que conduz a mesa',
      codeCaption: 'Ou escreve este código no menu dele',
      documentTitle: 'À espera de uma mesa — Mêlée',
      failed: 'Não conseguimos obter um código do Mêlée.',
      retry: 'Tentar outra vez',
      title: 'Este ecrã está à espera da sua mesa'
    },
    sound: 'Ligar o som'
  }
})

export const PT_DICTIONARY = PORTUGUESE
