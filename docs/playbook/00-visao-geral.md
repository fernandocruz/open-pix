# Homologação de Participante Direto no Pix: Visão Geral

## O que é a Homologação do Pix?

A homologação do Pix é o processo de certificação formal exigido pelo Banco Central (Bacen) que toda instituição deve completar antes de operar como **Participante Direto** no ecossistema de pagamentos instantâneos Pix. Ela valida que seus sistemas conseguem originar, receber e processar transações Pix corretamente em tempo real, seguindo todas as especificações de protocolo, requisitos de segurança e limites de desempenho definidos pelo Bacen.

Tornar-se um Participante Direto (ao contrário de um Participante Indireto, que roteia através de outra instituição) significa que sua organização se conecta diretamente à infraestrutura do Bacen. Isso dá controle total sobre suas operações Pix, custos por transação mais baixos em escala e a capacidade de inovar independentemente em produtos baseados em Pix. O trade-off é um investimento significativo em engenharia e um processo de certificação rigoroso de múltiplas fases.

A homologação não é opcional. Você não pode processar uma única transação Pix real sem completá-la. O Bacen não habilitará seu ISPB em produção até que todas as fases sejam aprovadas.

## As 7 Fases da Homologação

A homologação é estruturada em fases sequenciais. Cada fase deve ser concluída e aprovada antes da próxima começar. O Bacen fornece um plano de teste detalhado para cada fase com casos de teste específicos que você deve executar e passar.

### Fase 1: Conectividade Básica

Estabeleça sua conexão com a API de mensageria ICOM do Bacen através da RSFN (Rede do Sistema Financeiro Nacional). Esta fase valida que sua infraestrutura consegue autenticar via mTLS, enviar mensagens e consultar respostas. Você enviará e receberá suas primeiras transações de teste (tipicamente um pagamento de R$ 0,01).

**Duração típica:** 2-4 semanas

### Fase 2: Funcionalidade SPI

Execute o conjunto completo de casos de teste funcionais do SPI (Sistema de Pagamentos Instantâneos). Isso cobre iniciação de pagamento (`pacs.008`), notificação de status (`pacs.002`) e devoluções (`pacs.004`). Você deve demonstrar o tratamento correto de todos os instrumentos de liquidação (MANU, DICT, QRDN, QRES, INIC), tratamento adequado de erros, gerenciamento de timeout e suporte a múltiplas versões de mensagens.

**Duração típica:** 3-5 semanas

### Fase 3: Capacidade SPI

Prove que seu sistema suporta os requisitos de throughput do Bacen sob carga. O requisito atual é de **20.000 transações processadas em 10 minutos** (aproximadamente 2.000 por minuto), operando como remetente e destinatário simultaneamente. O Bacen agenda este teste e o monitora em tempo real.

**Duração típica:** 1-2 semanas (mais tempo de ensaio)

### Fase 4: Funcionalidade DICT

Execute casos de teste funcionais para o DICT (Diretório de Identificadores de Contas Transacionais), o sistema de diretório de chaves do Pix. Isso cobre registro de chaves (CPF, CNPJ, telefone, e-mail, EVP/aleatória), consulta de chaves, reclamação de chaves (portabilidade e titularidade) e exclusão de chaves. A API do DICT é uma interface REST separada do SPI.

**Duração típica:** 2-3 semanas

### Fase 5: Capacidade DICT

Similar à Capacidade SPI, mas para a API do DICT. Demonstre que seu sistema suporta consultas e operações de chave em alto volume sob carga.

**Duração típica:** 1 semana

### Fase 6: QR Codes e Funcionalidades Avançadas

Valide sua implementação de QR Codes Pix (estáticos e dinâmicos), Pix Cobrança e outras funcionalidades avançadas. Isso inclui geração e interpretação corretas de QR Code EMV, notificações webhook e integração com o DICT para pagamentos iniciados por QR.

**Duração típica:** 2-3 semanas

### Fase 7: Go-Live

Validação final e ativação em produção. O Bacen habilita seu ISPB no ambiente de produção. Você realiza transações iniciais controladas para confirmar que tudo funciona em produção. Esta fase também inclui verificações de prontidão operacional, procedimentos de resposta a incidentes e validação de monitoramento.

**Duração típica:** 1-2 semanas

## Cronograma Típico

A homologação completa tipicamente leva de **3 a 4,5 meses**, dependendo de:

- Tamanho da equipe e experiência com Pix
- Prontidão da infraestrutura no início
- Velocidade da coordenação com PSP parceiro para testes bilaterais
- Rapidez na identificação e resolução de problemas
- Disponibilidade de agenda do Bacen para testes de capacidade

Uma distribuição realista do cronograma:

| Fase | Duração | Acumulado |
|------|---------|-----------|
| Conectividade Básica | 2-4 semanas | Semana 2-4 |
| Funcionalidade SPI | 3-5 semanas | Semana 5-9 |
| Capacidade SPI | 1-2 semanas | Semana 6-11 |
| Funcionalidade DICT | 2-3 semanas | Semana 8-14 |
| Capacidade DICT | 1 semana | Semana 9-15 |
| QR Codes / Avançado | 2-3 semanas | Semana 11-18 |
| Go-Live | 1-2 semanas | Semana 12-20 |

Algumas fases podem se sobrepor parcialmente (por exemplo, o desenvolvimento DICT pode começar durante os testes de capacidade SPI), mas a aprovação formal de cada fase é geralmente sequencial.

## Sistemas Principais

### SPI (Sistema de Pagamentos Instantâneos)

O sistema central de pagamentos instantâneos. O SPI gerencia o movimento real de fundos entre participantes. A comunicação acontece via mensagens XML ISO 20022 trocadas através do ICOM. Todas as operações relacionadas a pagamento (enviar, receber, devolver) fluem através do SPI.

### DICT (Diretório de Identificadores de Contas Transacionais)

O diretório de chaves Pix. O DICT mapeia chaves Pix (CPF, CNPJ, telefone, e-mail, aleatória/EVP) para informações de conta. Quando um pagador inicia um Pix usando uma chave, a instituição pagadora consulta o DICT para resolver a chave aos dados do banco, agência e conta do recebedor. O DICT tem sua própria API REST, separada da mensageria SPI baseada em ICOM.

### ICOM (Interface de Comunicação)

A interface de mensageria para o SPI. O ICOM é uma API HTTP baseada em polling (não webhooks ou notificações push) que os participantes usam para enviar e receber mensagens ISO 20022. Você envia mensagens via HTTP POST e consulta mensagens recebidas via HTTP GET. O ICOM opera sobre a rede RSFN com autenticação mTLS.

### RSFN (Rede do Sistema Financeiro Nacional)

A rede privada dedicada que conecta instituições financeiras aos sistemas do Bacen. Toda comunicação do Pix (SPI via ICOM, API DICT, STR, STA) trafega pela RSFN. O acesso requer certificados digitais ICP-Brasil e infraestrutura de rede dedicada. A RSFN não é acessível pela internet pública.

## Visão Geral dos Ambientes

O Bacen opera dois ambientes distintos:

### Ambiente de Homologação (HPIX / PPIX)

- **HPIX**: O ambiente primário de homologação onde a maioria dos testes ocorre
- **PPIX**: Ambiente de pré-produção usado para validação final antes do go-live
- URL ICOM: `https://icom-h.pi.rsfn.net.br:16522/api/v1/...`
- URL DICT: `https://dict-h.pi.rsfn.net.br/api/v2/...`
- Usa certificados separados da produção
- Transações usam dados de teste e não movimentam dinheiro real
- Participantes virtuais do Bacen estão disponíveis para teste

### Ambiente de Produção

- URL ICOM: `https://icom.pi.rsfn.net.br:16522/api/v1/...`
- URL DICT: `https://dict.pi.rsfn.net.br/api/v2/...`
- Transações reais, dinheiro real
- Acessível apenas após aprovação completa da homologação

## Participantes Virtuais do Bacen

Durante a homologação, o Bacen fornece participantes virtuais que simulam o comportamento de uma instituição contraparte. Eles são essenciais para testes quando você ainda não tem um PSP parceiro disponível ou para executar casos de teste específicos exigidos pelo Bacen.

| Participante Virtual | ISPB | Propósito |
|---------------------|------|-----------|
| Participante Virtual SPI | **99999004** | Simula uma contraparte para transações SPI (pacs.008, pacs.002, pacs.004) |
| Participante Virtual DICT | **99999060** | Simula uma contraparte para operações DICT (consultas de chave, reclamações) |

Os participantes virtuais têm comportamentos predefinidos. Por exemplo, enviar um `pacs.008` para o ISPB `99999004` resultará em uma resposta `pacs.002` automática (aceitação ou rejeição dependendo do cenário de teste). Isso permite que você desenvolva e teste sem depender de parceiros externos para cada iteração.

## Papel dos PSPs Parceiros para Testes Bilaterais

Embora os participantes virtuais do Bacen cubram muitos cenários de teste, certas fases exigem **testes bilaterais** com um PSP parceiro real (Provedor de Serviços de Pagamento) que já seja Participante Direto ou também esteja em homologação.

Testes bilaterais validam:

- Troca de mensagens em cenário real entre dois sistemas independentes
- Roteamento e liquidação corretos
- Casos extremos que os participantes virtuais não cobrem
- Fluxo de pagamento completo, incluindo consultas DICT reais

Você precisará coordenar cronogramas com seu PSP parceiro, concordar com cenários de teste e compartilhar detalhes de contas de teste. Parceiros comuns de teste bilateral incluem outras fintechs passando pela homologação simultaneamente ou bancos estabelecidos dispostos a apoiar novos entrantes. O Bacen às vezes pode facilitar apresentações.

Planeje os testes bilaterais com antecedência. Coordenar com uma organização externa sempre leva mais tempo do que o esperado.

## Mensagens ISO 20022

O Pix usa o padrão de mensagens financeiras ISO 20022. Todas as mensagens SPI são documentos XML encapsulados em um Business Application Header (BAH). Os principais tipos de mensagem que você implementará:

### pacs.008 - FIToFICustomerCreditTransfer

A mensagem de iniciação de pagamento. Enviada da instituição do devedor para a instituição do credor (via Bacen) para iniciar uma transferência Pix. Contém todos os detalhes do pagamento: informações do devedor e credor, valor, chave Pix utilizada, ID de ponta a ponta e o tipo de instrumento de liquidação.

### pacs.002 - PaymentStatusReport

A resposta de status do pagamento. Enviada pela instituição do credor de volta para a instituição do devedor (via Bacen) para aceitar ou rejeitar um pagamento recebido. Um status `ACSP` (Accepted Settlement in Process) significa que o pagamento foi aceito. Um status `RJCT` (Rejected) inclui um código de motivo explicando por quê.

### pacs.004 - PaymentReturn

A mensagem de devolução. Usada para devolver um pagamento já liquidado, parcial ou totalmente. Cenários comuns incluem: devoluções solicitadas pelo cliente, devoluções relacionadas a fraude e correções de erro operacional. Mensagens de devolução referenciam o ID de ponta a ponta da transação original.

### Business Application Header (BAH)

Toda mensagem SPI é encapsulada em um envelope BAH que contém metadados de roteamento: ISPB do remetente, ISPB do destinatário, identificador de definição da mensagem, identificador da mensagem de negócio (BizMsgIdr) e timestamp de criação. O BAH é crítico para o roteamento correto da mensagem e deve ser construído adequadamente.

---

**Próximo:** [01 - Pré-requisitos](./01-pre-requisitos.md)
