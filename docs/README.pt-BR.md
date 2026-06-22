# Documentação em Português

Guia completo de homologação de Participante Direto no Pix.

## Playbook

1. [Visão Geral](playbook/00-visao-geral.md) — O que é a homologação do Pix e como funciona
2. [Pré-requisitos](playbook/01-pre-requisitos.md) — Infraestrutura, certificados e preparação
3. [Conectividade Básica](playbook/02-basic-connectivity.md) — Conexão ao ICOM via mTLS
4. [Funcionalidade SPI](playbook/03-spi-functionality.md) — Mensagens ISO 20022 (pacs.008, pacs.002, pacs.004)
5. [Capacidade SPI](playbook/04-spi-capacity.md) — Teste de carga de 20.000 transações
6. [Funcionalidade DICT](playbook/05-dict-functionality.md) — Gerenciamento de chaves Pix
7. [Capacidade DICT](playbook/06-dict-capacity.md) — Teste de carga do diretório de chaves
8. [Funcionalidades Avançadas](playbook/07-advanced-features.md) — QR Codes, Pix Automático, MED 2.0
9. [Go-Live](playbook/08-go-live.md) — Ativação em produção
10. [Armadilhas Comuns](playbook/pitfalls.md) — Problemas frequentes e soluções
11. [Glossário](playbook/glossary.md) — Termos técnicos

## Referência Técnica

- [Mensagens ISO](reference/iso-messages.md) — Estrutura e exemplos
- [API DICT](reference/dict-api.md) — Referência da API do diretório de chaves
- [API ICOM](reference/icom-api.md) — Referência da interface de comunicação
- [Formato EndToEndId](reference/endtoendid-format.md) — Guia de formatação
- [Códigos de Erro](reference/error-codes.md) — Diagnóstico de erros
