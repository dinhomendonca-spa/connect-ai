# ConnectAI

Plataforma Full Stack de comunicação em tempo real com recursos de Inteligência Artificial.

> 🚧 Projeto em desenvolvimento.

O **ConnectAI** está sendo desenvolvido como um projeto de estudo e portfólio, com foco em tecnologias utilizadas no mercado de desenvolvimento Full Stack.

A proposta é construir uma plataforma onde usuários possam criar contas, participar de salas, trocar mensagens em tempo real, realizar chamadas de vídeo e utilizar recursos de Inteligência Artificial.


## Versão de desenvolvimento — evidências de qualidade

> Esta `README` descreve a versão atual da branch `main`, que é anterior ao trabalho de qualidade detalhado abaixo. As evidências a seguir foram verificadas na branch [`fix/connectai-quality`](https://github.com/dinhomendonca-spa/connect-ai/tree/fix/connectai-quality) e **não** significam que os testes e o código dessa branch já estejam na `main`. Para ver o trabalho completo, consulte a branch [`fix/connectai-quality`](https://github.com/dinhomendonca-spa/connect-ai/tree/fix/connectai-quality).

- 20 testes unitários aprovados;
- 10 testes de integração Socket.IO aprovados, com conexões Socket.IO reais;
- 30 testes automatizados no total;
- 36 verificações SQL aprovadas, com 6 tabelas com Row Level Security (RLS) habilitado;
- 0 vulnerabilidades npm na última execução (antes eram 19);
- Comunicação em tempo real com WebRTC e Socket.IO, e recursos de IA com Groq e AssemblyAI;
- Demonstração pública: https://connect-ai-demo.vercel.app/ — chamadas remotas entre usuários e IA real não estão disponíveis na demonstração.

As verificações SQL são independentes dos 30 testes automatizados Node.js e ainda não integram o GitHub Actions.


---

## 🎯 Objetivo do projeto

O projeto tem como objetivo praticar a construção de uma aplicação moderna desde o início, passando por frontend, backend, banco de dados, comunicação em tempo real, infraestrutura e deploy.

A aplicação será evoluída gradualmente, adicionando novas funcionalidades conforme cada tecnologia é estudada.

---

## ✅ Funcionalidades atuais

Atualmente o projeto possui:

- Página de login;
- Página de cadastro;
- Navegação entre as páginas;
- Componentes React reutilizáveis;
- Controle de formulários com estado;
- Validação de campos;
- Validação de formato de e-mail;
- Validação de confirmação de senha;
- Mensagens de erro específicas para cada campo;
- Interface responsiva utilizando Tailwind CSS.

---

## 🛠️ Tecnologias utilizadas atualmente

- Next.js
- React
- TypeScript
- Tailwind CSS
- ESLint
- Git
- GitHub

---

## 🗺️ Roadmap

O projeto será expandido com as seguintes tecnologias e funcionalidades:

### Frontend

- Dashboard do usuário;
- Perfil;
- Salas de reunião;
- Chat;
- Interface de videochamada;
- Histórico de reuniões.

### Backend

- Node.js;
- NestJS;
- APIs REST;
- Autenticação;
- Controle de usuários e permissões.

### Banco de dados

- PostgreSQL;
- Modelagem de usuários;
- Reuniões;
- Mensagens;
- Histórico.

### Tempo real

- WebSockets;
- Presença de usuários;
- Chat em tempo real;
- Redis;
- WebRTC;
- Áudio e vídeo em tempo real.

### Inteligência Artificial

- Integração com LLMs;
- Resumo de reuniões;
- Identificação de tópicos;
- Geração de tarefas e próximos passos.

### Infraestrutura

- Docker;
- Testes;
- Segurança;
- Logs;
- Deploy em nuvem.

---

## 📁 Estrutura atual

```text
src/
├── app/
│   ├── cadastro/
│   │   └── page.tsx
│   └── page.tsx
│
└── components/
    ├── FormField.tsx
    ├── LoginForm.tsx
    └── RegisterForm.tsx