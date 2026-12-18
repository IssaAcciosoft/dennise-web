import type { APIRoute } from 'astro';
import { SITE, PHONE, EMAIL, OFFICE, SOCIALS } from '~/data/site';
import { consultations, autogestion, immigration, firmServices, companies, planIncludes, formatAmount, CATALOG } from '~/lib/services';

/**
 * /llms.txt (llmstxt.org): resumen en texto de la web para asistentes de IA (ChatGPT, Claude,
 * Perplexity…), que lo leen cuando alguien les pregunta por el despacho o por estos servicios.
 * Se genera al compilar desde los mismos datos que la web (servicios.json, site.ts): precios y
 * servicios nunca se desfasan. Solo hechos ya publicados en la web; el NIE no va aquí.
 */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const abs = (path: string) => new URL(`${base}${path.replace(/^\//, '')}`, site).href;
  const eur = (n: number) => `${formatAmount(n)} €`;
  const iva = CATALOG.tax_included ? ' (IVA incluido)' : '';

  const asesorias = consultations
    .map((c) => {
      const prices = c.prices.map((p) => `${p.label.toLowerCase()} ${eur(p.amount)}`).join(', ');
      return `- ${c.name} · ${c.duration_label}${prices ? `: ${prices}${iva}` : ''}`;
    })
    .join('\n');
  const planes = autogestion.plans
    .map((p) => `- ${p.name}${p.amount !== null ? `: ${eur(p.amount)}${iva}, pago único` : ''}. Incluye: ${planIncludes(p).join('; ')}.`)
    .join('\n');
  const extranjeria = immigration.services.map((s) => `- ${s.name}: ${s.description}`).join('\n');
  const gestion = firmServices.services.map((s) => `- ${s.name}${s.description ? `: ${s.description}` : ''}`).join('\n');
  const names = companies.countries.map((c) => c.name);
  const paises = names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : names.join('');
  const redes = SOCIALS.map((s) => `- ${s.label}: ${s.href}`).join('\n');

  const body = `# ${SITE.firm}

> Despacho de ${SITE.name} en Madrid (${OFFICE.oneLine}). ${SITE.name} es abogada titulada en México y gestora administrativa colegiada en España (Ilustre Colegio Oficial de Gestores Administrativos de Madrid, n.º 4008). Extranjería y asesoría migratoria online y presencial, gestión administrativa, homologación de títulos, derecho internacional, derechos humanos y apertura de empresas en ${paises}.

- Web: ${abs('/')}
- Teléfono y WhatsApp: ${PHONE.display}
- Email: ${EMAIL.address}
- Despacho: ${OFFICE.oneLine}. Asesorías online (Zoom) y presenciales.
- Reservas y pagos online en ${abs('/servicios/#reservar')}

## Asesorías (reserva online)

${asesorias}

## Extranjería en España

${extranjeria}

## Gestión administrativa

${gestion}

## ${autogestion.name}

Para quien prefiere gestionar su trámite de extranjería con el apoyo del despacho. Planes de pago único por trámite:

${planes}

## Páginas

- [Servicios y precios](${abs('/servicios/')}): extranjería, gestión administrativa, asesorías y reservas.
- [Apertura de empresas](${abs(companies.path)}): ${paises}.
- [${autogestion.name}](${abs('/autogestion-dg/')}): planes y contratación.
- [Conóceme](${abs('/conoceme/')}): trayectoria de ${SITE.name}, equipo y partners.
- [Derechos humanos](${abs('/derechos-humanos/')})
- [Empoderando Voces](${abs('/empoderando-voces/')}): iniciativa de la que ${SITE.name} es cofundadora.
- [Contacto](${abs('/contacto/')})
- [Condiciones de contratación](${abs('/condiciones-contratacion/')})

## Redes sociales

${redes}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
