/* ============================================================
   A HISTÓRIA DE VOCÊS
   Este é o único arquivo que você precisa editar.

   - Troque só o que está entre crases ` `. Pode quebrar linha à vontade.
   - As fotos vão na pasta "fotos", com os nomes indicados abaixo.
     Enquanto uma foto não existir, aparece um desenho no lugar.
   ============================================================ */
window.HISTORIA = {
  para: `Carol`,
  de: `Enzo`,

  // As 4 linhas da abertura. {natal} vira o número do Natal de vocês, calculado pela data de início
  abertura: [`Feliz Natal, minha vida`, `Enzo & Carol`, `Nosso {natal} Natal juntos`, `Com amor, Enzo`],

  // Data em que começaram a namorar: ano-mês-dia e hora (pode deixar 00:00)
  inicio: `2025-05-24T00:00`,

  // Deixe vazio para tocar "Noite Feliz" em caixinha de música.
  // Para usar outra, coloque o arquivo na pasta e escreva: `musica/nossa-musica.mp3`
  musica: ``,

  // As 10 bolas da árvore
  lembrancas: [
    { foto: `fotos/lembranca-01.jpg`, titulo: `Nós no espelho`, legenda: `Nós dois estávamos arrumadinhos, e você estava tão linda que eu não conseguia nem esconder o sorriso.` },
    { foto: `fotos/lembranca-02.jpg`, titulo: `Prontos para a aula de ski`, legenda: `Nossa primeira viagem internacional juntos, e nem preciso dizer o quanto amamos essa viagem.` },
    { foto: `fotos/lembranca-03.jpg`, titulo: `Pitucho de neve`, legenda: `Fizemos nosso pitucho de neve que sempre sonhamos!` },
    { foto: `fotos/lembranca-04.jpg`, titulo: `Nossa primeira foto no Chile`, legenda: `Havíamos acabado de chegar no Chile e na nossa primeira parada tiramos essa foto linda.` },
    { foto: `fotos/lembranca-05.jpg`, titulo: `Selfie na luz do sol`, legenda: `O sol estava lindo, mas eu só reparei em você.` },
    { foto: `fotos/lembranca-06.jpg`, titulo: `Copa do mundo`, legenda: `A copa foi triste, mas os momentos que vivemos juntos foram os melhores.` },
    { foto: `fotos/lembranca-07.jpg`, titulo: `Meu lugar preferido`, legenda: `Você linda como sempre, e eu aproveitando para te abraçar.` },
    { foto: `fotos/lembranca-08.jpg`, titulo: `A gente em uma foto`, legenda: `Se pedissem uma foto que nos representasse era essa, a gente com roupa combinando e eu no melhor lugar do mundo, seu abraço.` },
    { foto: `fotos/lembranca-09.jpg`, titulo: `Um beijo no rosto`, legenda: `Essa é daquelas fotos que eu olho e dá saudade na hora.` },
    { foto: `fotos/lembranca-10.jpg`, titulo: `Abraço apertado`, legenda: `Não sei como você me aguentou nesse dia, mas 30 segundos longe já me dá uma saudade enorme do seu abraço.` },
  ],

  // Os 3 presentes. tipo é o título grande do bilhete: `Vale`, `Promessa`, `Carta`....
  // validade é opcional (deixe `` para esconder). imagem: qualquer foto da pasta "fotos"
  presentes: [
    { tipo: `Vale`, titulo: `Um jantar a dois`, texto: `Você escolhe o lugar e eu cuido do resto.`, validade: `Até dia 31 de fevereiro de 2030`, imagem: `fotos/presente-01.jpg` },
    { tipo: `Promessa`, titulo: `Continuar escolhendo você`, texto: `Todos os dias, nos fáceis e nos difíceis, e nunca deixar faltar risada.`, validade: ``, imagem: `fotos/presente-02.jpg` },
    { tipo: `Vale`, titulo: `Um dia inteiro nosso`, texto: `Sem celular e sem pressa, só nós dois.`, validade: `Não vence nunca`, imagem: `fotos/presente-03.jpg` },
  ],

  // A carta que abre na estrela. Deixe uma linha em branco entre os parágrafos.
  carta: {
    titulo: `Minha princesa,`,
    texto: `Eu sei o quanto tudo isso tem sido difícil, eu queria poder pegar todas essas dificuldades e problemas que você vem enfrentando, quero poder te dar um presente que não exista caixa no mundo que caiba, como ainda não consigo, juntei um pouco da nossa história pra te dar de presente.

Desde o dia 24 de maio de 2025 os meus dias têm você. E eu descobri que gosto de tudo que estiver com você ao meu lado, desde as viagens internacionais às nossas idas ao centenário, e principalmente dos nossos planos malucos para caber mais um pitucho ou a Meg no seu quarto! Mas o que eu quero que você saiba é que eu te amo muitoooooooo e que eu sempre estarei aqui ao seu lado independente do que acontecer.`,
    fotos: [
      { foto: `fotos/carta-01.jpg`, legenda: `Eu e você` },
      { foto: `fotos/carta-02.jpg`, legenda: `Meu sol` },
      { foto: `fotos/carta-03.jpg`, legenda: `Meu amor` },
    ],
  },

  // Tela final
  final: {
    titulo: `Feliz Natal, meu amor`,
    texto: `Obrigado por cada uma dessas lembranças. Que venham muitas outras.`,
    // Ilustração opcional de vocês dois. Se o arquivo não existir, nada aparece.
    imagem: `fotos/casal.png`,
  },
};
