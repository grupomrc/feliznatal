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
    { foto: `fotos/lembranca-01.jpg`, titulo: `Nós no espelho`, legenda: `Os dois de preto, e eu sem conseguir esconder o sorriso.` },
    { foto: `fotos/lembranca-02.jpg`, titulo: `Prontos para a neve`, legenda: `De capacete e óculos ninguém reconhece a gente. Mas a mão dada entrega.` },
    { foto: `fotos/lembranca-03.jpg`, titulo: `Nosso boneco de neve`, legenda: `Gorro, cachecol e olhos de tampinha. Ficou cheio de estilo.` },
    { foto: `fotos/lembranca-04.jpg`, titulo: `Passeando com você`, legenda: `Uma rua bonita, um dia de sol e você do meu lado.` },
    { foto: `fotos/lembranca-05.jpg`, titulo: `Luz de fim de tarde`, legenda: `O sol estava lindo, mas eu só reparei em você.` },
    { foto: `fotos/lembranca-06.jpg`, titulo: `Nossa foto mais séria`, legenda: `Se alguém perguntar como a gente é de verdade, eu mostro essa.` },
    { foto: `fotos/lembranca-07.jpg`, titulo: `Meu lugar preferido`, legenda: `Você linda como sempre, e eu aproveitando para te abraçar.` },
    { foto: `fotos/lembranca-08.jpg`, titulo: `A gente em uma foto`, legenda: `Você sorrindo, eu fazendo careta e nenhum dos dois querendo soltar.` },
    { foto: `fotos/lembranca-09.jpg`, titulo: `Um beijo no rosto`, legenda: `Essa é daquelas fotos que eu olho e dá saudade na hora.` },
    { foto: `fotos/lembranca-10.jpg`, titulo: `Abraço apertado`, legenda: `Duas línguas de fora e o melhor abraço que existe.` },
  ],

  // Os 3 presentes. tipo é o título grande do bilhete: `Vale`, `Promessa`, `Carta`....
  // validade é opcional (deixe `` para esconder). imagem: qualquer foto da pasta "fotos"
  presentes: [
    { tipo: `Vale`, titulo: `Um jantar a dois`, texto: `Você escolhe o lugar e eu cuido do resto.`, validade: `Válido até 14 de fevereiro`, imagem: `fotos/lembranca-09.jpg` },
    { tipo: `Promessa`, titulo: `Continuar escolhendo você`, texto: `Todos os dias, nos fáceis e nos difíceis, e nunca deixar faltar risada.`, validade: ``, imagem: `fotos/lembranca-07.jpg` },
    { tipo: `Vale`, titulo: `Um dia inteiro nosso`, texto: `Sem celular e sem pressa, só nós dois.`, validade: `Não vence nunca`, imagem: `fotos/lembranca-04.jpg` },
  ],

  // A carta que abre na estrela. Deixe uma linha em branco entre os parágrafos.
  carta: {
    titulo: `Carol, meu amor,`,
    texto: `Eu queria te dar um presente que não coubesse em uma caixa. Então juntei um pouco da nossa história e pendurei em uma árvore.

Desde 24 de maio de 2025, os meus dias têm você. E eu descobri que gosto de tudo ao seu lado: das viagens na neve, das fotos no espelho e principalmente das caretas que a gente faz quando deveria sair bonito.

Você me faz rir quando eu nem estava esperando. Com você eu posso ser bobo, posso ser sério, posso só ficar quieto te abraçando. E em todas essas versões eu sou feliz.

Obrigado por cada momento que está nesta árvore e por todos os que não couberam nela.

Que no ano que vem a gente tenha novas fotos, novos lugares e as mesmas risadas.

Feliz Natal. Eu te amo.`,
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
