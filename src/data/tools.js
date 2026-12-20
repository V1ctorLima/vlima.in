// The tools the maps name, with a link to each one's own page. `kind` says what it is:
// an AWS service, an open-source project, or a commercial product. An AWS service shows its
// official architecture icon (src/data/aws-icons.js, same key as here); another tool with an
// `icon` shows its brand glyph (src/data/tool-icons.js); the rest show `mark`, a short
// monogram on a badge coloured by kind. These are examples of what usually plays a part,
// not recommendations, and the map stays vendor-neutral in what it teaches.
import { AWS_ICONS } from "./aws-icons.js"
import { ICONS } from "./tool-icons.js"

const aws = (name, mark, url) => ({ name, kind: "aws", mark, url })
const oss = (name, mark, url, icon) => ({ name, kind: "oss", mark, url, icon })
const vendor = (name, mark, url, icon) => ({ name, kind: "vendor", mark, url, icon })

export const TOOLS = {
  // AWS
  cloudtrail: aws("AWS CloudTrail", "CT", "https://aws.amazon.com/cloudtrail/"),
  config: aws("AWS Config", "CFG", "https://aws.amazon.com/config/"),
  vpcflow: aws("VPC Flow Logs", "VPC", "https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html"),
  waf: aws("AWS WAF", "WAF", "https://aws.amazon.com/waf/"),
  r53: aws("Route 53 Resolver query logs", "R53", "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-query-logs.html"),
  eks: aws("Amazon EKS", "EKS", "https://aws.amazon.com/eks/"),
  s3: aws("Amazon S3", "S3", "https://aws.amazon.com/s3/"),
  sqs: aws("Amazon SQS", "SQS", "https://aws.amazon.com/sqs/"),
  apigw: aws("Amazon API Gateway", "API", "https://aws.amazon.com/api-gateway/"),
  firehose: aws("Amazon Data Firehose", "FH", "https://aws.amazon.com/firehose/"),
  lambda: aws("AWS Lambda", "λ", "https://aws.amazon.com/lambda/"),
  scheduler: aws("EventBridge Scheduler", "EB", "https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html"),
  kinesis: aws("Kinesis Data Streams", "KDS", "https://aws.amazon.com/kinesis/data-streams/"),
  msk: aws("Amazon MSK", "MSK", "https://aws.amazon.com/msk/"),
  securitylake: aws("Amazon Security Lake", "SL", "https://aws.amazon.com/security-lake/"),
  dynamodb: aws("Amazon DynamoDB", "DDB", "https://aws.amazon.com/dynamodb/"),
  glue: aws("AWS Glue", "GLU", "https://aws.amazon.com/glue/"),
  objectlock: aws("S3 Object Lock", "OL", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html"),
  iam: aws("AWS IAM", "IAM", "https://aws.amazon.com/iam/"),
  lakeformation: aws("AWS Lake Formation", "LF", "https://aws.amazon.com/lake-formation/"),
  athena: aws("Amazon Athena", "ATH", "https://aws.amazon.com/athena/"),
  kms: aws("AWS KMS", "KMS", "https://aws.amazon.com/kms/"),
  privatelink: aws("AWS PrivateLink", "PL", "https://aws.amazon.com/privatelink/"),
  cloudwatch: aws("Amazon CloudWatch", "CW", "https://aws.amazon.com/cloudwatch/"),
  tiering: aws("S3 Intelligent-Tiering", "IT", "https://aws.amazon.com/s3/storage-classes/intelligent-tiering/"),
  guardduty: aws("Amazon GuardDuty", "GD", "https://aws.amazon.com/guardduty/"),
  opensearchad: aws("OpenSearch anomaly detection", "AD", "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/ad.html"),

  // Open source
  zeek: oss("Zeek", "ZK", "https://zeek.org/"),
  suricata: oss("Suricata", "SUR", "https://suricata.io/"),
  osquery: oss("osquery", "OQ", "https://www.osquery.io/"),
  wazuh: oss("Wazuh", "WZ", "https://wazuh.com/"),
  kubernetes: oss("Kubernetes audit logs", "K8s", "https://kubernetes.io/", "kubernetes"),
  otel: oss("OpenTelemetry", "OTel", "https://opentelemetry.io/", "opentelemetry"),
  otelcol: oss("OpenTelemetry Collector", "OTel", "https://opentelemetry.io/docs/collector/", "opentelemetry"),
  fluentbit: oss("Fluent Bit", "FB", "https://fluentbit.io/", "fluentbit"),
  vector: oss("Vector", "VEC", "https://vector.dev/"),
  kafka: oss("Apache Kafka", "KAF", "https://kafka.apache.org/", "apachekafka"),
  logstash: oss("Logstash", "LS", "https://www.elastic.co/logstash", "logstash"),
  ocsf: oss("OCSF schema", "OCSF", "https://schema.ocsf.io/"),
  ecs: oss("Elastic Common Schema", "ECS", "https://www.elastic.co/guide/en/ecs/current/index.html", "elastic"),
  misp: oss("MISP", "MISP", "https://www.misp-project.org/"),
  opencti: oss("OpenCTI", "CTI", "https://www.opencti.io/"),
  opensearch: oss("OpenSearch", "OS", "https://opensearch.org/", "opensearch"),
  iceberg: oss("Apache Iceberg", "ICE", "https://iceberg.apache.org/"),
  trino: oss("Trino", "TRI", "https://trino.io/", "trino"),
  grafana: oss("Grafana", "GRA", "https://grafana.com/", "grafana"),
  prometheus: oss("Prometheus", "PRO", "https://prometheus.io/", "prometheus"),
  ocsfvalidator: oss("ocsf-validator", "VAL", "https://pypi.org/project/ocsf-validator/"),
  gx: oss("Great Expectations", "GX", "https://greatexpectations.io/"),
  ism: oss("OpenSearch index state management", "ISM", "https://docs.opensearch.org/latest/im-plugin/ism/index/", "opensearch"),
  sigma: oss("Sigma", "Σ", "https://github.com/SigmaHQ/sigma"),
  yara: oss("YARA", "YARA", "https://virustotal.github.io/yara/"),
  eql: oss("Event Query Language", "EQL", "https://www.elastic.co/guide/en/elasticsearch/reference/current/eql.html", "elastic"),
  falco: oss("Falco", "FAL", "https://falco.org/", "falco"),
  jupyter: oss("Jupyter", "JUP", "https://jupyter.org/", "jupyter"),
  attack: oss("MITRE ATT&CK", "ATT", "https://attack.mitre.org/"),
  dettect: oss("DeTT&CT", "DTC", "https://github.com/rabobank-cdc/DeTTECT"),
  atomic: oss("Atomic Red Team", "ART", "https://github.com/redcanaryco/atomic-red-team"),
  stratus: oss("Stratus Red Team", "SRT", "https://github.com/DataDog/stratus-red-team"),
  pysigma: oss("pySigma", "pyΣ", "https://github.com/SigmaHQ/pySigma"),
  substation: oss("Substation", "SUB", "https://github.com/brexhq/substation"),
  tenzir: oss("Tenzir", "TNZ", "https://github.com/tenzir/tenzir"),
  matano: oss("Matano", "MAT", "https://github.com/matanolabs/matano"),
  actions: oss("GitHub Actions", "GHA", "https://github.com/features/actions", "githubactions"),

  // Commercial
  sysmon: vendor("Sysmon", "SYS", "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon"),
  okta: vendor("Okta System Log", "OKTA", "https://developer.okta.com/docs/reference/api/system-log/", "okta"),
  m365: vendor("Microsoft 365 audit (Management Activity API)", "M365", "https://learn.microsoft.com/en-us/office/office-365-management-api/office-365-management-activity-api-reference"),
  githubaudit: vendor("GitHub audit log", "GH", "https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization", "github"),
  splunkhec: vendor("Splunk HTTP Event Collector", "HEC", "https://docs.splunk.com/Documentation/Splunk/latest/Data/UsetheHTTPEventCollector", "splunk"),
  cribl: vendor("Cribl Stream", "CRB", "https://cribl.io/"),
  redpanda: vendor("Redpanda", "RP", "https://redpanda.com/"),
  maxmind: vendor("MaxMind GeoIP", "GEO", "https://www.maxmind.com/en/geoip-databases"),
  elasticsearch: vendor("Elasticsearch", "ES", "https://www.elastic.co/elasticsearch", "elasticsearch"),
  splunkrba: vendor("Splunk risk-based alerting", "RBA", "https://help.splunk.com/en/splunk-enterprise-security-8/user-guide/8.9/mission-control/analyze-risk-with-risk-based-alerting-in-splunk-enterprise-security", "splunk"),
  elasticrisk: vendor("Elastic entity risk scoring", "ERS", "https://www.elastic.co/docs/solutions/security/advanced-entity-analytics/entity-risk-scoring", "elastic"),
  peak: vendor("PEAK threat hunting framework", "PEAK", "https://www.splunk.com/en_us/blog/security/peak-threat-hunting-framework.html", "splunk"),
}

// A brand glyph ({ hex, path }) for a tool that has one, else null.
export const toolIcon = id => {
  const tool = TOOLS[id]
  return tool && tool.icon ? ICONS[tool.icon] : null
}
// The official AWS icon ({ viewBox, tile, body }) for an AWS service, else null.
export const awsIcon = id => (TOOLS[id] && TOOLS[id].kind === "aws" ? AWS_ICONS[id] || null : null)

// Detection-as-code repositories worth reading: rules kept in Git, reviewed, tested and
// shipped by CI. `kind` is what the repository holds.
const L = (en, pt) => ({ en, pt })
export const DAC_REPOS = [
  { id: "sigma", repo: "SigmaHQ/sigma", url: "https://github.com/SigmaHQ/sigma", kind: "rules",
    note: L("The generic rule format, and thousands of community rules that convert to any SIEM's query language.",
      "O formato genérico de regra, e milhares de regras da comunidade que convertem para a linguagem de qualquer SIEM.") },
  { id: "pysigma", repo: "SigmaHQ/pySigma", url: "https://github.com/SigmaHQ/pySigma", kind: "tooling",
    note: L("The library that turns Sigma rules into backend queries: the build step of a Sigma pipeline.",
      "A biblioteca que transforma regras Sigma em consultas de cada backend: o passo de build de uma pipeline Sigma.") },
  { id: "elastic", repo: "elastic/detection-rules", url: "https://github.com/elastic/detection-rules", kind: "rules",
    note: L("Elastic's rules in TOML, with unit tests, schema checks and a CLI to test and ship them: a full reference setup.",
      "As regras da Elastic em TOML, com testes, validação de schema e uma CLI para testar e publicar: uma referência completa.") },
  { id: "splunk", repo: "splunk/security_content", url: "https://github.com/splunk/security_content", kind: "rules",
    note: L("Splunk's detections, stories and the risk scores each rule adds: a good place to see risk-based alerting in code.",
      "As detecções do Splunk, as histórias e o risco que cada regra soma: bom lugar para ver risk-based alerting em código.") },
  { id: "sentinel", repo: "Azure/Azure-Sentinel", url: "https://github.com/Azure/Azure-Sentinel", kind: "rules",
    note: L("Microsoft Sentinel's KQL detections, hunting queries and parsers, organised by data source.",
      "As detecções em KQL do Microsoft Sentinel, consultas de hunting e parsers, organizadas por fonte.") },
  { id: "panther", repo: "panther-labs/panther-analysis", url: "https://github.com/panther-labs/panther-analysis", kind: "rules",
    note: L("Detections written as Python functions with test events beside them: detection as plain code.",
      "Detecções escritas como funções Python com eventos de teste ao lado: detecção como código de verdade.") },
  { id: "chronicle", repo: "chronicle/detection-rules", url: "https://github.com/chronicle/detection-rules", kind: "rules",
    note: L("Google SecOps community rules in YARA-L, including multi-event and risk-style rules.",
      "Regras da comunidade do Google SecOps em YARA-L, incluindo regras de vários eventos e de risco.") },
  { id: "falco", repo: "falcosecurity/rules", url: "https://github.com/falcosecurity/rules", kind: "rules",
    note: L("Runtime rules for containers and Kubernetes, versioned and released like software.",
      "Regras de runtime para containers e Kubernetes, versionadas e lançadas como software.") },
  { id: "signature-base", repo: "Neo23x0/signature-base", url: "https://github.com/Neo23x0/signature-base", kind: "rules",
    note: L("YARA rules and IOCs: pattern matching on files and memory.",
      "Regras YARA e IOCs: pattern matching em arquivos e memória.") },
  { id: "atomic", repo: "redcanaryco/atomic-red-team", url: "https://github.com/redcanaryco/atomic-red-team", kind: "testing",
    note: L("Small attack tests mapped to ATT&CK: run one, check that the rule fires.",
      "Pequenos testes de ataque mapeados no ATT&CK: rode um e veja se a regra dispara.") },
  { id: "stratus", repo: "DataDog/stratus-red-team", url: "https://github.com/DataDog/stratus-red-team", kind: "testing",
    note: L("The same idea for the cloud: real attack techniques against AWS, Azure, GCP and Kubernetes.",
      "A mesma ideia para a nuvem: técnicas reais de ataque contra AWS, Azure, GCP e Kubernetes.") },
  { id: "dettect", repo: "rabobank-cdc/DeTTECT", url: "https://github.com/rabobank-cdc/DeTTECT", kind: "coverage",
    note: L("Scores your data sources and detections against ATT&CK, so coverage gaps show up as a map.",
      "Pontua suas fontes de dados e detecções contra o ATT&CK, e as lacunas de cobertura viram um mapa.") },
]
