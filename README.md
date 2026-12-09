# ConnectAI

![CI](https://github.com/dinhomendonca-spa/connect-ai/actions/workflows/ci.yml/badge.svg?branch=fix%2Fconnectai-quality)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tests](https://img.shields.io/badge/tests-30%20passing-brightgreen)
![WebRTC](https://img.shields.io/badge/WebRTC-P2P-orange)

Plataforma de comunicacao e colaboracao digital que integra
videoconferencias, interacao social, inteligencia artificial
e ferramentas de producao audiovisual.

Projeto autoral full-stack desenvolvido por Jadson Freire de Mendonca.

## Funcionalidades implementadas

- Autenticacao com Supabase Auth.
- Salas de reuniao com comunicacao WebRTC.
- Sinalizacao em tempo real com Socket.IO.
- Controle de camera e microfone.
- Compartilhamento de tela.
- Chat durante reunioes.
- Gravacao de reunioes em WebM.
- Transcricao e legendas em tempo real.
- Traducao de legendas.
- Geracao de relatorios de reuniao com IA.
- Perfis de usuarios e interacao social.
- Studio de edicao de videos.
- Processamento audiovisual com FFmpeg WebAssembly.
- Exportacao de videos em MP4.
- Armazenamento local de midia com IndexedDB.
- Interface responsiva.

## Stack tecnologica

| Camada | Tecnologias |
| --- | --- |
| Frontend | Next.js 16, React, TypeScript, Tailwind CSS |
| Backend | Node.js, servidor HTTP customizado |
| Tempo real | Socket.IO, WebSocket |
| Comunicacao audiovisual | WebRTC, MediaRecorder |
| Banco de dados | PostgreSQL, Supabase |
| Autenticacao | Supabase Auth |
| Inteligencia artificial | Groq, AssemblyAI |
| Processamento de video | FFmpeg WebAssembly |
| Armazenamento local | IndexedDB |
| Qualidade | ESLint, TypeScript, Node Test Runner |
| Integracao continua | GitHub Actions |

## Arquitetura

```mermaid
flowchart TD
    A[Navegador - Next.js e React]
    B[Servidor Node.js]
    C[Socket.IO]
    D[Supabase Auth e PostgreSQL]
    E[Groq]
    F[AssemblyAI]
    G[FFmpeg WebAssembly]
    H[IndexedDB]
    I[Outro participante]

    A --> B
    A --> D
    A --> G
    A --> H
    B --> C
    B --> D
    B --> E
    B --> F
    A -->|WebRTC P2P| I
    C -->|Sinalizacao| I
```

O servidor Node.js concentra a sinalizacao, a coordenacao
das salas e as integracoes externas.

O processamento de videos ocorre no navegador, reduzindo
a necessidade de infraestrutura dedicada para edicao.

## Seguranca

Melhorias implementadas na branch fix/connectai-quality:

- Atualizacao de dependencias.
- Validacao de identidade na conexao Socket.IO.
- Validacao de identificadores de salas.
- Isolamento da sinalizacao entre participantes.
- Verificacao da identidade do anfitriao.
- Validacao de payloads.
- Limites de tamanho de mensagens.
- Rate limiting por conexao e tipo de evento.
- Middleware de seguranca modularizado.
- Remocao de logs com conteudo de transcricoes.

## Evidencias de qualidade

| Indicador | Antes | Depois |
| --- | ---: | ---: |
| Vulnerabilidades npm | 19 | 0 |
| Erros ESLint | 8 | 0 |
| Avisos ESLint | 11 | 0 |
| Testes unitarios implementados | 0 | 20 |
| Testes de integracao implementados | 0 | 10 |

Os resultados representam as verificacoes realizadas
na branch de melhoria.

[Consultar execucao aprovada do GitHub Actions](https://github.com/dinhomendonca-spa/connect-ai/actions/runs/48208946788)

## Testes automatizados

O projeto utiliza o executor de testes nativo do Node.js.

- 20 testes unitarios do middleware de seguranca.
- 10 testes de integracao com conexoes Socket.IO reais.

Os testes de integracao utilizam um servidor isolado
com handlers de teste, sem consumir APIs externas.

```bash
npm test
```

## Executar localmente

Requisitos:

- Node.js 26, versao utilizada na integracao continua.
- npm.
- Projeto Supabase configurado.
- Credenciais dos servicos externos para recursos de IA.

```bash
git clone https://github.com/dinhomendonca-spa/connect-ai.git

cd connect-ai

git switch fix/connectai-quality

npm ci
```

Configure um arquivo .env.local com as variaveis
necessarias ao ambiente.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
GROQ_API_KEY=
ASSEMBLYAI_API_KEY=
```

```bash
npm run dev
```

## Verificacoes de qualidade

```bash
npx eslint . --max-warnings 0
npx next typegen
npx tsc --noEmit
node --check server.mjs
npm audit --audit-level=low
npm test
npm run build
```

A build utiliza Webpack para contornar uma incompatibilidade
de compilacao entre Turbopack e FFmpeg WebAssembly.

## Limites e pendencias

- Auditoria estrutural RLS realizada; testes de isolamento entre usuarios pendentes.
- Autorizacao persistente de acesso as reunioes pendente.
- Testes ponta a ponta de autenticacao pendentes.
- Validacao audiovisual entre redes distintas pendente.
- Infraestrutura TURN dedicada nao configurada.
- Exportacao FFmpeg ainda requer validacao funcional.
- Rate limiting mantido em memoria por conexao.
- Estado das salas mantido em memoria no servidor.
- Integracoes de IA dependem de credenciais e disponibilidade
  dos respectivos provedores.

O projeto nao deve ser considerado integralmente
validado para producao.

## Demonstracao

Uma demonstracao independente dos servicos externos
sera disponibilizada para avaliacao do projeto.

## Autor

**Jadson Freire de Mendonca**

Bacharel em Sistemas de Informacao e desenvolvedor de
aplicacoes web full-stack.

- [GitHub](https://github.com/dinhomendonca-spa)
- [LinkedIn](https://www.linkedin.com/in/jadson-mendonca/)
- [Portfolio](https://portfolio-profissional-gold.vercel.app/)


## Auditoria PostgreSQL e Supabase

- 6 tabelas auditadas.
- 6 tabelas com Row Level Security habilitado.
- 36 verificacoes de privilegios efetivos aprovadas.
- Privilegios TRUNCATE, REFERENCES e TRIGGER removidos
  dos papeis anon e authenticated.
- Correcao aplicada no banco e registrada em migration SQL.
- Script de verificacao reproduzivel em tests/sql/privileges.sql.

A migration pressupoe a existencia do schema original.
O teste SQL deve ser executado em um banco configurado.

### Pendencias de seguranca

- Privacidade dos emails nos perfis.
- Restricao de alteracoes nas conexoes sociais.
- Integridade hierarquica das pastas.
- Testes de isolamento entre usuarios.
- Autorizacao persistente das salas de reuniao.

As verificacoes SQL sao independentes dos 30 testes
automatizados Node.js e ainda nao integram o GitHub Actions.


## Demonstracao publica funcional

- ConnectAI Meet: https://connect-ai-demo.vercel.app/
- ConnectAI Studio: https://connect-ai-demo.vercel.app/demo/studio/

A demonstracao foi publicada na Vercel como aplicacao
estatica independente do backend original.

### Validacao manual em producao

- Acesso anonimo sem cadastro.
- Compartilhamento de tela.
- Gravacao local e download WebM.
- Importacao e edicao de video no Studio.
- Exportacao MP4.

### Limitacoes da demonstracao

- Camera e microfone ainda nao validados.
- Participantes, chat, transcricao e IA simulados.
- Sem chamadas remotas entre usuarios.
- Sem dependencia do banco de dados original.
- Processamento audiovisual no navegador.

