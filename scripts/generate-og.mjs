import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const ogDir = path.resolve(rootDir, "public/og");

fs.mkdirSync(ogDir, { recursive: true });

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const OG_CARDS = [
  {
    file: "og-es.jpg",
    kicker: "PORTAFOLIO BILINGÜE · MEDELLÍN, COLOMBIA",
    title: "Mariangel Sierra Jaller",
    subtitle: "Ingeniera Industrial & de Sistemas · Gestión Financiera, ERP NetSuite, Python & Power BI",
  },
  {
    file: "og-en.jpg",
    kicker: "BILINGUAL PORTFOLIO · MEDELLÍN, COLOMBIA",
    title: "Mariangel Sierra Jaller",
    subtitle: "Industrial & Systems Engineering · Financial Operations, Oracle NetSuite, Python & Power BI",
  },
  {
    file: "og-es-admin.jpg",
    kicker: "PERFIL ADMINISTRATIVO & FINANCIERO",
    title: "Mariangel Sierra Jaller",
    subtitle: "Compras, Tesorería, Facturación Electrónica, Auditoría Interna & Oracle NetSuite",
  },
  {
    file: "og-es-tech.jpg",
    kicker: "PERFIL TECNOLOGÍA, DATOS & BI",
    title: "Mariangel Sierra Jaller",
    subtitle: "Pipelines ETL con Python & Pandas, SQL, Integración ERP NetSuite & Power BI (DAX)",
  },
  {
    file: "og-en-admin.jpg",
    kicker: "ADMINISTRATIVE & FINANCIAL PROFILE",
    title: "Mariangel Sierra Jaller",
    subtitle: "Procurement, Corporate Treasury, E-Invoicing, Internal Audit & Oracle NetSuite ERP",
  },
  {
    file: "og-en-tech.jpg",
    kicker: "DATA ANALYTICS, AUTOMATION & BI PROFILE",
    title: "Mariangel Sierra Jaller",
    subtitle: "Python & Pandas ETL Pipelines, SQL Modeling, NetSuite XML/JSON & Power BI",
  },
  {
    file: "og-project-netsuite-etl.jpg",
    kicker: "CASE STUDY · DATA ENGINEERING & ERP",
    title: "Pipeline ETL Oracle NetSuite -> BI",
    subtitle: "Extracción XML/JSON, limpieza automatizada con Python/Pandas y modelado SQL para Power BI",
  },
  {
    file: "og-project-financial-bi.jpg",
    kicker: "CASE STUDY · BUSINESS INTELLIGENCE",
    title: "Suite Ejecutiva Financiera en Power BI",
    subtitle: "Modelado estrella, métricas DAX y seguimiento presupuestal y operativo",
  },
  {
    file: "og-project-procurement-erp.jpg",
    kicker: "CASE STUDY · SUPPLY CHAIN & ERP",
    title: "Control de Compras e Inventarios ERP",
    subtitle: "Estandarización de requisiciones, facturación electrónica y KPIs de abastecimiento",
  },
  {
    file: "og-project-treasury-audit.jpg",
    kicker: "CASE STUDY · TREASURY & AUDIT",
    title: "Automatización de Tesorería y Conciliaciones",
    subtitle: "Trazabilidad documental, control de caja menor y conciliación bancaria asistida",
  },
  {
    file: "og-project-bioengineering.jpg",
    kicker: "PROJECT · BIOMEDICAL ENGINEERING (ITM)",
    title: "Gestión Tecnológica & Software Clínico",
    subtitle: "Convergencia de ingeniería biomédica, compras clínicas y analítica hospitalaria",
  },
  {
    file: "og-project-engineering-suite.jpg",
    kicker: "PROJECT · SOFTWARE ARCHITECTURE & CRISP-DM",
    title: "Arquitectura de Software & Optimización",
    subtitle: "Integraciones APIs/Zapier, bases de datos relacionales y mejora de procesos",
  },
];

function buildSvg({ kicker, title, subtitle }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0d0d0d"/>
  <rect x="56" y="56" width="1088" height="518" rx="28" fill="#161616" stroke="#2e2e2e" stroke-width="1.5"/>
  <path d="M56 500 C240 462, 410 478, 600 454 C780 432, 960 468, 1144 446" fill="none" stroke="#2e2e2e" stroke-width="1.5"/>
  <path d="M56 520 C270 494, 460 510, 680 486 C860 466, 1020 496, 1144 484" fill="none" stroke="#9dbdff" stroke-width="1.2" stroke-opacity="0.4"/>
  <rect x="96" y="108" width="6" height="36" rx="3" fill="#9dbdff"/>
  <text x="118" y="133" fill="#9dbdff" font-family="ui-monospace, Consolas, monospace" font-size="18" font-weight="600" letter-spacing="2.2">${escapeXml(kicker)}</text>
  <text x="96" y="254" fill="#f5f5f5" font-family="Georgia, serif" font-size="62">${escapeXml(title)}</text>
  <text x="96" y="330" fill="#cacaca" font-family="ui-sans-serif, system-ui, Arial, sans-serif" font-size="26">${escapeXml(subtitle.slice(0, 74))}</text>
  ${subtitle.length > 74 ? `<text x="96" y="370" fill="#cacaca" font-family="ui-sans-serif, system-ui, Arial, sans-serif" font-size="26">${escapeXml(subtitle.slice(74))}</text>` : ""}
  <line x1="96" y1="446" x2="296" y2="446" stroke="#f5f5f5" stroke-width="2"/>
  <text x="96" y="502" fill="#bababa" font-family="ui-monospace, Consolas, monospace" font-size="21">mariangelsierrajaller.github.io</text>
</svg>`;
}

async function main() {
  for (const card of OG_CARDS) {
    const svgBuffer = Buffer.from(buildSvg(card), "utf8");
    await sharp(svgBuffer)
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(path.resolve(ogDir, card.file));
  }
  console.log(`Generated ${OG_CARDS.length} OpenGraph cards in public/og/`);
}

await main();
