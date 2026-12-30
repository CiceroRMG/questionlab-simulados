// Banco de questões. Para contribuir: adicione um item no fim e abra um pull request.
// "correta" é a posição da alternativa certa (0 a 3); o site embaralha a ordem na tela.
const q = (disciplina, enunciado, alternativas, correta, explicacao) => ({ disciplina, enunciado, alternativas, correta, explicacao });
const M = 'Matemática', P = 'Português', N = 'Ciências da Natureza', H = 'Ciências Humanas';

export const QUESTOES = [
  q(M, 'Qual fração é equivalente a 0,75?', ['3/4', '2/3', '7/5', '1/75'], 0, '0,75 = 75/100. Dividindo numerador e denominador por 25, obtemos 3/4.'),
  q(M, 'Em um triângulo retângulo, os catetos medem 6 cm e 8 cm. Quanto mede a hipotenusa?', ['10 cm', '14 cm', '12 cm', '48 cm'], 0, 'Pelo teorema de Pitágoras, h² = 6² + 8² = 36 + 64 = 100. Logo, h = 10 cm.'),
  q(M, 'Ao lançar um dado comum de seis faces, qual é a probabilidade de sair um número par?', ['1/2', '1/3', '1/6', '2/3'], 0, 'São 3 resultados favoráveis (2, 4 e 6) em 6 possíveis: 3/6 = 1/2.'),
  q(M, 'Quais são as raízes da equação x² − 5x + 6 = 0?', ['2 e 3', '1 e 6', '−2 e −3', '5 e 6'], 0, 'Procuramos dois números com soma 5 e produto 6: 2 e 3.'),
  q(M, 'Uma turma tirou as notas 6, 7, 8 e 9 em quatro provas. Qual é a média aritmética?', ['7,5', '7,0', '8,0', '30'], 0, 'A soma é 6 + 7 + 8 + 9 = 30. Dividindo por 4 provas, a média é 7,5.'),
  q(P, 'Na frase “Os alunos estudaram ontem”, qual é o sujeito?', ['Os alunos', 'estudaram', 'ontem', 'sujeito oculto'], 0, 'O sujeito é o termo de quem se declara algo. Quem estudou ontem? Os alunos.'),
  q(P, 'Qual frase está escrita de acordo com a norma-padrão?', ['Faz dois anos que moro aqui.', 'Fazem dois anos que moro aqui.', 'Houveram muitos problemas.', 'Haviam muitas pessoas na sala.'], 0, '“Fazer” indicando tempo e “haver” no sentido de existir são impessoais: ficam na 3ª pessoa do singular.'),
  q(P, '“Meu coração é um barco sem rumo.” Que figura de linguagem aparece nessa frase?', ['Metáfora', 'Onomatopeia', 'Eufemismo', 'Pleonasmo'], 0, 'Há uma comparação implícita, sem “como”, entre o coração e um barco. Isso é uma metáfora.'),
  q(P, 'Em “Estudei muito, mas não fui bem na prova”, a palavra “mas” indica ideia de:', ['oposição', 'causa', 'conclusão', 'adição'], 0, '“Mas” é conjunção adversativa: liga duas ideias que se opõem.'),
  q(P, 'Qual alternativa completa corretamente a frase “Ele não veio ___ estava doente”?', ['porque', 'por que', 'por quê', 'porquê'], 0, '“Porque”, junto e sem acento, introduz explicação ou causa.'),
  q(P, 'Qual é a principal finalidade de um artigo de opinião?', ['Defender um ponto de vista com argumentos', 'Ensinar o passo a passo de uma receita', 'Narrar uma história de ficção', 'Listar o significado das palavras'], 0, 'O artigo de opinião é um texto argumentativo: apresenta uma tese e argumentos para convencer o leitor.'),
  q(N, 'Qual organela é a principal responsável pela produção de ATP na respiração celular?', ['Mitocôndria', 'Ribossomo', 'Lisossomo', 'Complexo golgiense'], 0, 'As etapas da respiração celular que mais produzem ATP acontecem na mitocôndria.'),
  q(N, 'Na fotossíntese, quais substâncias a planta usa como matéria-prima?', ['Gás carbônico e água', 'Oxigênio e glicose', 'Nitrogênio e oxigênio', 'Glicose e água'], 0, 'Com a energia da luz, a planta usa gás carbônico e água e produz glicose e oxigênio.'),
  q(N, 'Um carro percorre 180 km em 3 horas. Qual é a sua velocidade média?', ['60 km/h', '54 km/h', '90 km/h', '540 km/h'], 0, 'Velocidade média = distância ÷ tempo = 180 ÷ 3 = 60 km/h.'),
  q(N, 'Uma solução com pH 3 é classificada como:', ['ácida', 'neutra', 'básica', 'alcalina forte'], 0, 'A 25 °C, soluções com pH menor que 7 são ácidas, com pH 7 são neutras e acima de 7 são básicas.'),
  q(N, 'A passagem da água do estado líquido para o gasoso é chamada de:', ['vaporização', 'condensação', 'solidificação', 'fusão'], 0, 'A vaporização é a mudança do estado líquido para o gasoso. Pode ocorrer por evaporação ou ebulição.'),
  q(N, 'Em uma cadeia alimentar, qual é o papel das plantas?', ['Produtoras', 'Consumidoras primárias', 'Decompositoras', 'Consumidoras secundárias'], 0, 'As plantas produzem o próprio alimento pela fotossíntese e são a base da cadeia alimentar.'),
  q(H, 'Em que ano foi assinada a Lei Áurea, que extinguiu legalmente a escravidão no Brasil?', ['1888', '1822', '1889', '1500'], 0, 'A Lei Áurea foi assinada em 13 de maio de 1888.'),
  q(H, 'Florianópolis é a capital de qual estado?', ['Santa Catarina', 'Paraná', 'Rio Grande do Sul', 'Espírito Santo'], 0, 'Florianópolis é a capital de Santa Catarina, na região Sul do Brasil.'),
  q(H, 'Quais são os três poderes da República no Brasil?', ['Executivo, Legislativo e Judiciário', 'Federal, Estadual e Municipal', 'Presidente, Governador e Prefeito', 'Militar, Civil e Religioso'], 0, 'O artigo 2º da Constituição de 1988 define os poderes Legislativo, Executivo e Judiciário.'),
  q(H, 'O êxodo rural é o deslocamento de pessoas:', ['do campo para a cidade', 'da cidade para o campo', 'de um país para outro', 'entre bairros da mesma cidade'], 0, 'Êxodo rural é a migração do campo para as cidades. No Brasil, foi intensa na segunda metade do século XX.'),
  q(H, 'Em que país começou a Revolução Industrial, no século XVIII?', ['Inglaterra', 'Estados Unidos', 'Japão', 'Rússia'], 0, 'A Revolução Industrial começou na Inglaterra, na segunda metade do século XVIII.'),
  q(H, 'Qual documento garante os direitos fundamentais dos cidadãos brasileiros e está em vigor desde 1988?', ['Constituição Federal', 'Código de Trânsito', 'Tratado de Tordesilhas', 'Lei de Terras'], 0, 'A Constituição Federal de 1988 é a lei máxima do país e traz os direitos fundamentais, sobretudo no artigo 5º.'),
];
