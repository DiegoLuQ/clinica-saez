import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminUser = process.env.ADMIN_INIT_USER?.trim() || "clinica";
  const adminPass = process.env.ADMIN_INIT_PASSWORD?.trim() || "saeZ123";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { username: adminUser },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPass, 12);
    await prisma.adminUser.create({
      data: {
        username: adminUser,
        passwordHash,
      },
    });
    console.log(`Usuario admin inicial '${adminUser}' creado.`);
  }

  const defaultServices = [
    {
      name: "Consulta Dermatológica Estándar",
      slug: "consulta-dermatologica-estandar",
      category: "clinica",
      icon: "🩺",
      description:
        "Evaluación médica integral de piel, cabello y uñas con diagnóstico clínico personalizado por el Dr. Cristian Sáez.",
      price: 45000,
      isStandardConsult: true,
      active: true,
      sortOrder: 1,
    },
    {
      name: "Manchas, quemaduras y cicatrices",
      slug: "manchas-quemaduras-cicatrices",
      category: "clinica",
      icon: "✦",
      description:
        "Diagnóstico dermatológico y terapias despigmentantes y regenerativas para unificar el tono y mejorar la textura cutánea.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 2,
    },
    {
      name: "Evaluación de lunares y quistes",
      slug: "evaluacion-lunares-quistes",
      category: "clinica",
      icon: "🔍",
      description:
        "Control dermatoscópico preventivo de lunares, lesiones pigmentadas y diagnóstico oportuno de quistes en la piel.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 3,
    },
    {
      name: "Tratamiento del acné y secuelas",
      slug: "tratamiento-acne-secuelas",
      category: "clinica",
      icon: "✧",
      description:
        "Abordaje médico integral para acné activo en adolescentes y adultos, junto a protocolos para atenuar marcas y cicatrices.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 4,
    },
    {
      name: "Alergias, dermatitis y hongos",
      slug: "alergias-dermatitis-hongos",
      category: "clinica",
      icon: "❋",
      description:
        "Tratamiento específico para dermatitis, alergias cutáneas, herpes y micosis en piel, uñas y pies.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 5,
    },
    {
      name: "Resección de verrugas y acrocordones",
      slug: "reseccion-verrugas-acrocordones",
      category: "procedimientos",
      icon: "❖",
      description:
        "Procedimiento ambulatorio seguro, preciso y con enfoque estético para lograr una cicatrización limpia.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 6,
    },
    {
      name: "Caída del cabello (Alopecia)",
      slug: "caida-del-cabello-alopecia",
      category: "clinica",
      icon: "✿",
      description:
        "Estudio capilar médico junto a mesoterapia capilar, plasma rico en plaquetas (PRP) y esquemas médicos para fortalecer el folículo.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 7,
    },
    {
      name: "Hollywood Peeling & Piel Solar",
      slug: "hollywood-peeling-piel-solar",
      category: "estetica",
      icon: "✨",
      description:
        "Renovación facial luminosa ideal para pieles expuestas al sol de Iquique, poros dilatados, textura irregular y fotoenvejecimiento.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 8,
    },
    {
      name: "Toxina Botulínica & Ácido Hialurónico",
      slug: "toxina-botulinica-acido-hialuronico",
      category: "estetica",
      icon: "◈",
      description:
        "Armonización facial médica para suavizar líneas de expresión, hidratar en profundidad y bioestimular colágeno con resultados naturales.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 9,
    },
    {
      name: "Medicina Estética Corporal",
      slug: "medicina-estetica-corporal",
      category: "corporal",
      icon: "✺",
      description:
        "Evaluación corporal médica enfocada en reducción de grasa localizada, celulitis y reafirmación con protocolos personalizados.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 10,
    },
    {
      name: "Ozonoterapia (Alianza Vida Ozono)",
      slug: "ozonoterapia-vida-ozono",
      category: "corporal",
      icon: "◎",
      description:
        "Terapia médica complementaria orientada al bienestar celular, recuperación tisular y apoyo integral en tratamientos estéticos y de salud.",
      price: null,
      isStandardConsult: false,
      active: true,
      sortOrder: 11,
    },
  ];

  for (const s of defaultServices) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
  }

  const defaultEmail =
    process.env.CLINIC_NOTIFY_EMAIL?.trim() || "contacto@clinicasaez.cl";
  await prisma.notificationEmail.upsert({
    where: { email: defaultEmail },
    update: {},
    create: {
      email: defaultEmail,
      label: "Correo principal Clínica Sáez",
      active: true,
    },
  });

  await prisma.scheduleConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      slotMinutes: 30,
      startTime: "09:00",
      endTime: "19:00",
      allowSaturday: true,
      saturdayStart: "09:00",
      saturdayEnd: "14:00",
    },
  });

  console.log("Servicios, correos y agenda inicial verificados.");
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
