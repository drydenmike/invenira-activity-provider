# CyberRange & SOC Incident Response - Activity Provider (Inven!RA)

Activity Provider de Cibersegurança para a arquitetura Inven!RA, desenvolvido no âmbito da unidade curricular de **Arquitetura e Padrões de Software (2026/2027)** da Universidade Aberta.

## Infraestrutura
- **Plataforma:** Cloudflare Workers (Serverless Edge Runtime)
- **Domínio Ativo:** https://cyberrange-invenira.correia.cloud

## Endpoints dos Web Services (Inven!RA)
O serviço implementa os endpoints especificados pela arquitetura Inven!RA:
- **Registo Central:** `GET /api/register`
- **Página de Configuração (`config_url`):** `GET /config.html`
- **Parâmetros JSON (`json_params_url`):** `GET /api/json_params`
- **Deploy de Atividade (`user_url`):** `POST /api/deploy` (com suporte GET para teste)
- **Lista de Analíticas (`analytics_list_url`):** `GET /api/analytics_list`
- **Recolha de Analíticas (`analytics_url`):** `POST /api/analytics` (com suporte GET para teste)

## Padrão de Criação Adotado (Semanas 2-3)
Para responder aos requisitos pedagógicos de variabilidade de cenários de cibersegurança configurados pelo docente, foi implementado o padrão **Parameterized Factory Method** (Gamma et al., 1995):

- **Abstração (`IncidentScenario`):** Define o contrato comum e ciclo de vida dos incidentes (métodos `initialize`, `getExpectedIndicators`, `getAnalyticsSummary`, etc.).
- **Produtos Concretos:** Implementações especializadas para cada família de ameaça (`RansomwareScenario`, `BruteForceScenario`, `DataExfiltrationScenario`).
- **Fábrica (`ScenarioFactory`):** Centraliza a lógica de instanciação através de um registo extensível de tipos, desacoplando o orquestrador cliente das classes concretas e respeitando o princípio Aberto/Fechado (*Open/Closed Principle*).
- **Orquestração (`SessionOrchestrator`):** No endpoint de deploy (`/api/deploy`), o orquestrador delega na fábrica a criação do cenário correspondente ao parâmetro `tipo_ameaca`, associando a instância ao identificador anónimo `inveniraStdID`.

## Como Executar Localmente
Para testar e desenvolver com o Wrangler:
```bash
npm install
npx wrangler dev
