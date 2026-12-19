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
- **Deploy de Atividade (`user_url`):** `POST /api/deploy` (com suporte GET para testes em browser)
- **Lista de Analíticas (`analytics_list_url`):** `GET /api/analytics_list`
- **Recolha de Analíticas (`analytics_url`):** `POST /api/analytics` (com suporte GET para testes em browser)

## Padrões de Desenho Implementados

### 1. Padrão de Criação: Parameterized Factory Method (Semanas 2–3)
Para responder à variabilidade de cenários de cibersegurança configurados pelo docente (Gamma et al., 1995):
- **Abstração (`IncidentScenario`):** Contrato comum e ciclo de vida dos incidentes (`initialize`, `getExpectedIndicators`, `getAnalyticsSummary`, `evaluateSubmission`).
- **Produtos Concretos:** `RansomwareScenario`, `BruteForceScenario` e `DataExfiltrationScenario`.
- **Fábrica (`ScenarioFactory`):** Centraliza a instanciação através de um registo extensível, desacoplando o `SessionOrchestrator` das classes concretas.

### 2. Padrão de Estrutura: Decorator / Wrapper (Semana 5)
Para adicionar responsabilidades transversais e opcionais aos cenários em tempo de execução sem provocar explosão de subclasses por herança:
- **Decorador Base (`ScenarioDecorator`):** Envolve qualquer instância de `IncidentScenario`, mantendo a mesma interface pública e delegando chamadas ao componente encapsulado (*transparent enclosure*).
- **Decoradores Concretos:**
  - `TimeLimitDecorator`: aplica e monitoriza o tempo limite (`tempo_limite_minutos`), ajustando a avaliação e o indicador `Tempo de mitigacao (min)`.
  - `HintSystemDecorator`: gere pedidos de pistas pedagógicas durante a simulação, contabilizando o indicador `Dicas solicitadas`.
  - `PcapAuditDecorator`: enriquece a telemetria com a evidência de rede (`pcap_download_url`) e valida a submissão associada ao `Relatorio_Post_Mortem_URL`.

## Documentação e Modelação (`docs/`)
A pasta `docs/` contém os diagramas UML 2.5 e os relatórios técnicos das entregas:

### Padrão de Criação (Factory Method)
- `docs/diagrama_componentes_padrao_criacao.drawio.png` | `docs/diagrama_componentes_padrao_criacao.drawio`
- `docs/diagrama_sequencia_padrao_criacao.drawio.png` | `docs/diagrama_sequencia_padrao_criacao.drawio`
- `docs/relatorio_entrega_padrao_criacao_Miguel_Correia.pdf`

### Padrão de Estrutura (Decorator)
- `docs/diagrama_componentes_padrao_estrutura.drawio.png` | `docs/diagrama_componentes_padrao_estrutura.drawio`
- `docs/diagrama_sequencia_padrao_estrutura.drawio.png` | `docs/diagrama_sequencia_padrao_estrutura.drawio`
- `docs/relatorio_entrega_padrao_estrutura_Miguel_Correia.pdf`

## Como Executar Localmente
Para testar e desenvolver localmente através do Wrangler:
```bash
npm install
npx wrangler dev
```
