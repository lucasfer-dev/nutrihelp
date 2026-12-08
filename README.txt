NUTRIHELP - FASE 4 (SPRINT 4)


Abra NutriHelp/index.html no navegador.
Nao e necessario instalar ou executar comandos para visualizar o site.
Todos os estilos, scripts e a fotografia estao na pasta assets. Somente o video
incorporado precisa de internet. Em abertura local, restricoes do YouTube podem
impedir a incorporacao; nesse caso ha o link Assistir no YouTube.


Paginas:

index.html          - apresentacao, problema, publico-alvo, pitch e equipe.
painel.html         - indicadores, prioridades e atendimentos pendentes.
familias.html       - busca, filtro de prioridade, ficha e CADASTRO DE FAMILIA.
acompanhamento.html - historico e proximos contatos.
contato.html        - Fale Conosco com validacao completa em JavaScript.


O que foi feito nesta Sprint 4:

1) Fale Conosco (contato.html) com validacao em JavaScript:
   - Nome completo: nao pode ficar em branco; exige nome e sobrenome;
     cada parte precisa de ao menos duas letras; aceita acento, hifen
     e apostrofo.
   - E-mail: nao pode ficar em branco e precisa estar em formato valido.
   - Descricao da mensagem: nao pode ficar em branco e tem limite de
     500 caracteres, com contador em tela e aviso ao se aproximar do limite.
   - Assunto: campo extra, tambem obrigatorio.
   - As mensagens de erro aparecem abaixo de cada campo, o foco vai para o
     primeiro campo invalido e um resumo informa quantos campos faltam.

2) Nova funcionalidade (familias.html): cadastro de nova familia.
   - Formulario validado (sobrenome, integrantes de 1 a 20, prioridade e
     situacao), com bloqueio de sobrenome repetido.
   - A familia cadastrada entra na tabela com codigo gerado automaticamente,
     entra na contagem, responde a busca e aos filtros e abre a ficha.
   - O registro fica guardado na sessao do navegador (sessionStorage), por
     isso continua na tabela se a pagina for recarregada.

3) Usabilidade:
   - O espaco das mensagens de erro fica sempre reservado no layout, para
     que mostrar ou esconder um erro nao desloque o botao de envio.
   - Avisos com role="status" e role="alert" para leitores de tela,
     aria-invalid nos campos com erro e aria-describedby ligando cada campo
     a sua mensagem.
   - Navegacao consistente, link "Pular para o conteudo", trilha de
     navegacao, foco visivel e layout sem rolagem horizontal em 390, 768
     e 1280 pixels de largura.


Tecnologias:

HTML5, Tailwind CSS 4.3, CSS e JavaScript puro.
Sem backend ou bibliotecas de interface.
O Tailwind esta compilado em assets/style.css; nao depende de CDN.
Os estilos editaveis estao em src/input.css, usando classes utilitarias e @apply.
Para recompilar o CSS: npm install && npm run build:css


ATENCAO ANTES DE ENTREGAR:

Na index.html o link do Pitch Video da Sprint 4 esta marcado como
ID_DO_VIDEO_SPRINT4 em dois lugares (o iframe e o link "Assistir o Pitch da
Sprint 4 no YouTube"). Troque esse texto pelo ID do video publicado no
YouTube antes de gerar o arquivo final.
