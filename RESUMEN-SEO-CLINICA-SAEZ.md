# Clínica Sáez — Dossier Técnico y de Contenido para Análisis SEO

Documento de referencia del proyecto web **`clinicasaez-web`** para auditoría SEO (revisión de `<title>`, `<meta description>`, `H1`, `H2`, estructura de URLs, intención de búsqueda local y datos estructurados).

---

## 1. Datos Generales de la Clínica

- **Nombre comercial:** Clínica Sáez
- **Especialista principal:** Dr. Cristian Sáez — Médico Dermatólogo & Medicina Estética
- **Afiliación / Respaldo mencionado:** Miembro **SOCHIMCE** (Sociedad Chilena de Medicina Estética)
- **Alianza clínica destacada:** Ozonoterapia en alianza con **Vida Ozono**
- **Dirección física:** Riquelme 776, oficina 303, Edificio Galeno, Iquique, Región de Tarapacá, Chile
- **Teléfono y WhatsApp:** `+56 9 3933 0916` (`https://wa.me/56939330916`)
- **Dominio objetivo:** `https://clinicasaez.cl`
- **Correos configurados:**
  - Remitente automático (`no-reply`): `no-reply@clinicasaez.cl`
  - Recepción de formularios (`contacto`): `contacto@clinicasaez.cl` (configurable desde `/cs-admin`)
- **Horario de atención configurado por defecto (editable en `/cs-admin → Agenda`):**
  - Lunes a Viernes: `09:00 – 19:00 hrs`
  - Sábado: `09:00 – 14:00 hrs` (habilitado/deshabilitable)
  - Domingo: cerrado
- **Público objetivo:** Adultos y adolescentes en **Iquique y Región de Tarapacá**, tanto para consultas de dermatología clínica como para procedimientos de medicina estética facial, corporal y capilar.
- **Tono e identidad de marca:** Médico, cálido, ético y elegante (sin prometer "resultados garantizados"; enfoque en diagnóstico clínico previo y resultados armónicos/naturales). Paleta: verde oliva profundo (`#162015`, `#243022`, `#384735`), dorado (`#C8A870`, `#DEC38D`) y crema (`#F7F5F0`).

---

## 2. Arquitectura Técnica del Sitio

- **Stack (`stack.md`):** Next.js 15 (App Router) + TypeScript + Route Handlers (`/api/*`) + Prisma + MySQL, pensado para **Business Web Hosting de Hostinger** (Node.js).
- **Módulos dinámicos conectados a MySQL:**
  1. **Catálogo de servicios y precios** (editable desde `/cs-admin`).
  2. **Sistema de reservas por bloques horarios** (`15`, `30`, `45` o `60` min configurables en `/cs-admin`), generación de código único (`CS-XXXXXX`), envío de 2 correos SMTP (`no-reply@clinicasaez.cl`) y confirmación por WhatsApp.
  3. **Módulo de Promociones en Home (`/`):** máximo 1 promoción activa a la vez, con imagen optimizada a WebP (`1200×900`, `4:3`), plantilla de WhatsApp y desaparición automática a las `00:00` de la fecha de término (zona horaria `America/Santiago`).
  4. **Panel privado `/cs-admin`:** protegido por JWT + `bcryptjs` (`robots: noindex, nofollow`, excluido de navegación pública).
- **Optimización multimedia:** Imágenes convertidas a `.webp` (`< 120 KB`), video de bienvenida optimizado separado para escritorio (`16:9`) y móvil (`9:16`), reproducción de Splash Screen 1 vez por sesión.

---

## 3. Inventario Actual de Páginas, `<title>`, `<meta description>`, `H1` y `H2`

*(Datos exactos implementados actualmente para que el agente SEO evalúe qué mantener o mejorar.)*

### 3.1. Layout global (`src/app/layout.tsx`) — Metadata base heredada
- **Title por defecto:** `Clínica Sáez | Dermatólogo y Medicina Estética en Iquique · Dr. Cristian Sáez` (77 caracteres)
- **Meta description por defecto:** `Clínica Sáez en Iquique: Dermatología clínica y Medicina Estética con el Dr. Cristian Sáez (Miembro SOCHIMCE). Tratamientos faciales, corporales, alopecia y cuidado de la piel en Edificio Galeno, Riquelme 776.` (214 caracteres)

### 3.2. Home — `/` (`src/app/page.tsx`)
- **Usa Title / Meta description del layout global.**
- **H1:** `Dermatología y Medicina Estética en Iquique`
- **H2 del Hero:** `Ciencia, tecnología y experiencia para una piel saludable, natural y en equilibrio.`
- **Otros H2 en Home:**
  - `Dr. Cristian Sáez · Dermatólogo` (`#especialista`)
  - `Consultas Dermatológicas & Estética` (`#tratamientos`)
  - `Dudas comunes sobre dermatología y estética en Iquique` (`#faq`)
  - `Te esperamos en Iquique` (`#contacto`)
- **Secciones presentes:** Hero editorial + 4 pilares (*Dermatología Clínica*, *Estética Facial*, *Estética Corporal*, *Rejuvenecimiento y Bienestar*), Marquesina de especialidades, Promoción dinámica (si hay vigente), Nuestro Especialista (con foto y contadores), Tratamientos destacados (primeros 8 de MySQL), FAQ acordeón (4 preguntas), Ubicación + Mapa + Horario + Formulario de reservas.

### 3.3. Servicios — `/servicios` (`src/app/servicios/page.tsx`)
- **Title:** `Tratamientos Dermatológicos y Medicina Estética en Iquique | Clínica Sáez` (74 caracteres)
- **Meta description:** `Catálogo de dermatología clínica y medicina estética en Iquique: consulta dermatológica estándar, manchas, acné, lunares, alopecia, Botox, ácido hialurónico, Hollywood Peeling y ozonoterapia.` (193 caracteres)
- **H1:** `Tratamientos Dermatológicos & Estética Médica`
- **H2 (quote banner):** `“Cada piel merece un diagnóstico preciso antes de cualquier tratamiento.”`
- **Funcionalidad:** Filtros por categoría (*Todos los tratamientos*, *Dermatología Clínica*, *Estética Facial*, *Corporal & Ozono*, *Procedimientos Menores*) + enlace por tarjeta a `/contacto?tratamiento=...`.

### 3.4. Quiénes Somos — `/quienes-somos` (`src/app/quienes-somos/page.tsx`)
- **Title:** `Dr. Cristian Sáez | Dermatólogo y Medicina Estética SOCHIMCE · Clínica Sáez Iquique` (83 caracteres)
- **Meta description:** `Conoce al Dr. Cristian Sáez, dermatólogo y miembro SOCHIMCE en Iquique. Dermatología clínica y medicina estética responsable en Edificio Galeno, Riquelme 776.` (157 caracteres)
- **H1:** `Conoce la esencia de Clínica Sáez`
- **H2:** `Dr. Cristian Sáez` y `Cuidado integral de la piel con criterio médico`

### 3.5. Experiencias — `/experiencias` (`src/app/experiencias/page.tsx`)
- **Title:** `Experiencias Reales y Resultados Clínicos en Iquique | Clínica Sáez` (67 caracteres)
- **Meta description:** `Conoce la experiencia de atención en Clínica Sáez, testimonios de pacientes y nuestro protocolo paso a paso con el Dr. Cristian Sáez en Iquique.` (146 caracteres)
- **H1:** `Experiencias Reales`
- **H2:** `Tu experiencia paso a paso` y `“La confianza nace de escuchar al paciente y trabajar con criterio médico.”`
- **Contenido:** Carrusel de testimonios verificables (editable/ampliable) + modal para compartir experiencia + recorrido en 4 pasos.

### 3.6. Guías Médicas — `/guias` (`src/app/guias/page.tsx`)
- **Title:** `Guías de Dermatología y Medicina Estética en Iquique | Clínica Sáez` (69 caracteres)
- **Meta description:** `Guías médicas sobre cuidado de la piel en el sol de Iquique, acné, alopecia, Hollywood Peeling, toxina botulínica y ozonoterapia por el Dr. Cristian Sáez.` (155 caracteres)
- **H1:** `Guías de Dermatología & Estética en Iquique`
- **H2:** `Explora nuestras guías`
- **Artículos actuales (con modal de lectura y CTA a `/contacto?tratamiento=...`):**
  1. *Cómo proteger tu piel del sol en Iquique* (Categoría: `Piel Solar`)
  2. *Acné: causas, tratamiento y cuidado de la piel* (Categoría: `Tratamientos`)
  3. *Caída del cabello: ¿cuándo consultar al dermatólogo?* (Categoría: `Cabello`)
  4. *Hollywood Peeling, Botox y Bioestimuladores* (Categoría: `Cuidado de la Piel`)
  5. *Evaluación corporal y Ozonoterapia médica* (Categoría: `Bienestar`)
  6. *Manchas, cicatrices y control preventivo de lunares* (Categoría: `Piel Solar`)

### 3.7. Contacto — `/contacto` (`src/app/contacto/page.tsx`)
- **Title:** `Contacto y Reserva de Hora en Iquique | Clínica Sáez · Dr. Cristian Sáez` (72 caracteres)
- **Meta description:** `Agenda tu evaluación o consulta dermatológica en Clínica Sáez con el Dr. Cristian Sáez. Riquelme 776, oficina 303, Edificio Galeno, Iquique.` (143 caracteres)
- **H1:** `Clínica Sáez Edificio Galeno, Iquique`
- **H2:** `Agenda tu evaluación` y `Información útil antes de tu visita`

---

## 4. Catálogo Actual de Servicios (Base MySQL)

1. **Consulta Dermatológica Estándar** (`clinica` · Precio estándar: `$45.000 CLP`) — Evaluación médica integral de piel, cabello y uñas con diagnóstico clínico personalizado por el Dr. Cristian Sáez.
2. **Manchas, quemaduras y cicatrices** (`clinica`) — Diagnóstico dermatológico y terapias despigmentantes y regenerativas para unificar el tono y mejorar la textura cutánea.
3. **Evaluación de lunares y quistes** (`clinica`) — Control dermatoscópico preventivo de lunares, lesiones pigmentadas y diagnóstico oportuno de quistes en la piel.
4. **Tratamiento del acné y secuelas** (`clinica`) — Abordaje médico integral para acné activo en adolescentes y adultos, junto a protocolos para atenuar marcas y cicatrices.
5. **Alergias, dermatitis y hongos** (`clinica`) — Tratamiento específico para dermatitis, alergias cutáneas, herpes y micosis en piel, uñas y pies.
6. **Resección de verrugas y acrocordones** (`procedimientos`) — Procedimiento ambulatorio seguro, preciso y con enfoque estético para lograr una cicatrización limpia.
7. **Caída del cabello (Alopecia)** (`clinica`) — Estudio capilar médico junto a mesoterapia capilar, plasma rico en plaquetas (PRP) y esquemas médicos para fortalecer el folículo.
8. **Hollywood Peeling & Piel Solar** (`estetica`) — Renovación facial luminosa ideal para pieles expuestas al sol de Iquique, poros dilatados, textura irregular y fotoenvejecimiento.
9. **Toxina Botulínica & Ácido Hialurónico** (`estetica`) — Armonización facial médica para suavizar líneas de expresión, hidratar en profundidad y bioestimular colágeno con resultados naturales.
10. **Medicina Estética Corporal** (`corporal`) — Evaluación corporal médica enfocada en reducción de grasa localizada, celulitis y reafirmación con protocolos personalizados.
11. **Ozonoterapia (Alianza Vida Ozono)** (`corporal`) — Terapia médica complementaria orientada al bienestar celular, recuperación tisular y apoyo integral en tratamientos estéticos y de salud.

---

## 5. Estado SEO Técnico Actual (para revisar en auditoría)

- **Schema.org JSON-LD en Home (`/`):** Incluye `MedicalBusiness` y `Physician` (`memberOf: SOCHIMCE`). *(Pendiente evaluar si agregar `FAQPage` JSON-LD en `/` y `/contacto`, y `MedicalWebPage` / `Article` en `/servicios` y `/guias` como en la versión estática previa).*
- **Open Graph / Canonical:** Actualmente solo están definidos `title`, `description` y `robots` en Next.js `Metadata`; conviene revisar si se agregan `metadataBase`, `alternates.canonical`, `openGraph` y `twitter` en cada ruta.
- **Sitemap (`public/sitemap.xml`):** Actualmente apunta a URLs con `.html` (`servicios.html`, `quienes-somos.html`, etc.) heredadas de la versión estática. **Recomendación:** actualizar `sitemap.xml` (o crear `src/app/sitemap.ts` y `src/app/robots.ts`) a las rutas reales sin `.html` (`/`, `/servicios`, `/quienes-somos`, `/experiencias`, `/guias`, `/contacto`) y bloquear `/cs-admin` y `/api/` en `robots`.
- **Longitudes de `<title>` y `<meta description>`:** Varios `<title>` superan los ~60 caracteres recomendados por Google y algunas `<meta description>` superan los ~155–160 caracteres (especialmente en Home y `/servicios`), por lo que conviene recortarlas y priorizar keywords locales al inicio.
