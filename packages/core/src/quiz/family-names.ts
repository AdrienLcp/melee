// cspell:words équipe gagné gardien Quel Quelle
import { answerAppearsIn, foldCaseAndAccents } from '../round/answer-matching'

/**
 * Whether a question asks for a person, read off its words in the three
 * languages: the bank files no such thing on a row. _Qui_, or a trade right
 * after the question word: _Quel gardien de but…_, _Which actor…_. The _qui_
 * of _Quelle équipe, qui a gagné…_ asks for a team.
 */
const ASKS_WHO =
  /^(?!.*(?<!\p{L})(?:quel(?:le)?s?|which|what) .*(?<!\p{L})(?:qui|who)(?!\p{L})).*(?<!\p{L})(?:qui|who|whom|quem)(?!\p{L})/u
// cspell:disable
const ASKS_WHICH_PERSON =
  /(?<!\p{L})(?:quel(?:le)?s?|which|what is the name of|what|comment s'appelle|qual|que) (?!(?:pays|country|country's|ville|city|cidade|jeux?|games?|jogo|films?|movie|filme|chanson|songs?|of these songs|cancao|studio|equipe|team|equipa|rongeurs|military rank)(?!\p{L}))(?:\p{L}+ ){0,4}?(?:[dl]')?(?:act(?:eur|ors?|ress|resses|rice)|artist[ae]?|star|leader|lider|frontman|vocalista?|drummer|batteur|capitaine|captain|capitao|quarterback|homme|femme|homem|mulher|personnage|personagem|character|protagonista?e?|heros|heroine|villain|role|pseudonym|marshal|entrepreneur|scientist|scientifique|cientista|chef|dictat(?:eur|or)|ditador|ator|atriz|joueu(?:r|se)|jogadora?|player|footballe(?:ur|r)|futebolista|gardien|goalkeeper|guarda-redes|entraineur|treinador|athlete|atleta|cycliste|ciclista|tennisman|tenista|boxe(?:ur|r)|pugilista|pilote?o?|gymnaste|ginasta|basketteur|basquetebolista|chanteu(?:r|se)|singer|cantora?|fadista|rappe(?:ur|r)|guitarist|musicien|musician|compositeur|composer|compositor|realisat(?:eur|rice)|cineaste|director|realizadora?|comedie(?:n|nne)|comedian|humoriste?a?|animat(?:eur|rice)|presentat(?:eur|rice)|presenter|journaliste|mannequin|manequim|auteur|author|autora?|ecrivain|writer|escritora?|romancier|poete|poet|poeta|poetisa|philosophe|philosopher|filosofo|peintre|painter|pintora?|architecte?|arquiteto|physicien|physicist|fisico|president|presidente|general|explorat?eur|explorer|navegador)(?!\p{L})/u
/** Where the whole name is the question itself. */
const ASKS_FOR_THE_WHOLE_NAME =
  /(?<!\p{L})(?:(?:full|real|birth) (?:\p{L}+ )?name|(?:vrai|veritable) nom|nom (?:complet|de naissance)|nome (?:completo|verdadeiro|de nascimento)|verdadeiro nome)(?!\p{L})/u
// cspell:enable

const PARTICLE = String.raw`(?:de|du|des|da|do|dos|di|del|della|von|van|der|den|ben|bin|al)`
const NAME_WORD = String.raw`(?:d['’])?\p{Lu}[\p{L}.'’-]*`
/** Capitalised words, particles between them: _Alexandre le Grand_ is an epithet, and _The Tornados_ a band. */
const PERSON_NAME = new RegExp(
  String.raw`^(?!(?:The|Les?|La|Os?|As?|Des?|Los)\s)${NAME_WORD}(?:\s${PARTICLE}|\s${NAME_WORD})*\s${NAME_WORD}$`,
  'u'
)
/** A last word that names nobody alone: a regnal number, a suffix, or what a company is. */
const NOT_A_FAMILY_NAME =
  /^(?:[IVX]+|Jr\.?|Sr\.?|Co\.?|Inc\.?|Company|Corporation|Entertainment|Games|Interactive|Productions?|Records|Software|Studios?|Team)$/u
const WORD_GAP = /\s+/u

/**
 * _Buffon_ for _Gianluigi Buffon_, _van Gogh_ and _Gogh_ for _Vincent van
 * Gogh_: a table that knows somebody says the family name. Empty unless the
 * question asks for a person, and never a name the question already says or a
 * decoy also bears, where _Williams_ would not tell Serena from Venus.
 */
export const familyNamesOf = ({
  answer,
  decoys,
  prompts
}: {
  /** The row's own answer: its other spellings hold birth names and nicknames that end on a town or a first name. */
  answer: string
  decoys: readonly string[]
  /** The question in every language it is read in. */
  prompts: readonly string[]
}): string[] => {
  const asksForAPerson = prompts.some((prompt) => {
    const folded = foldCaseAndAccents(prompt)

    return (
      !ASKS_FOR_THE_WHOLE_NAME.test(folded) &&
      (ASKS_WHO.test(folded) || ASKS_WHICH_PERSON.test(folded))
    )
  })

  return asksForAPerson
    ? namesAfterTheFirst(answer).filter(
        (name) =>
          ![...decoys, ...prompts].some((said) =>
            answerAppearsIn({ expected: name, given: said })
          )
      )
    : []
}

/** Every run of a person's name that ends it, the whole of it left out. */
export const namesAfterTheFirst = (name: string): string[] => {
  const words = name.trim().split(WORD_GAP)

  return PERSON_NAME.test(name.trim()) &&
    !NOT_A_FAMILY_NAME.test(words.at(-1) ?? '')
    ? words.slice(1).map((_, at) => words.slice(at + 1).join(' '))
    : []
}
