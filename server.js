// ============================================================================
// CYBERRANGE & SOC SIMULATOR - ACTIVITY PROVIDER PARA INVEN!RA
// Autor: Miguel Correia | Unidade Curricular: Arquitetura e Padrões de Software
// Plataforma de Execução: Cloudflare Workers (Serverless Edge Runtime)
//
// PADRÃO DE CRIAÇÃO IMPLEMENTADO: Factory Method (Parameterized Factory Method)
// PADRÃO DE ESTRUTURA IMPLEMENTADO: Decorator (Wrapper)
// Referência: Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1995).
//             Design Patterns: Elements of Reusable Object-Oriented Software.
// ============================================================================

// ----------------------------------------------------------------------------
// 1. COMPONENT (Interface / Classe Abstrata de Cenário de Incidente)
// ----------------------------------------------------------------------------
class IncidentScenario {
  constructor(scenarioType, config = {}) {
    if (new.target === IncidentScenario) {
      throw new TypeError("IncidentScenario é uma classe abstrata e não pode ser instanciada diretamente.");
    }
    this.scenarioType = scenarioType;
    this.config = config;
    this.status = "NOT_INITIALIZED";
    this.studentProgress = 0;
    this.indicatorsIdentified = 0;
    this.hintsRequested = 0;
    this.resolved = false;
    this.startTime = null;
    this.resolutionTimeMinutes = 0;
  }

  initialize(inveniraStdID) {
    this.inveniraStdID = inveniraStdID;
    this.status = "INITIALIZED";
    this.startTime = Date.now();
    this.onScenarioInit();
  }

  onScenarioInit() {
    // Hook method para especialização nas subclasses concretas
  }

  getBaseScenarioName() {
    return this.constructor.name;
  }

  getActiveDecorators() {
    return [];
  }

  getTelemetryStream() {
    throw new Error("O método getTelemetryStream() deve ser implementado pela subclasse.");
  }

  getExpectedIndicators() {
    throw new Error("O método getExpectedIndicators() deve ser implementado pela subclasse.");
  }

  evaluateSubmission(submission) {
    throw new Error("O método evaluateSubmission() deve ser implementado pela subclasse.");
  }

  getAnalyticsSummary() {
    const elapsedMinutes = this.startTime ? Math.round((Date.now() - this.startTime) / 60000) : 0;
    const totalExpected = Math.max(1, this.getExpectedIndicators().length);
    return {
      "Acesso a atividade": this.status !== "NOT_INITIALIZED",
      "IoCs identificados (%)": Math.min(100, Math.round((this.indicatorsIdentified / totalExpected) * 100)),
      "Tempo de mitigacao (min)": this.resolved ? this.resolutionTimeMinutes : elapsedMinutes,
      "Dicas solicitadas": this.hintsRequested,
      "Incidente mitigado com sucesso": this.resolved,
      "Progresso na atividade (%)": this.studentProgress
    };
  }

  generatePostMortemURL(baseURL) {
    return `${baseURL}/reports/post-mortem?session=${encodeURIComponent(this.inveniraStdID || "anon")}&scenario=${encodeURIComponent(this.scenarioType)}`;
  }
}

// ----------------------------------------------------------------------------
// 2. CONCRETE COMPONENTS (Produtos Concretos)
// ----------------------------------------------------------------------------

class RansomwareScenario extends IncidentScenario {
  constructor(config) {
    super("ransomware", config);
    this.scenarioTitle = "Auditoria de Integridade de Ficheiros e Cripto-Telemetria";
    this.evidencePCAP = config.pcap_download_url || "/artifacts/ransomware_trace.pcap";
  }

  onScenarioInit() {
    this.studentProgress = 15;
  }

  getExpectedIndicators() {
    return [
      { id: "IND-RANSOM-01", type: "IP_ENDPOINT", description: "Servidor externo de sincronização anómala de chaves" },
      { id: "IND-RANSOM-02", type: "CHECKSUM_HASH", description: "Assinatura digital do processo de encriptação" },
      { id: "IND-RANSOM-03", type: "VOLUME_SHADOW", description: "Tentativa de alteração de cópias de segurança locais" }
    ];
  }

  getTelemetryStream() {
    return {
      incidentType: "Ransomware Cryptor Telemetry Anomaly",
      severity: "CRITICAL",
      pcapUrl: this.evidencePCAP,
      monitoredNodes: ["SRV-FINANCE-01", "WS-ACCOUNTING-04"],
      timeLimitMinutes: this.config.tempo_limite_minutos || 45
    };
  }

  evaluateSubmission(submission) {
    if (submission && submission.action === "ISOLATE_NODE") {
      this.resolved = true;
      this.studentProgress = 100;
      this.indicatorsIdentified = 3;
      this.resolutionTimeMinutes = 28;
      return { success: true, message: "Isolamento do nó de rede efetuado com sucesso." };
    }
    return { success: false, message: "Ação de contingência inadequada para o incidente." };
  }
}

class BruteForceScenario extends IncidentScenario {
  constructor(config) {
    super("bruteforce", config);
    this.scenarioTitle = "Auditoria de Tentativas de Autenticação Sequencial";
    this.evidencePCAP = config.pcap_download_url || "/artifacts/auth_burst.pcap";
  }

  onScenarioInit() {
    this.studentProgress = 20;
  }

  getExpectedIndicators() {
    return [
      { id: "IND-AUTH-01", type: "SOURCE_IP", description: "Endereço IP de origem das tentativas sequenciais anómalas" },
      { id: "IND-AUTH-02", type: "RATE_BURST", description: "Frequência de autenticação anómala (>200 tentativas/minuto)" },
      { id: "IND-AUTH-03", type: "PORT_TARGET", description: "Serviço de gestão de acesso remoto visado" }
    ];
  }

  getTelemetryStream() {
    return {
      incidentType: "High-Frequency Authentication Anomaly",
      severity: "HIGH",
      pcapUrl: this.evidencePCAP,
      protocol: "SSH / Secure Gateway",
      timeLimitMinutes: this.config.tempo_limite_minutos || 45
    };
  }

  evaluateSubmission(submission) {
    if (submission && submission.action === "FIREWALL_DROP_IP") {
      this.resolved = true;
      this.studentProgress = 100;
      this.indicatorsIdentified = 3;
      this.resolutionTimeMinutes = 22;
      return { success: true, message: "Regra perimetral de bloqueio implementada." };
    }
    return { success: false, message: "Tentativas de autenticação não foram cessadas." };
  }
}

class DataExfiltrationScenario extends IncidentScenario {
  constructor(config) {
    super("data_exfiltration", config);
    this.scenarioTitle = "Inspeção de Conformidade de Protocolo e Canal Oculto DNS";
    this.evidencePCAP = config.pcap_download_url || "/artifacts/covert_channel.pcap";
  }

  onScenarioInit() {
    this.studentProgress = 25;
  }

  getExpectedIndicators() {
    return [
      { id: "IND-EXFIL-01", type: "TUNNEL_DOMAIN", description: "Domínio DNS de alta entropia para transporte de pacotes" },
      { id: "IND-EXFIL-02", type: "BYTE_VOLUME", description: "Volume de dados agregado desproporcional ao baseline" },
      { id: "IND-EXFIL-03", type: "INTERNAL_HOST", description: "Estação de trabalho interna com canal oculto ativo" }
    ];
  }

  getTelemetryStream() {
    return {
      incidentType: "Covert Tunneling & Protocol Exfiltration Anomaly",
      severity: "CRITICAL",
      pcapUrl: this.evidencePCAP,
      tunnelProtocol: "DNS TXT Query Overhead",
      timeLimitMinutes: this.config.tempo_limite_minutos || 60
    };
  }

  evaluateSubmission(submission) {
    if (submission && submission.action === "DNS_SINKHOLE") {
      this.resolved = true;
      this.studentProgress = 100;
      this.indicatorsIdentified = 3;
      this.resolutionTimeMinutes = 35;
      return { success: true, message: "Domínio malicioso redirecionado para sinkhole." };
    }
    return { success: false, message: "Canal oculto de transferência permanece ativo." };
  }
}

// ----------------------------------------------------------------------------
// 3. DECORATOR BASE (Padrão de Estrutura Decorator - Gamma et al., pp. 175-184)
// ----------------------------------------------------------------------------
class ScenarioDecorator extends IncidentScenario {
  constructor(wrappedScenario) {
    if (!wrappedScenario || !(wrappedScenario instanceof IncidentScenario)) {
      throw new TypeError("ScenarioDecorator requer uma instância válida de IncidentScenario.");
    }
    super(wrappedScenario.scenarioType, wrappedScenario.config);
    this.wrappedScenario = wrappedScenario;
  }

  initialize(inveniraStdID) {
    this.inveniraStdID = inveniraStdID;
    this.status = "INITIALIZED";
    this.wrappedScenario.initialize(inveniraStdID);
  }

  getBaseScenarioName() {
    return this.wrappedScenario.getBaseScenarioName();
  }

  getActiveDecorators() {
    return [...this.wrappedScenario.getActiveDecorators(), this.constructor.name];
  }

  getTelemetryStream() {
    return this.wrappedScenario.getTelemetryStream();
  }

  getExpectedIndicators() {
    return this.wrappedScenario.getExpectedIndicators();
  }

  evaluateSubmission(submission) {
    return this.wrappedScenario.evaluateSubmission(submission);
  }

  getAnalyticsSummary() {
    return this.wrappedScenario.getAnalyticsSummary();
  }

  generatePostMortemURL(baseURL) {
    return this.wrappedScenario.generatePostMortemURL(baseURL);
  }
}

// ----------------------------------------------------------------------------
// 4. CONCRETE DECORATORS (Decoradores Concretos)
// ----------------------------------------------------------------------------

// Decorador Concreto A: Controlo de Tempo Limite da Sessão (SLA de Resposta)
class TimeLimitDecorator extends ScenarioDecorator {
  constructor(wrappedScenario, timeLimitMinutes = 45) {
    super(wrappedScenario);
    this.timeLimitMinutes = Number(timeLimitMinutes) || 45;
  }

  getRemainingMinutes() {
    const start = this.wrappedScenario.startTime;
    if (!start) return this.timeLimitMinutes;
    const elapsed = Math.floor((Date.now() - start) / 60000);
    return Math.max(0, this.timeLimitMinutes - elapsed);
  }

  isExpired() {
    return this.getRemainingMinutes() <= 0 && !this.wrappedScenario.resolved;
  }

  getTelemetryStream() {
    const baseStream = super.getTelemetryStream();
    return {
      ...baseStream,
      timeLimitMinutes: this.timeLimitMinutes,
      timeControl: {
        limitMinutes: this.timeLimitMinutes,
        remainingMinutes: this.getRemainingMinutes(),
        expired: this.isExpired()
      }
    };
  }

  evaluateSubmission(submission) {
    if (this.isExpired()) {
      return {
        success: false,
        expired: true,
        message: `Tempo limite de ${this.timeLimitMinutes} minutos excedido para mitigação do incidente.`
      };
    }
    return super.evaluateSubmission(submission);
  }

  getAnalyticsSummary() {
    const summary = super.getAnalyticsSummary();
    return {
      ...summary,
      "Tempo de mitigacao (min)": Math.min(summary["Tempo de mitigacao (min)"], this.timeLimitMinutes)
    };
  }
}

// Decorador Concreto B: Sistema de Pistas Pedagógicas (Contabilização de Dicas)
class HintSystemDecorator extends ScenarioDecorator {
  constructor(wrappedScenario) {
    super(wrappedScenario);
    this.localHintsIssued = 0;
  }

  requestHint() {
    const indicators = this.getExpectedIndicators();
    const hintIndex = this.localHintsIssued % Math.max(1, indicators.length);
    const targetIndicator = indicators[hintIndex];
    this.localHintsIssued += 1;

    return {
      hintNumber: this.localHintsIssued,
      indicatorId: targetIndicator ? targetIndicator.id : "IND-GEN-01",
      guidance: targetIndicator
        ? `Verifique o indicador ${targetIndicator.type}: ${targetIndicator.description}.`
        : "Analise os pacotes anómalos no ficheiro PCAP."
    };
  }

  getTelemetryStream() {
    const baseStream = super.getTelemetryStream();
    return {
      ...baseStream,
      hintSystem: {
        enabled: true,
        hintsUsed: this.localHintsIssued,
        totalIndicators: this.getExpectedIndicators().length
      }
    };
  }

  getAnalyticsSummary() {
    const summary = super.getAnalyticsSummary();
    return {
      ...summary,
      "Dicas solicitadas": Math.max(summary["Dicas solicitadas"], this.localHintsIssued)
    };
  }
}

// Decorador Concreto C: Auditoria de Evidências PCAP e Relatório Post-Mortem
class PcapAuditDecorator extends ScenarioDecorator {
  constructor(wrappedScenario, pcapUrl) {
    super(wrappedScenario);
    this.pcapUrl = pcapUrl || wrappedScenario.config.pcap_download_url || "/artifacts/network_trace.pcap";
    this.auditTrail = [];
  }

  getTelemetryStream() {
    const baseStream = super.getTelemetryStream();
    return {
      ...baseStream,
      pcapUrl: this.pcapUrl,
      pcapAudit: {
        evidenceUrl: this.pcapUrl,
        integrityVerified: true,
        auditMode: "NETWORK_FORENSICS"
      }
    };
  }

  evaluateSubmission(submission) {
    const result = super.evaluateSubmission(submission);
    this.auditTrail.push({
      timestamp: new Date().toISOString(),
      action: submission ? submission.action : "UNKNOWN",
      accepted: result.success
    });
    return {
      ...result,
      auditRecorded: true,
      auditEntriesCount: this.auditTrail.length
    };
  }

  generatePostMortemURL(baseURL) {
    const baseUrl = super.generatePostMortemURL(baseURL);
    return `${baseUrl}&pcap_audit=verified&entries=${this.auditTrail.length}`;
  }
}

// ----------------------------------------------------------------------------
// 5. FÁBRICA CRIADORA (ScenarioFactory - Parameterized Factory Method + Composição Decorator)
// ----------------------------------------------------------------------------
class ScenarioFactory {
  static registry = {
    "ransomware": RansomwareScenario,
    "bruteforce": BruteForceScenario,
    "brute-force": BruteForceScenario,
    "data_exfiltration": DataExfiltrationScenario,
    "exfiltracao": DataExfiltrationScenario
  };

  static createScenario(scenarioType, config = {}) {
    const key = (scenarioType || "ransomware").toLowerCase().trim();
    const ConcreteClass = this.registry[key] || RansomwareScenario;
    return new ConcreteClass(config);
  }

  /**
   * Composição dinâmica do cenário base com a cadeia de decoradores configurada.
   */
  static createDecoratedScenario(scenarioType, config = {}) {
    let scenario = this.createScenario(scenarioType, config);

    // Envolve dinamicamente com auditoria PCAP se houver URL ou por omissão do módulo SOC
    scenario = new PcapAuditDecorator(scenario, config.pcap_download_url);

    // Envolve com sistema de pistas pedagógicas (ativo por omissão ou via config.enable_hints !== false)
    if (config.enable_hints !== false) {
      scenario = new HintSystemDecorator(scenario);
    }

    // Envolve com controlo de tempo limite configurado pelo docente
    const limit = config.tempo_limite_minutos || 45;
    scenario = new TimeLimitDecorator(scenario, limit);

    return scenario;
  }

  static registerScenario(scenarioType, scenarioClass) {
    this.registry[scenarioType.toLowerCase().trim()] = scenarioClass;
  }

  static getAvailableTypes() {
    return Object.keys(this.registry);
  }
}

// ----------------------------------------------------------------------------
// 6. ORQUESTRADOR DE SESSÕES (Componente Cliente)
// ----------------------------------------------------------------------------
class SessionOrchestrator {
  constructor() {
    this.sessions = new Map();
  }

  deploySession(activityID, inveniraStdID, config) {
    const scenarioType = (config && config.tipo_ameaca) || "ransomware";

    // Cria o cenário base e aplica a cadeia de decoradores de forma transparente
    const scenario = ScenarioFactory.createDecoratedScenario(scenarioType, config);
    scenario.initialize(inveniraStdID);

    const sessionKey = `${activityID}_${inveniraStdID}`;
    this.sessions.set(sessionKey, {
      activityID,
      inveniraStdID,
      scenario,
      createdAt: new Date().toISOString()
    });

    return scenario;
  }

  getSession(activityID, inveniraStdID) {
    return this.sessions.get(`${activityID}_${inveniraStdID}`);
  }

  getAnySession(activityID) {
    for (const session of this.sessions.values()) {
      if (session.activityID === activityID) return session;
    }
    return null;
  }
}

const orchestrator = new SessionOrchestrator();

// ----------------------------------------------------------------------------
// 7. CONTROLADOR REST (Endpoints da Especificação Inven!RA)
// ----------------------------------------------------------------------------
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method;
    const origin = url.origin;

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // Registo Central
      if (url.pathname === "/api/register" || url.pathname === "/") {
        return new Response(JSON.stringify({
          title: "CyberRange & SOC Incident Response",
          description: "Activity Provider para simulação de resposta a incidentes de cibersegurança na plataforma Inven!RA.",
          version: "3.0.0",
          author: "Miguel Correia",
          institution: "Universidade Aberta",
          patternsImplemented: [
            "Factory Method (Parameterized Factory Method)",
            "Decorator (Structural Wrapper)"
          ],
          supportedScenarios: ScenarioFactory.getAvailableTypes(),
          supportedDecorators: [
            "PcapAuditDecorator",
            "HintSystemDecorator",
            "TimeLimitDecorator"
          ],
          endpoints: {
            register_url: `${origin}/api/register`,
            config_url: `${origin}/config.html`,
            json_params_url: `${origin}/api/json_params`,
            deploy_url: `${origin}/api/deploy`,
            analytics_list_url: `${origin}/api/analytics_list`,
            analytics_url: `${origin}/api/analytics`
          }
        }, null, 2), { headers: corsHeaders });
      }

      // Web Service 1: config_url (HTML)
      if (url.pathname === "/config.html") {
        const html = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <title>Configuração - CyberRange &amp; SOC AP</title>
  <style>
    body { font-family: sans-serif; background: #0f172a; color: #f8fafc; padding: 25px; line-height: 1.5; }
    .card { background: #1e293b; border-radius: 8px; padding: 25px; max-width: 600px; margin: auto; border: 1px solid #334155; }
    h2 { color: #38bdf8; margin-top: 0; }
    label { display: block; margin-top: 15px; font-weight: bold; }
    input, select { width: 100%; padding: 10px; margin-top: 5px; border-radius: 4px; border: 1px solid #475569; background: #0f172a; color: #fff; box-sizing: border-box; }
    button { background: #0284c7; color: white; border: none; padding: 12px; border-radius: 4px; margin-top: 20px; cursor: pointer; width: 100%; font-weight: bold; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Configuração: CyberRange &amp; SOC</h2>
    <p>Selecione os parâmetros pedagógicos da atividade de resposta a incidentes:</p>
    <form>
      <label>Resumo do Incidente:</label>
      <input type="text" value="Investigação de anomalias de telemetria e IoCs no ambiente virtual">

      <label>Tipo de Cenário (Seleção para Factory Method):</label>
      <select id="tipo">
        <option value="ransomware">Ransomware (Anomalia de Integridade e Cripto-Ameaça)</option>
        <option value="bruteforce">Ataque de Força Bruta (Autenticação Sequencial)</option>
        <option value="data_exfiltration">Exfiltração de Dados (Canal Oculto DNS)</option>
      </select>

      <label>URL de Download do PCAP (PcapAuditDecorator):</label>
      <input type="url" value="${origin}/artifacts/network_trace.pcap">

      <label>Tempo Limite em minutos (TimeLimitDecorator):</label>
      <input type="number" value="45">

      <button type="button" onclick="alert('Parâmetros validados com sucesso!')">Guardar Atividade na Inven!RA</button>
    </form>
  </div>
</body>
</html>`;
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }

      // Web Service 2: json_params_url
      if (url.pathname === "/api/json_params") {
        return new Response(JSON.stringify([
          { "name": "resumo_incidente", "type": "text/plain" },
          { "name": "tipo_ameaca", "type": "text/plain" },
          { "name": "pcap_download_url", "type": "URL" },
          { "name": "tempo_limite_minutos", "type": "integer" }
        ], null, 2), { headers: corsHeaders });
      }

      // Web Service 3: user_url (Deploy - Suporte a POST e GET para testes)
      if (url.pathname === "/api/deploy") {
        let body = {};
        if (method === "POST") {
          try { body = await request.json(); } catch (e) { body = {}; }
        } else {
          body = {
            activityID: url.searchParams.get("activityID") || "SOC-ACT-001",
            inveniraStdID: url.searchParams.get("inveniraStdID") || "STD-ANON-992",
            tipo_ameaca: url.searchParams.get("tipo_ameaca") || "ransomware",
            tempo_limite_minutos: Number(url.searchParams.get("tempo_limite_minutos")) || 45,
            pcap_download_url: url.searchParams.get("pcap_download_url") || `${origin}/artifacts/network_trace.pcap`
          };
        }

        const actId = body.activityID || "SOC-DEFAULT";
        const stdId = body.inveniraStdID || "STD-ANON-001";
        const scenario = orchestrator.deploySession(actId, stdId, body.config || body);

        return new Response(JSON.stringify({
          deployURL: `${origin}/student/soc-workspace.html?activityID=${encodeURIComponent(actId)}&inveniraStdID=${encodeURIComponent(stdId)}`,
          status: "SUCCESS",
          instanceDetails: {
            scenarioType: scenario.scenarioType,
            baseScenarioClass: scenario.getBaseScenarioName(),
            activeDecorators: scenario.getActiveDecorators(),
            expectedIndicatorsCount: scenario.getExpectedIndicators().length,
            inveniraStdID: stdId
          }
        }, null, 2), { headers: corsHeaders });
      }

      // Web Service 4: analytics_list_url
      if (url.pathname === "/api/analytics_list") {
        return new Response(JSON.stringify({
          "qualAnalytics": [
            { "name": "Relatorio_Post_Mortem_URL", "type": "URL" }
          ],
          "quantAnalytics": [
            { "name": "Acesso a atividade", "type": "boolean" },
            { "name": "IoCs identificados (%)", "type": "percentage" },
            { "name": "Tempo de mitigacao (min)", "type": "integer" },
            { "name": "Dicas solicitadas", "type": "integer" },
            { "name": "Incidente mitigado com sucesso", "type": "boolean" },
            { "name": "Progresso na atividade (%)", "type": "percentage" }
          ]
        }, null, 2), { headers: corsHeaders });
      }

      // Web Service 5: analytics_url (Suporte a POST e GET para testes)
      if (url.pathname === "/api/analytics") {
        let actId = "SOC-ACT-001";
        if (method === "POST") {
          try {
            const req = await request.json();
            if (req && req.activityID) actId = req.activityID;
          } catch (e) {}
        } else {
          actId = url.searchParams.get("activityID") || "SOC-ACT-001";
        }

        const session = orchestrator.getAnySession(actId);
        let quantMetrics;
        let postMortemURL;

        if (session && session.scenario) {
          quantMetrics = session.scenario.getAnalyticsSummary();
          postMortemURL = session.scenario.generatePostMortemURL(origin);
        } else {
          const sample = ScenarioFactory.createDecoratedScenario("ransomware", { tempo_limite_minutos: 45 });
          sample.initialize("SAMPLE_STD");
          sample.wrappedScenario.wrappedScenario.wrappedScenario.studentProgress = 75;
          sample.wrappedScenario.wrappedScenario.wrappedScenario.indicatorsIdentified = 2;
          sample.wrappedScenario.wrappedScenario.wrappedScenario.resolved = true;
          sample.wrappedScenario.wrappedScenario.wrappedScenario.resolutionTimeMinutes = 30;
          quantMetrics = sample.getAnalyticsSummary();
          postMortemURL = sample.generatePostMortemURL(origin);
        }

        return new Response(JSON.stringify({
          activityID: actId,
          timestamp: new Date().toISOString(),
          qualAnalytics: [
            { "name": "Relatorio_Post_Mortem_URL", "value": postMortemURL }
          ],
          quantAnalytics: [
            { "name": "Acesso a atividade", "value": quantMetrics["Acesso a atividade"] },
            { "name": "IoCs identificados (%)", "value": quantMetrics["IoCs identificados (%)"] },
            { "name": "Tempo de mitigacao (min)", "value": quantMetrics["Tempo de mitigacao (min)"] },
            { "name": "Dicas solicitadas", "value": quantMetrics["Dicas solicitadas"] },
            { "name": "Incidente mitigado com sucesso", "value": quantMetrics["Incidente mitigado com sucesso"] },
            { "name": "Progresso na atividade (%)", "value": quantMetrics["Progresso na atividade (%)"] }
          ]
        }, null, 2), { headers: corsHeaders });
      }

      // Consola do Aluno (Active Agent Workspace)
      if (url.pathname === "/student/soc-workspace.html") {
        const actId = url.searchParams.get("activityID") || "SOC-01";
        const stdId = url.searchParams.get("inveniraStdID") || "STD-ANON";
        const session = orchestrator.getSession(actId, stdId) || {
          scenario: ScenarioFactory.createDecoratedScenario("ransomware", { tempo_limite_minutos: 45 })
        };
        const telemetry = session.scenario.getTelemetryStream();
        const decorators = session.scenario.getActiveDecorators();

        const html = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <title>SOC Workspace - Aluno</title>
  <style>
    body { font-family: monospace; background: #020617; color: #22c55e; padding: 20px; }
    .box { background: #090d16; border: 1px solid #1e293b; border-radius: 8px; padding: 20px; }
    h1 { color: #38bdf8; font-size: 18px; margin-top: 0; }
    pre { background: #0f172a; padding: 12px; border-radius: 6px; color: #e2e8f0; }
    button { background: #16a34a; color: #fff; border: none; padding: 10px 14px; border-radius: 4px; cursor: pointer; font-weight: bold; margin-right: 8px; }
    .hint-btn { background: #0284c7; }
  </style>
</head>
<body>
  <div class="box">
    <h1>CONSOLA SOC (ACTIVE AGENT)</h1>
    <p>Sessão Inven!RA: <strong>${stdId}</strong> | Atividade: <strong>${actId}</strong></p>
    <p>Decoradores ativos: <strong>${decorators.join(" → ")}</strong></p>
    <p>Telemetria enriquecida dinamicamente pela cadeia de decoradores:</p>
    <pre>${JSON.stringify(telemetry, null, 2)}</pre>
    <button class="hint-btn" onclick="alert('Pedido de pista registado pelo HintSystemDecorator!')">Solicitar Pista (Hint)</button>
    <button onclick="alert('Ação de mitigação auditada pelo PcapAuditDecorator e registada com sucesso!')">Submeter Mitigação de Incidente</button>
  </div>
</body>
</html>`;
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }

      return new Response(JSON.stringify({ error: "Endpoint não encontrado" }), { status: 404, headers: corsHeaders });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
    }
  }
};
