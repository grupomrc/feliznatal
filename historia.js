/* ============================================================
   A HISTÓRIA DE VOCÊS
   Este é o único arquivo que você precisa editar.

   - Troque só o que está entre crases ` `. Pode quebrar linha à vontade.
   - As fotos vão na pasta "fotos", com os nomes indicados abaixo.
     Enquanto uma foto não existir, aparece um desenho no lugar.
   ============================================================ */
window.HISTORIA = {
  para: `Nome dela`,
  de: `Seu nome`,

  // Data em que começaram a namorar: ano-mês-dia e hora (pode deixar 00:00)
  inicio: `2023-06-12T20:00`,

  // Deixe vazio para tocar "Noite Feliz" em caixinha de música.
  // Para usar outra, coloque o arquivo na pasta e escreva: `musica/nossa-musica.mp3`
  musica: ``,

  // As 10 bolas da árvore
  lembrancas: [
    { foto: `fotos/lembranca-01.jpg`, titulo: `Quando te conheci`, legenda: `Conte onde foi, o que você pensou quando a viu e quem puxou assunto.` },
    { foto: `fotos/lembranca-02.jpg`, titulo: `Nosso primeiro encontro`, legenda: `Para onde vocês foram? Teve algo que deu errado e hoje é engraçado?` },
    { foto: `fotos/lembranca-03.jpg`, titulo: `O primeiro beijo`, legenda: `O lugar, a hora, o nervosismo.` },
    { foto: `fotos/lembranca-04.jpg`, titulo: `O pedido`, legenda: `Como foi o pedido de namoro e o que ela respondeu.` },
    { foto: `fotos/lembranca-05.jpg`, titulo: `Nossa primeira viagem`, legenda: `O destino e a melhor lembrança que ficou de lá.` },
    { foto: `fotos/lembranca-06.jpg`, titulo: `Uma risada sem fim`, legenda: `Aquela história que só vocês dois entendem.` },
    { foto: `fotos/lembranca-07.jpg`, titulo: `Um dia qualquer`, legenda: `Um momento simples que virou especial porque ela estava ali.` },
    { foto: `fotos/lembranca-08.jpg`, titulo: `Quando você me ajudou`, legenda: `Um momento difícil em que ela esteve do seu lado.` },
    { foto: `fotos/lembranca-09.jpg`, titulo: `Minha foto preferida sua`, legenda: `Diga por que você gosta tanto dessa foto.` },
    { foto: `fotos/lembranca-10.jpg`, titulo: `Nós dois hoje`, legenda: `Uma foto recente e o que você sente quando olha para ela.` },
  ],

  // Os 3 presentes. tipo: `vale` ou `carta`. validade é opcional (deixe `` para esconder)
  presentes: [
    { tipo: `vale`, titulo: `Vale um jantar`, texto: `Você escolhe o lugar e eu cuido do resto.`, validade: `Válido até 14 de fevereiro` },
    { tipo: `carta`, titulo: `Uma promessa`, texto: `Escreva aqui uma promessa curta e verdadeira para o próximo ano.`, validade: `` },
    { tipo: `vale`, titulo: `Vale um dia inteiro nosso`, texto: `Sem celular e sem pressa, só nós dois.`, validade: `Não vence nunca` },
  ],

  // A carta que abre na estrela. Deixe uma linha em branco entre os parágrafos.
  carta: {
    titulo: `Meu amor,`,
    texto: `Comece dizendo por que você quis fazer este presente.

Depois conte o que mudou na sua vida desde que ela chegou. Exemplos pequenos funcionam melhor que frases grandes: o jeito que ela ri, uma mania, algo que ela sempre diz.

Fale do que você admira nela.

Termine com o que você quer viver com ela no ano que vem.

Feliz Natal. Eu te amo.`,
    fotos: [
      { foto: `fotos/carta-01.jpg`, legenda: `Legenda curta` },
      { foto: `fotos/carta-02.jpg`, legenda: `Legenda curta` },
      { foto: `fotos/carta-03.jpg`, legenda: `Legenda curta` },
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
