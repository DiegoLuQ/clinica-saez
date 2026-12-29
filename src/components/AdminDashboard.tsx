"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ImageCropModal from "./ImageCropModal";
import MediaLibraryModal from "./MediaLibraryModal";

interface AdminUser {
  id: number;
  username: string;
}

interface ServiceItem {
  id: number;
  name: string;
  category: string;
  icon: string;
  description: string;
  price: number | null;
  imageUrl?: string | null;
  imagePosition?: string | null;
  effectiveImageUrl?: string | null;
  hasImage?: boolean;
  seoTitle?: string | null;
  metaDescription?: string | null;
  isStandardConsult: boolean;
  isFeatured?: boolean;
  showPrice?: boolean;
  specialistId?: number | null;
  specialist?: { id: number; name: string; specialty: string } | null;
  active: boolean;
  sortOrder: number;
}

interface SpecialistItem {
  id: number;
  name: string;
  specialty: string;
  bio: string | null;
  email: string | null;
  whatsapp: string | null;
  imageUrl: string | null;
  active: boolean;
  sortOrder: number;
}

interface CategoryItem {
  id: number;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
  active: boolean;
}

interface PromotionItem {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  whatsappMessage: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

interface SubmissionItem {
  id: number;
  reservationCode: string | null;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  serviceName: string;
  quotedPrice: number | null;
  appointmentDate: string | null;
  appointmentTime: string | null;
  notes: string | null;
  status: "pendiente" | "confirmada" | "cancelada";
  createdAt: string;
}

interface ScheduleConfigItem {
  slotMinutes: 15 | 30 | 45 | 60;
  startTime: string;
  endTime: string;
  hasLunchBreak: boolean;
  lunchStart: string;
  lunchEnd: string;
  allowSaturday: boolean;
  saturdayStart: string;
  saturdayEnd: string;
}

interface NotificationEmailItem {
  id: number;
  email: string;
  label: string | null;
  active: boolean;
}

function formatClp(amount: number | null): string {
  if (amount === null) return "—";
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AdminDashboard({
  initialUser,
}: {
  initialUser: AdminUser | null;
}) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [tab, setTab] = useState<
    "promociones" | "servicios" | "especialistas" | "registros" | "agenda" | "correos" | "clave"
  >("promociones");

  // Login state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Data state
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [specialists, setSpecialists] = useState<SpecialistItem[]>([]);
  const [promotions, setPromotions] = useState<PromotionItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [schedule, setSchedule] = useState<ScheduleConfigItem>({
    slotMinutes: 30,
    startTime: "09:00",
    endTime: "19:00",
    hasLunchBreak: false,
    lunchStart: "13:00",
    lunchEnd: "14:00",
    allowSaturday: true,
    saturdayStart: "09:00",
    saturdayEnd: "14:00",
  });
  const [notificationEmails, setNotificationEmails] = useState<
    NotificationEmailItem[]
  >([]);
  const [newNotifyEmail, setNewNotifyEmail] = useState("");
  const [newNotifyLabel, setNewNotifyLabel] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // New/Edit Promotion form
  const [editingPromoId, setEditingPromoId] = useState<number | null>(null);
  const [promoTitle, setPromoTitle] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [promoImg, setPromoImg] = useState("/imgs/webp/fondo-inicio-saez.webp");
  const [promoWa, setPromoWa] = useState(
    "Hola Clínica Sáez, quiero consultar por la promoción vigente."
  );
  const [promoStart, setPromoStart] = useState("");
  const [promoEnd, setPromoEnd] = useState("");
  const [promoActive, setPromoActive] = useState(true);
  const [uploadingImg, setUploadingImg] = useState(false);

  // New / Edit Service form & Modal
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [svcName, setSvcName] = useState("");
  const [svcCategory, setSvcCategory] = useState("clinica");
  const [svcDesc, setSvcDesc] = useState("");
  const [svcPrice, setSvcPrice] = useState("");
  const [svcShowPrice, setSvcShowPrice] = useState(true);
  const [svcIsFeatured, setSvcIsFeatured] = useState(false);
  const [svcSpecialistId, setSvcSpecialistId] = useState<string>("");
  const [svcImageUrl, setSvcImageUrl] = useState("");
  const [svcImagePosition, setSvcImagePosition] = useState("50% 25%");
  const [svcMetaDesc, setSvcMetaDesc] = useState("");
  const [uploadingSvcImg, setUploadingSvcImg] = useState(false);

  // Edit / JSON / Categories Modals (json-copy-paste-crud)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [editModalTab, setEditModalTab] = useState<"form" | "ficha" | "json">("form");
  const [jsonModalMode, setJsonModalMode] = useState<"paste" | "template" | null>(null);
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [templateCatSlug, setTemplateCatSlug] = useState("clinica");

  // Ficha de Procedimiento (Inputs visuales del JSON)
  const [svcSeoTitle, setSvcSeoTitle] = useState("");
  const [svcHighlightsText, setSvcHighlightsText] = useState("");
  const [svcPriceOptions, setSvcPriceOptions] = useState<
    Array<{ label: string; price: string }>
  >([]);
  const [svcOverview, setSvcOverview] = useState("");
  const [svcAudience, setSvcAudience] = useState("");
  const [svcDuration, setSvcDuration] = useState("");
  const [svcSessions, setSvcSessions] = useState("");
  const [svcSteps, setSvcSteps] = useState<Array<{ title: string; detail: string }>>([]);
  const [svcAftercareText, setSvcAftercareText] = useState("");
  const [svcFaqs, setSvcFaqs] = useState<Array<{ question: string; answer: string }>>([]);

  // Category create/edit form
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImageUrl, setCatImageUrl] = useState("");
  const [catSortOrder, setCatSortOrder] = useState("0");
  const [uploadingCatImg, setUploadingCatImg] = useState(false);
  const [cropCatFile, setCropCatFile] = useState<File | null>(null);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    null | "promo" | "service" | "category" | "specialist"
  >(null);

  // Specialist form
  const [editingSpecId, setEditingSpecId] = useState<number | null>(null);
  const [specName, setSpecName] = useState("");
  const [specSpecialty, setSpecSpecialty] = useState("");
  const [specBio, setSpecBio] = useState("");
  const [specEmail, setSpecEmail] = useState("");
  const [specWhatsapp, setSpecWhatsapp] = useState("");
  const [specImageUrl, setSpecImageUrl] = useState("");
  const [uploadingSpecImg, setUploadingSpecImg] = useState(false);

  // Services & Registros filters & pagination
  const [svcSearch, setSvcSearch] = useState("");
  const [svcFilterCat, setSvcFilterCat] = useState("todos");
  const [svcQuickFilter, setSvcQuickFilter] = useState<
    "todos" | "activos" | "ocultos" | "destacados" | "sin_imagen"
  >("todos");
  const [svcPage, setSvcPage] = useState(1);
  const SVC_PAGE_SIZE = 15;
  const [regSearch, setRegSearch] = useState("");
  const [regStatus, setRegStatus] = useState<"todos" | "pendiente" | "confirmada" | "cancelada">("todos");
  const [regDate, setRegDate] = useState("");
  const [regPage, setRegPage] = useState(1);
  const REG_PAGE_SIZE = 15;

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [sRes, catRes, specRes, pRes, cRes, eRes, schRes] = await Promise.all([
        fetch("/api/services?all=1"),
        fetch("/api/categories?all=1"),
        fetch("/api/specialists?all=1"),
        fetch("/api/promotions?all=1"),
        fetch("/api/contact"),
        fetch("/api/notification-emails"),
        fetch("/api/schedule"),
      ]);
      if (sRes.ok) {
        const d = await sRes.json();
        setServices(d.services || []);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories || []);
      }
      if (specRes.ok) {
        const d = await specRes.json();
        setSpecialists(d.specialists || []);
      }
      if (pRes.ok) {
        const d = await pRes.json();
        setPromotions(d.promotions || []);
      }
      if (cRes.ok) {
        const d = await cRes.json();
        setSubmissions(d.submissions || []);
      }
      if (eRes.ok) {
        const d = await eRes.json();
        setNotificationEmails(d.emails || []);
      }
      if (schRes.ok) {
        const d = await schRes.json();
        if (d.config) {
          setSchedule({
            hasLunchBreak: false,
            lunchStart: "13:00",
            lunchEnd: "14:00",
            ...d.config,
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const featuredCount = useMemo(
    () => services.filter((x) => x.isFeatured).length,
    [services]
  );

  const missingImageCount = useMemo(
    () => services.filter((x) => !x.hasImage && !x.imageUrl).length,
    [services]
  );

  const visiblePricesCount = useMemo(
    () => services.filter((x) => x.showPrice !== false).length,
    [services]
  );

  const activeServicesCount = useMemo(
    () => services.filter((x) => x.active).length,
    [services]
  );

  const hiddenServicesCount = useMemo(
    () => services.filter((x) => !x.active).length,
    [services]
  );

  const categoryNameBySlug = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) map[c.slug] = c.name;
    return map;
  }, [categories]);

  const filteredAdminServices = useMemo(() => {
    const q = svcSearch.trim().toLowerCase();
    return services.filter((s) => {
      if (svcFilterCat !== "todos" && s.category !== svcFilterCat) return false;
      if (svcQuickFilter === "destacados" && !s.isFeatured) return false;
      if (svcQuickFilter === "sin_imagen" && (s.hasImage || s.imageUrl)) return false;
      if (svcQuickFilter === "activos" && !s.active) return false;
      if (svcQuickFilter === "ocultos" && s.active) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        String(s.id) === q ||
        `#${s.id}` === q ||
        s.category.toLowerCase().includes(q) ||
        (categoryNameBySlug[s.category] || "").toLowerCase().includes(q) ||
        (s.specialist?.name || "").toLowerCase().includes(q)
      );
    });
  }, [services, svcSearch, svcFilterCat, svcQuickFilter, categoryNameBySlug]);

  const totalSvcPages = Math.max(
    1,
    Math.ceil(filteredAdminServices.length / SVC_PAGE_SIZE)
  );
  const safeSvcPage = Math.min(svcPage, totalSvcPages);
  const paginatedAdminServices = useMemo(() => {
    const start = (safeSvcPage - 1) * SVC_PAGE_SIZE;
    return filteredAdminServices.slice(start, start + SVC_PAGE_SIZE);
  }, [filteredAdminServices, safeSvcPage]);

  const filteredSubmissions = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return submissions.filter((item) => {
      if (regStatus !== "todos" && item.status !== regStatus) return false;
      if (regDate && item.appointmentDate !== regDate) return false;
      if (!q) return true;
      return (
        item.patientName.toLowerCase().includes(q) ||
        item.patientEmail.toLowerCase().includes(q) ||
        item.patientPhone.toLowerCase().includes(q) ||
        item.serviceName.toLowerCase().includes(q) ||
        (item.reservationCode || "").toLowerCase().includes(q)
      );
    });
  }, [submissions, regSearch, regStatus, regDate]);

  const totalRegPages = Math.max(1, Math.ceil(filteredSubmissions.length / REG_PAGE_SIZE));
  const safeRegPage = Math.min(regPage, totalRegPages);
  const paginatedSubmissions = useMemo(() => {
    const start = (safeRegPage - 1) * REG_PAGE_SIZE;
    return filteredSubmissions.slice(start, start + REG_PAGE_SIZE);
  }, [filteredSubmissions, safeRegPage]);

  useEffect(() => {
    if (user) {
      loadAll();
    }
  }, [user, loadAll]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Credenciales incorrectas.");
        return;
      }
      setUser(data.user);
      setPassword("");
    } catch {
      setLoginError("Error de conexión al iniciar sesión.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const handleUploadImage = async (file: File) => {
    setUploadingImg(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Error al subir imagen." });
        return;
      }
      setPromoImg(data.url);
      const kb = data.sizeBytes ? Math.round(data.sizeBytes / 1024) : null;
      setStatusMsg({
        type: "success",
        text: kb
          ? `Imagen comprimida y convertida a WebP (${kb} KB).`
          : "Imagen comprimida y convertida a WebP.",
      });
    } catch {
      setStatusMsg({ type: "error", text: "Error al subir la imagen." });
    } finally {
      setUploadingImg(false);
    }
  };

  const resetPromoForm = () => {
    setEditingPromoId(null);
    setPromoTitle("");
    setPromoDesc("");
    setPromoImg("/imgs/webp/fondo-inicio-saez.webp");
    setPromoWa("Hola Clínica Sáez, quiero consultar por la promoción vigente.");
    setPromoStart("");
    setPromoEnd("");
    setPromoActive(true);
  };

  const handleStartEditPromotion = (promo: PromotionItem) => {
    setEditingPromoId(promo.id);
    setPromoTitle(promo.title);
    setPromoDesc(promo.description);
    setPromoImg(promo.imageUrl);
    setPromoWa(promo.whatsappMessage);
    setPromoStart(promo.startDate.slice(0, 10));
    setPromoEnd(promo.endDate.slice(0, 10));
    setPromoActive(promo.isActive);
    setStatusMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyAiTemplate = () => {
    const lines = [
      "TIPO DE PROMOCION: ",
      "",
      "Necesito que redactes el contenido para una promoción de Clínica Sáez (dermatología y medicina estética en Iquique):",
      "1. Título atractivo de hasta 90 caracteres.",
      "2. Descripción acorde al título de hasta 400 caracteres.",
      "3. Plantilla de mensaje WhatsApp de hasta 300 caracteres.",
      "",
      "Crea una imagen promocional elegante para Clínica Sáez (dermatología y medicina estética). Tamaño: 1200x900 px (formato horizontal 4:3). Paleta de colores: verde oliva profundo (#162015, #243022, #384735), dorado elegante (#C8A870, #DEC38D) y crema cálido (#F7F5F0). Iluminación suave y estética médica de lujo, composición limpia sin exceso de texto.",
    ];

    if (promoTitle.trim() || promoDesc.trim() || promoWa.trim()) {
      lines.push("", "--- TEXTO ACTUAL DEL USUARIO (mejóralo respetando los límites) ---");
      if (promoTitle.trim()) lines.push(`Título actual: ${promoTitle.trim()}`);
      if (promoDesc.trim()) lines.push(`Descripción actual: ${promoDesc.trim()}`);
      if (promoWa.trim()) lines.push(`Plantilla WhatsApp actual: ${promoWa.trim()}`);
    }

    navigator.clipboard?.writeText(lines.join("\n"));
    setStatusMsg({
      type: "success",
      text: "Plantilla para IA copiada al portapapeles.",
    });
  };

  const handleSavePromotion = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const isEditing = editingPromoId !== null;
    const url = isEditing
      ? `/api/promotions/${editingPromoId}`
      : "/api/promotions";
    const res = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: promoTitle,
        description: promoDesc,
        imageUrl: promoImg,
        whatsappMessage: promoWa,
        startDate: promoStart,
        endDate: promoEnd,
        isActive: promoActive,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "Error al guardar promoción.",
      });
      return;
    }
    resetPromoForm();
    setStatusMsg({
      type: "success",
      text: isEditing
        ? "Promoción actualizada correctamente."
        : "Promoción guardada. Solo 1 promoción puede permanecer activa.",
    });
    await loadAll();
  };

  const handleTogglePromotion = async (promo: PromotionItem) => {
    setStatusMsg(null);
    const res = await fetch(`/api/promotions/${promo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !promo.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({ type: "error", text: data.error || "Error al actualizar." });
      return;
    }
    setStatusMsg({
      type: "success",
      text: !promo.isActive
        ? "Promoción activada (las demás se desactivaron automáticamente)."
        : "Promoción desactivada.",
    });
    await loadAll();
  };

  const handleSaveSchedule = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/schedule", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(schedule),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "No se pudo guardar la agenda.",
      });
      return;
    }
    setSchedule(data.config);
    setStatusMsg({
      type: "success",
      text: "Configuración de agenda actualizada.",
    });
  };

  const handleUpdateSubmissionStatus = async (
    id: number,
    status: "pendiente" | "confirmada" | "cancelada"
  ) => {
    setStatusMsg(null);
    const res = await fetch(`/api/contact/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "No se pudo actualizar el estado.",
      });
      return;
    }
    setStatusMsg({
      type: "success",
      text:
        status === "confirmada"
          ? "Hora confirmada. El bloque quedó ocupado en el formulario web."
          : status === "cancelada"
            ? "Reserva cancelada. El bloque quedó liberado."
            : "Reserva marcada como pendiente.",
    });
    await loadAll();
  };

  const handleAddNotificationEmail = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/notification-emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newNotifyEmail,
        label: newNotifyLabel,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "No se pudo agregar el correo.",
      });
      return;
    }
    setNewNotifyEmail("");
    setNewNotifyLabel("");
    setStatusMsg({ type: "success", text: "Correo destinatario agregado." });
    await loadAll();
  };

  const handleToggleNotificationEmail = async (item: NotificationEmailItem) => {
    await fetch(`/api/notification-emails/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !item.active }),
    });
    await loadAll();
  };

  const handleDeleteNotificationEmail = async (id: number) => {
    await fetch(`/api/notification-emails/${id}`, { method: "DELETE" });
    await loadAll();
  };

  const handleCopyEmails = (list: string[]) => {
    if (list.length === 0) return;
    navigator.clipboard?.writeText(list.join(", "));
    setStatusMsg({
      type: "success",
      text: `Copiado al portapapeles: ${list.join(", ")}`,
    });
  };

  const handleDeletePromotion = async (id: number) => {
    await fetch(`/api/promotions/${id}`, { method: "DELETE" });
    await loadAll();
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setEditModalOpen(false);
    setEditModalTab("form");
    setSvcName("");
    setSvcCategory("clinica");
    setSvcDesc("");
    setSvcPrice("");
    setSvcShowPrice(true);
    setSvcIsFeatured(false);
    setSvcSpecialistId("");
    setSvcImageUrl("");
    setSvcImagePosition("50% 25%");
    setSvcMetaDesc("");
    setSvcSeoTitle("");
    setSvcHighlightsText("");
    setSvcPriceOptions([]);
    setSvcOverview("");
    setSvcAudience("");
    setSvcDuration("");
    setSvcSessions("");
    setSvcSteps([]);
    setSvcAftercareText("");
    setSvcFaqs([]);
    setJsonText("");
    setJsonError(null);
  };

  const buildServiceTemplate = (catSlug: string) => {
    const catObj = categories.find((c) => c.slug === catSlug);
    return JSON.stringify(
      {
        _instrucciones:
          "Completa este JSON para crear un servicio con ficha de procedimiento completa. Deja sin 'id' para crear uno nuevo, o mantén 'id' para actualizar.",
        _limites: {
          name_y_slug: "2 a 180 caracteres (slug es opcional)",
          category: "2 a 50 caracteres (slug de una categoría existente)",
          icon: "1 a 16 caracteres",
          description: "5 a 2000 caracteres",
          price: "número entero >= 0 o null",
          priceOptions: "máximo 12 opciones (label 1-80 caracteres, price entero >= 0)",
          highlights: "máximo 20 puntos (1-240 caracteres c/u)",
          imageUrl: "máximo 500 caracteres o null",
          seoTitle: "máximo 180 caracteres o null",
          metaDescription: "máximo 320 caracteres o null",
          procedureDetails: {
            overview: "máx. 2000 caracteres",
            audience: "máx. 1000 caracteres",
            duration_y_sessions: "máx. 160 caracteres c/u",
            steps: "máximo 10 pasos (title 1-120, detail 1-500)",
            aftercare: "máximo 12 indicaciones (1-300 caracteres c/u)",
            faqs: "máximo 10 preguntas (question 2-240, answer 2-800)",
          },
        },
        _contexto: { categoria: catObj?.name || catSlug },
        name: "Nombre del Tratamiento",
        category: catSlug,
        icon: "✦",
        description: "Descripción clara del tratamiento para la tarjeta del catálogo.",
        price: 150000,
        priceOptions: [
          { label: "1 sesión", price: 150000 },
          { label: "3 sesiones", price: 390000 },
        ],
        highlights: [
          "Beneficio principal 1",
          "Beneficio principal 2",
          "Beneficio principal 3",
        ],
        imageUrl: null,
        seoTitle: "Tratamiento en Iquique | Clínica Sáez",
        metaDescription: "Descripción SEO corta para Google (máx. 160 caracteres).",
        showPrice: true,
        isFeatured: false,
        active: true,
        procedureDetails: {
          overview: "Explicación médica detallada de cómo funciona el procedimiento.",
          audience: "Pacientes ideales para este tratamiento.",
          duration: "30 a 45 minutos",
          sessions: "1 a 3 sesiones según evaluación",
          steps: [
            { title: "Evaluación médica", detail: "Valoración dermatológica previa." },
            { title: "Aplicación del tratamiento", detail: "Procedimiento ambulatorio seguro." },
            { title: "Control y cuidados", detail: "Indicaciones personalizadas post sesión." },
          ],
          aftercare: [
            "Usar protector solar FPS 50+",
            "Evitar exposición solar directa por 48 horas",
          ],
          faqs: [
            {
              question: "¿Es doloroso el procedimiento?",
              answer: "Se realiza con técnicas confortables y tolerancia óptima.",
            },
          ],
        },
      },
      null,
      2
    );
  };

  const handleStartEditService = async (svc: ServiceItem) => {
    setEditingServiceId(svc.id);
    setEditModalTab("form");
    setEditModalOpen(true);
    setSvcName(svc.name);
    setSvcCategory(svc.category);
    setSvcDesc(svc.description);
    setSvcPrice(svc.price !== null ? String(svc.price) : "");
    setSvcShowPrice(svc.showPrice !== false);
    setSvcIsFeatured(Boolean(svc.isFeatured));
    setSvcSpecialistId(svc.specialistId ? String(svc.specialistId) : "");
    setSvcImageUrl(svc.imageUrl || "");
    setSvcImagePosition(svc.imagePosition || "50% 25%");
    setSvcMetaDesc(svc.metaDescription || "");
    setJsonError(null);
    try {
      const res = await fetch(`/api/services/${svc.id}/export`);
      if (res.ok) {
        const data = await res.json();
        setJsonText(JSON.stringify(data, null, 2));
        setSvcSeoTitle(data.seoTitle || "");
        setSvcHighlightsText(
          Array.isArray(data.highlights) ? data.highlights.join("\n") : ""
        );
        setSvcPriceOptions(
          Array.isArray(data.priceOptions)
            ? data.priceOptions.map((o: { label?: string; price?: number }) => ({
                label: o.label || "",
                price: o.price !== undefined ? String(o.price) : "",
              }))
            : []
        );
        const pd = data.procedureDetails || {};
        setSvcOverview(pd.overview || "");
        setSvcAudience(pd.audience || "");
        setSvcDuration(pd.duration || "");
        setSvcSessions(pd.sessions || "");
        setSvcSteps(
          Array.isArray(pd.steps)
            ? pd.steps.map((st: { title?: string; detail?: string }) => ({
                title: st.title || "",
                detail: st.detail || "",
              }))
            : []
        );
        setSvcAftercareText(
          Array.isArray(pd.aftercare) ? pd.aftercare.join("\n") : ""
        );
        setSvcFaqs(
          Array.isArray(pd.faqs)
            ? pd.faqs.map((fq: { question?: string; answer?: string }) => ({
                question: fq.question || "",
                answer: fq.answer || "",
              }))
            : []
        );
      }
    } catch {
      // ignore
    }
  };

  const handleSaveProcedureDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingServiceId) return;
    setStatusMsg(null);

    const highlights = svcHighlightsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const priceOptions = svcPriceOptions
      .filter((o) => o.label.trim() && o.price.trim() !== "")
      .map((o) => ({ label: o.label.trim(), price: Math.max(0, Math.round(Number(o.price))) }));
    const aftercare = svcAftercareText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const steps = svcSteps
      .filter((s) => s.title.trim() && s.detail.trim())
      .map((s) => ({ title: s.title.trim(), detail: s.detail.trim() }));
    const faqs = svcFaqs
      .filter((f) => f.question.trim().length >= 2 && f.answer.trim().length >= 2)
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));

    const res = await fetch(`/api/services/${editingServiceId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seoTitle: svcSeoTitle.trim() || null,
        highlights,
        priceOptions,
        procedureDetails: {
          overview: svcOverview.trim() || null,
          audience: svcAudience.trim() || null,
          duration: svcDuration.trim() || null,
          sessions: svcSessions.trim() || null,
          steps,
          aftercare,
          faqs,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "No se pudo guardar la ficha del procedimiento.",
      });
      return;
    }
    resetServiceForm();
    setStatusMsg({
      type: "success",
      text: "Ficha de procedimiento actualizada.",
    });
    await loadAll();
  };

  const handleCopyServiceJson = async (svc: ServiceItem) => {
    try {
      const res = await fetch(`/api/services/${svc.id}/export`);
      if (!res.ok) return;
      const data = await res.json();
      const formatted = JSON.stringify(data, null, 2);
      try {
        await navigator.clipboard.writeText(formatted);
        setStatusMsg({
          type: "success",
          text: `JSON de "${svc.name}" (ID ${svc.id}) copiado al portapapeles.`,
        });
      } catch {
        setJsonText(formatted);
        setJsonError(null);
        setJsonModalMode("paste");
      }
    } catch {
      setStatusMsg({ type: "error", text: "No fue posible exportar el JSON." });
    }
  };

  const handleImportJsonSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setJsonError(null);
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch {
      setJsonError("El texto no es un JSON válido. Revisa comas, llaves o comillas.");
      return;
    }

    const res = await fetch("/api/services/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsedJson),
    });
    const data = await res.json();
    if (!res.ok) {
      setJsonError(data.error || "No se pudo importar el JSON.");
      return;
    }
    setJsonModalMode(null);
    setEditModalOpen(false);
    resetServiceForm();
    setStatusMsg({
      type: "success",
      text:
        data.mode === "updated"
          ? `Servicio "${data.service?.name}" actualizado desde JSON.`
          : `Servicio "${data.service?.name}" creado desde JSON.`,
    });
    await loadAll();
  };

  const handleUploadServiceImage = async (file: File) => {
    setUploadingSvcImg(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Error al subir imagen." });
        return;
      }
      setSvcImageUrl(data.url);
      const kb = data.sizeBytes ? Math.round(data.sizeBytes / 1024) : null;
      setStatusMsg({
        type: "success",
        text: kb
          ? `Imagen optimizada a WebP (${kb} KB).`
          : "Imagen optimizada a WebP.",
      });
    } catch {
      setStatusMsg({ type: "error", text: "Error al subir la imagen." });
    } finally {
      setUploadingSvcImg(false);
    }
  };

  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const parsedPrice = svcPrice.trim() ? Number(svcPrice) : null;
    const isEditing = editingServiceId !== null;
    const url = isEditing ? `/api/services/${editingServiceId}` : "/api/services";
    const res = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: svcName,
        category: svcCategory,
        description: svcDesc,
        price: parsedPrice,
        showPrice: svcShowPrice,
        isFeatured: svcIsFeatured,
        specialistId: svcSpecialistId ? Number(svcSpecialistId) : null,
        imageUrl: svcImageUrl.trim() || null,
        imagePosition: svcImagePosition || "50% 25%",
        metaDescription: svcMetaDesc.trim() || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || (isEditing ? "Error al actualizar servicio." : "Error al crear servicio."),
      });
      return;
    }
    resetServiceForm();
    setStatusMsg({
      type: "success",
      text: isEditing ? "Servicio actualizado." : "Servicio agregado.",
    });
    await loadAll();
  };

  const resetSpecForm = () => {
    setEditingSpecId(null);
    setSpecName("");
    setSpecSpecialty("");
    setSpecBio("");
    setSpecEmail("");
    setSpecWhatsapp("");
    setSpecImageUrl("");
  };

  const handleUploadSpecImage = async (file: File) => {
    setUploadingSpecImg(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Error al subir imagen." });
        return;
      }
      setSpecImageUrl(data.url);
      setStatusMsg({ type: "success", text: "Foto de especialista optimizada a WebP." });
    } catch {
      setStatusMsg({ type: "error", text: "Error al subir la imagen." });
    } finally {
      setUploadingSpecImg(false);
    }
  };

  const handleSaveSpecialist = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const isEditing = editingSpecId !== null;
    const url = isEditing ? `/api/specialists/${editingSpecId}` : "/api/specialists";
    const res = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: specName,
        specialty: specSpecialty,
        bio: specBio.trim() || null,
        email: specEmail.trim() || null,
        whatsapp: specWhatsapp.trim() || null,
        imageUrl: specImageUrl.trim() || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({ type: "error", text: data.error || "Error al guardar especialista." });
      return;
    }
    resetSpecForm();
    setStatusMsg({
      type: "success",
      text: isEditing ? "Especialista actualizado." : "Especialista creado.",
    });
    await loadAll();
  };

  const handleToggleSpecialist = async (spec: SpecialistItem) => {
    await fetch(`/api/specialists/${spec.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !spec.active }),
    });
    await loadAll();
  };

  const handleDeleteSpecialist = async (spec: SpecialistItem) => {
    const res = await fetch(`/api/specialists/${spec.id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg({ type: "success", text: `Especialista "${spec.name}" eliminado.` });
      await loadAll();
    }
  };

  const handleUpdateServicePrice = async (svc: ServiceItem, newPriceStr: string) => {
    const val = newPriceStr.trim() === "" ? null : Number(newPriceStr);
    if (val !== null && (Number.isNaN(val) || val < 0)) return;
    const res = await fetch(`/api/services/${svc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: val }),
    });
    if (res.ok) {
      setStatusMsg({ type: "success", text: `Precio actualizado para ${svc.name}.` });
      await loadAll();
    }
  };

  const handleToggleService = async (svc: ServiceItem) => {
    await fetch(`/api/services/${svc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !svc.active }),
    });
    await loadAll();
  };

  const handleToggleServicePrice = async (svc: ServiceItem) => {
    const nextVal = svc.showPrice === false;
    const res = await fetch(`/api/services/${svc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showPrice: nextVal }),
    });
    if (res.ok) {
      setStatusMsg({
        type: "success",
        text: `${svc.name}: precio ${nextVal ? "visible" : "oculto"} en la web.`,
      });
      await loadAll();
    }
  };

  const handleBulkPriceVisibility = async (showPrice: boolean) => {
    setStatusMsg(null);
    const res = await fetch("/api/services/bulk-price", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showPrice }),
    });
    if (res.ok) {
      setStatusMsg({
        type: "success",
        text: showPrice
          ? "Todos los precios quedaron visibles en la web."
          : "Se ocultaron todos los precios en la web.",
      });
      await loadAll();
    }
  };

  const handleToggleFeatured = async (svc: ServiceItem) => {
    setStatusMsg(null);
    const nextVal = !svc.isFeatured;
    const res = await fetch(`/api/services/${svc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: nextVal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "No se pudo actualizar destacado.",
      });
      return;
    }
    setStatusMsg({
      type: "success",
      text: nextVal
        ? `"${svc.name}" agregado a Tratamientos Destacados.`
        : `"${svc.name}" quitado de Tratamientos Destacados.`,
    });
    await loadAll();
  };

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatName("");
    setCatDesc("");
    setCatImageUrl("");
    setCatSortOrder("0");
  };

  const startEditCategory = (cat: CategoryItem) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description || "");
    setCatImageUrl(cat.imageUrl || "");
    setCatSortOrder(String(cat.sortOrder ?? 0));
  };

  const handleUploadCategoryImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setCropCatFile(file);
  };

  const uploadCroppedCategoryImage = async (croppedFile: File) => {
    setCropCatFile(null);
    setUploadingCatImg(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", croppedFile);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Error al subir imagen." });
      } else if (data.url) {
        setCatImageUrl(data.url);
        setStatusMsg({
          type: "success",
          text: "Imagen recortada (960×600) y optimizada a WebP.",
        });
      }
    } catch {
      setStatusMsg({ type: "error", text: "Error de conexión al subir imagen." });
    } finally {
      setUploadingCatImg(false);
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const parsedOrder = Number.parseInt(catSortOrder, 10);
    const payload = {
      name: catName.trim(),
      description: catDesc.trim() || null,
      imageUrl: catImageUrl.trim() || null,
      sortOrder: Number.isFinite(parsedOrder) && parsedOrder >= 0 ? parsedOrder : 0,
    };
    const isEditing = editingCatId !== null;
    const res = await fetch(
      isEditing ? `/api/categories/${editingCatId}` : "/api/categories",
      {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || (isEditing ? "Error al actualizar categoría." : "Error al crear categoría."),
      });
      return;
    }
    resetCategoryForm();
    setStatusMsg({
      type: "success",
      text: isEditing ? "Categoría actualizada." : "Categoría agregada.",
    });
    await loadAll();
  };

  const handleToggleCategory = async (cat: CategoryItem) => {
    await fetch(`/api/categories/${cat.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !cat.active }),
    });
    await loadAll();
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingCatId === cat.id) resetCategoryForm();
      setStatusMsg({ type: "success", text: `Categoría "${cat.name}" eliminada.` });
      await loadAll();
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (newPassword !== confirmPassword) {
      setStatusMsg({ type: "error", text: "Las contraseñas nuevas no coinciden." });
      return;
    }
    const res = await fetch("/api/auth/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg({ type: "error", text: data.error || "Error al cambiar clave." });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setStatusMsg({ type: "success", text: "Contraseña actualizada correctamente." });
  };

  if (!user) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "linear-gradient(145deg, #162015 0%, #243022 100%)",
          padding: "2rem 1rem",
        }}
      >
        <div
          style={{
            width: "min(100%, 420px)",
            background: "#f7f5f0",
            borderRadius: "22px",
            padding: "2.25rem",
            boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <img
              src="/imgs/webp/logo-rectangular-saez.webp"
              alt="Clínica Sáez"
              style={{ height: "58px", margin: "0 auto 0.75rem" }}
            />
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "2rem",
                color: "#243022",
              }}
            >
              Acceso cs-admin
            </h1>
            <p style={{ fontSize: "0.86rem", color: "#5b6659" }}>
              Administración de Clínica Sáez
            </p>
          </div>

          {loginError && <div className="form-alert error">{loginError}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="admin-user">Usuario</label>
              <input
                id="admin-user"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-pass">Contraseña</label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loginLoading}
            >
              {loginLoading ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <Link href="/" style={{ fontSize: "0.85rem", color: "#384735" }}>
              ← Volver al sitio web
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f0", color: "#243022" }}>
      <header
        style={{
          background: "#243022",
          color: "#f7f5f0",
          padding: "1rem 0",
          borderBottom: "1px solid rgba(200,168,112,0.3)",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <strong style={{ fontFamily: "var(--font-serif)", fontSize: "1.4rem" }}>
              cs-admin · Clínica Sáez
            </strong>
            <span style={{ display: "block", fontSize: "0.8rem", color: "#dec38d" }}>
              Sesión activa: {user.username}
            </span>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <Link href="/" className="btn btn-sm" style={{ background: "#384735", color: "#fff" }}>
              Ver sitio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm"
              style={{ background: "#c8a870", color: "#1f281d" }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: "2rem 0 4rem" }}>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginBottom: "1.5rem",
          }}
        >
          {(
            [
              ["promociones", "Promociones (Home)"],
              ["servicios", "Servicios & Consulta"],
              ["especialistas", `Especialistas (${specialists.length})`],
              ["registros", `Reservas (${submissions.length})`],
              ["agenda", "Agenda"],
              ["correos", `Correos (${notificationEmails.length})`],
              ["clave", "Cambiar Contraseña"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`filter-pill ${tab === key ? "active" : ""}`}
              onClick={() => {
                setTab(key);
                setStatusMsg(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div className={`form-alert ${statusMsg.type}`}>{statusMsg.text}</div>
        )}

        {tab === "promociones" && (
          <div style={{ display: "grid", gap: "2rem" }}>
            <section className="contact-form-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "0.35rem",
                }}
              >
                <h3 style={{ margin: 0 }}>
                  {editingPromoId !== null
                    ? "Editar Promoción"
                    : "Nueva Promoción"}
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={handleCopyAiTemplate}
                >
                  ✨ Copiar plantilla para IA
                </button>
              </div>
              <p className="form-sub">
                Solo puede haber 1 promoción activa. Desaparece automáticamente a las
                00:00 de la fecha de término.
              </p>
              <form onSubmit={handleSavePromotion}>
                <div className="form-group">
                  <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Título</span>
                    <small style={{ fontWeight: 400, color: "#5b6659" }}>
                      {promoTitle.length} / 180 caracteres
                    </small>
                  </label>
                  <input
                    type="text"
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    placeholder="Ej: Evaluación Facial de Verano"
                    maxLength={180}
                    required
                  />
                </div>
                <div className="form-group">
                  <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Descripción</span>
                    <small style={{ fontWeight: 400, color: "#5b6659" }}>
                      {promoDesc.length} / 400 caracteres
                    </small>
                  </label>
                  <textarea
                    rows={3}
                    value={promoDesc}
                    onChange={(e) => setPromoDesc(e.target.value)}
                    maxLength={400}
                    required
                  />
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Fecha inicio</label>
                    <input
                      type="date"
                      value={promoStart}
                      onChange={(e) => setPromoStart(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha término (desaparece a las 00:00)</label>
                    <input
                      type="date"
                      value={promoEnd}
                      onChange={(e) => setPromoEnd(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Subir imagen (JPG, PNG o WebP, máx 5 MB · se convierte a WebP)</label>
                  <div
                    style={{
                      background: "rgba(56, 71, 53, 0.06)",
                      border: "1px solid rgba(200, 168, 112, 0.55)",
                      borderRadius: "12px",
                      padding: "0.95rem 1.05rem",
                      marginBottom: "0.75rem",
                      fontSize: "0.85rem",
                      lineHeight: 1.55,
                      color: "#243022",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "0.5rem",
                        flexWrap: "wrap",
                        marginBottom: "0.45rem",
                      }}
                    >
                      <strong>
                        💡 Dile esto a tu agente de imagen para crear la imagen:
                      </strong>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        style={{ padding: "0.28rem 0.7rem", fontSize: "0.76rem" }}
                        onClick={() => {
                          const promptText =
                            "Crea una imagen promocional elegante para Clínica Sáez (dermatología y medicina estética). Tamaño: 1200x900 px (formato horizontal 4:3). Paleta de colores: verde oliva profundo (#162015, #243022, #384735), dorado elegante (#C8A870, #DEC38D) y crema cálido (#F7F5F0). Iluminación suave y estética médica de lujo, composición limpia sin exceso de texto.";
                          navigator.clipboard?.writeText(promptText);
                          setStatusMsg({
                            type: "success",
                            text: "Instrucciones copiadas al portapapeles.",
                          });
                        }}
                      >
                        Copiar instrucciones
                      </button>
                    </div>
                    <p style={{ margin: 0, color: "#4a5648" }}>
                      <strong>Tamaño:</strong> 1200 × 900 px (horizontal 4:3, WebP o JPG).
                      <br />
                      <strong>Paleta de colores:</strong> Verde oliva profundo (<code>#162015</code>,{" "}
                      <code>#243022</code>, <code>#384735</code>), dorado elegante (
                      <code>#C8A870</code>, <code>#DEC38D</code>) y crema cálido (
                      <code>#F7F5F0</code>).
                      <br />
                      <strong>Estilo:</strong> Estética médica dermatológica de lujo, iluminación cálida y composición limpia sin exceso de texto.
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadImage(f);
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => setMediaPickerTarget("promo")}
                    >
                      Biblioteca WebP
                    </button>
                  </div>
                  {uploadingImg && <small>Subiendo imagen...</small>}
                  <input
                    type="text"
                    value={promoImg}
                    onChange={(e) => setPromoImg(e.target.value)}
                    placeholder="URL de imagen"
                    maxLength={500}
                    style={{ marginTop: "0.5rem" }}
                    required
                  />
                  <small style={{ display: "block", textAlign: "right", color: "#5b6659", marginTop: "0.25rem" }}>
                    {promoImg.length} / 500 caracteres
                  </small>
                </div>
                <div className="form-group">
                  <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Plantilla de mensaje WhatsApp</span>
                    <small style={{ fontWeight: 400, color: "#5b6659" }}>
                      {promoWa.length} / 300 caracteres
                    </small>
                  </label>
                  <textarea
                    rows={2}
                    value={promoWa}
                    onChange={(e) => setPromoWa(e.target.value)}
                    maxLength={300}
                    required
                  />
                </div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "1rem",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={promoActive}
                    onChange={(e) => setPromoActive(e.target.checked)}
                  />
                  <span>Activar ahora (desactiva las demás automáticamente)</span>
                </label>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button type="submit" className="btn btn-primary">
                    {editingPromoId !== null
                      ? "Guardar cambios"
                      : "Guardar promoción"}
                  </button>
                  {editingPromoId !== null && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={resetPromoForm}
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="contact-form-card">
              <h3>Promociones guardadas</h3>
              {promotions.length === 0 ? (
                <p>Aún no hay promociones creadas.</p>
              ) : (
                <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
                  {promotions.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "1rem",
                        padding: "1rem",
                        borderRadius: "12px",
                        border: "1px solid rgba(56,71,53,0.18)",
                        background: p.isActive ? "#edf6ee" : "#fff",
                      }}
                    >
                      <div>
                        <strong>{p.title}</strong>{" "}
                        <span style={{ fontSize: "0.8rem", color: "#384735" }}>
                          ({p.isActive ? "ACTIVA" : "Inactiva"})
                        </span>
                        <div style={{ fontSize: "0.84rem", color: "#5b6659" }}>
                          {p.startDate.slice(0, 10)} → {p.endDate.slice(0, 10)}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleStartEditPromotion(p)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => handleTogglePromotion(p)}
                        >
                          {p.isActive ? "Desactivar" : "Activar (única)"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleDeletePromotion(p.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === "servicios" && (
          <div style={{ display: "grid", gap: "1.75rem" }}>
            <section className="contact-form-card admin-svc-panel">
              <div className="admin-svc-header">
                <div className="admin-svc-title-block">
                  <h3>Servicios y Precios</h3>
                  <p>
                    Administra el catálogo, visibilidad de precios, destacados y fichas médicas desde un solo lugar.
                  </p>
                </div>

                <div className="admin-svc-toolbar-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      resetServiceForm();
                      setEditModalTab("form");
                      setEditModalOpen(true);
                    }}
                  >
                    + Nuevo servicio
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => setCategoriesModalOpen(true)}
                  >
                    Categorías ({categories.length})
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      setJsonText("");
                      setJsonError(null);
                      setJsonModalMode("paste");
                    }}
                  >
                    Pegar JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      const firstCat = categories[0]?.slug || "clinica";
                      setTemplateCatSlug(firstCat);
                      setJsonText(buildServiceTemplate(firstCat));
                      setJsonError(null);
                      setJsonModalMode("template");
                    }}
                  >
                    Plantilla JSON
                  </button>
                </div>
              </div>

              <div className="admin-svc-kpis">
                <button
                  type="button"
                  className={`admin-kpi-card ${svcQuickFilter === "todos" ? "is-active" : ""}`}
                  onClick={() => {
                    setSvcQuickFilter("todos");
                    setSvcPage(1);
                  }}
                >
                  <span className="admin-kpi-label">Total servicios</span>
                  <strong className="admin-kpi-value">{services.length}</strong>
                  <span className="admin-kpi-hint">Ver catálogo completo</span>
                </button>

                <button
                  type="button"
                  className={`admin-kpi-card ${svcQuickFilter === "destacados" ? "is-active" : ""}`}
                  onClick={() => {
                    setSvcQuickFilter("destacados");
                    setSvcPage(1);
                  }}
                >
                  <span className="admin-kpi-label">★ Destacados Home</span>
                  <strong className="admin-kpi-value is-gold">{featuredCount} / 8</strong>
                  <span className="admin-kpi-hint">Visibles en portada</span>
                </button>

                <button
                  type="button"
                  className={`admin-kpi-card ${svcQuickFilter === "sin_imagen" ? "is-active" : ""}`}
                  onClick={() => {
                    setSvcQuickFilter("sin_imagen");
                    setSvcPage(1);
                  }}
                >
                  <span className="admin-kpi-label">Sin imagen</span>
                  <strong className={`admin-kpi-value ${missingImageCount > 0 ? "is-warn" : ""}`}>
                    {missingImageCount}
                  </strong>
                  <span className="admin-kpi-hint">Pendientes de foto 3:4</span>
                </button>

                <div className="admin-kpi-card is-static">
                  <span className="admin-kpi-label">Precios visibles</span>
                  <strong className="admin-kpi-value">
                    {visiblePricesCount} / {services.length}
                  </strong>
                  <div className="admin-kpi-inline-actions">
                    <button type="button" onClick={() => handleBulkPriceVisibility(true)}>
                      Mostrar todos
                    </button>
                    <span>·</span>
                    <button type="button" onClick={() => handleBulkPriceVisibility(false)}>
                      Ocultar todos
                    </button>
                  </div>
                </div>
              </div>

              <div className="admin-svc-filters">
                <input
                  type="search"
                  placeholder="Buscar por nombre, #ID o especialista..."
                  value={svcSearch}
                  onChange={(e) => {
                    setSvcSearch(e.target.value);
                    setSvcPage(1);
                  }}
                  className="admin-svc-search"
                />
                <select
                  value={svcFilterCat}
                  onChange={(e) => {
                    setSvcFilterCat(e.target.value);
                    setSvcPage(1);
                  }}
                  className="admin-svc-cat-select"
                >
                  <option value="todos">Todas las categorías ({services.length})</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="admin-svc-quick-pills" role="group" aria-label="Filtros rápidos">
                  {(
                    [
                      ["todos", "Todos"],
                      ["activos", `Activos (${activeServicesCount})`],
                      ["ocultos", `Ocultos (${hiddenServicesCount})`],
                      ["destacados", `Destacados (${featuredCount})`],
                      ["sin_imagen", `Sin imagen (${missingImageCount})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`admin-chip-filter ${svcQuickFilter === key ? "active" : ""}`}
                      onClick={() => {
                        setSvcQuickFilter(key);
                        setSvcPage(1);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredAdminServices.length === 0 ? (
                <div className="admin-svc-empty">
                  <p>No hay servicios que coincidan con los filtros seleccionados.</p>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      setSvcSearch("");
                      setSvcFilterCat("todos");
                      setSvcQuickFilter("todos");
                      setSvcPage(1);
                    }}
                  >
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                <>
                  <div className="admin-svc-table-wrap">
                    <table className="admin-svc-table">
                      <thead>
                        <tr>
                          <th>Servicio</th>
                          <th>Categoría</th>
                          <th>Precio (CLP)</th>
                          <th>Visibilidad</th>
                          <th style={{ textAlign: "right" }}>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedAdminServices.map((s) => {
                          const catLabel = categoryNameBySlug[s.category] || s.category;
                          const hasImg = Boolean(s.hasImage || s.imageUrl);
                          return (
                            <tr
                              key={s.id}
                              className={!s.active ? "is-inactive" : undefined}
                            >
                              <td>
                                <div className="admin-svc-cell-main">
                                  <div className="admin-svc-thumb" aria-hidden={!s.effectiveImageUrl && !s.imageUrl}>
                                    {s.imageUrl || s.effectiveImageUrl ? (
                                      <img
                                        src={s.imageUrl || s.effectiveImageUrl || ""}
                                        alt={s.name}
                                      />
                                    ) : (
                                      <span>{s.icon}</span>
                                    )}
                                  </div>
                                  <div className="admin-svc-cell-text">
                                    <div className="admin-svc-name-line">
                                      <strong>{s.name}</strong>
                                      {s.isStandardConsult && (
                                        <span className="admin-badge-gold">Estándar</span>
                                      )}
                                      {!hasImg && (
                                        <span className="admin-badge-warn">Sin imagen</span>
                                      )}
                                    </div>
                                    <span className="admin-svc-sub">
                                      #{s.id}
                                      {s.specialist ? ` · ${s.specialist.name}` : ""}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="admin-svc-cat-badge">{catLabel}</span>
                              </td>
                              <td>
                                <input
                                  type="number"
                                  defaultValue={s.price ?? ""}
                                  placeholder="—"
                                  className="admin-price-input"
                                  aria-label={`Precio de ${s.name}`}
                                  onBlur={(e) => handleUpdateServicePrice(s, e.target.value)}
                                />
                              </td>
                              <td>
                                <div className="admin-svc-toggles">
                                  <button
                                    type="button"
                                    className={`admin-toggle-chip ${s.isFeatured ? "is-featured" : ""}`}
                                    onClick={() => handleToggleFeatured(s)}
                                    title="Destacar en Home (máximo 8)"
                                  >
                                    {s.isFeatured ? "★ Dest." : "☆ Dest."}
                                  </button>
                                  <button
                                    type="button"
                                    className={`admin-toggle-chip ${s.showPrice !== false ? "is-on" : ""}`}
                                    onClick={() => handleToggleServicePrice(s)}
                                    title="Mostrar u ocultar precio en la web"
                                  >
                                    {s.showPrice !== false ? "$ Visible" : "$ Oculto"}
                                  </button>
                                  <button
                                    type="button"
                                    className={`admin-toggle-chip ${s.active ? "is-on" : "is-off"}`}
                                    onClick={() => handleToggleService(s)}
                                    title="Activar u ocultar servicio en la web"
                                  >
                                    {s.active ? "Activo" : "Oculto"}
                                  </button>
                                </div>
                              </td>
                              <td>
                                <div className="admin-svc-row-actions">
                                  <button
                                    type="button"
                                    className="admin-action-btn is-primary"
                                    onClick={() => handleStartEditService(s)}
                                  >
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-action-btn"
                                    onClick={() => handleCopyServiceJson(s)}
                                    title="Copiar JSON con ID"
                                  >
                                    JSON
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="admin-svc-pagination">
                    <span>
                      Mostrando {(safeSvcPage - 1) * SVC_PAGE_SIZE + 1}–
                      {Math.min(safeSvcPage * SVC_PAGE_SIZE, filteredAdminServices.length)} de{" "}
                      {filteredAdminServices.length} servicios
                    </span>
                    <div className="admin-svc-page-btns">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        disabled={safeSvcPage <= 1}
                        onClick={() => setSvcPage((p) => Math.max(1, p - 1))}
                      >
                        ← Anterior
                      </button>
                      <strong>
                        Página {safeSvcPage} de {totalSvcPages}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        disabled={safeSvcPage >= totalSvcPages}
                        onClick={() => setSvcPage((p) => Math.min(totalSvcPages, p + 1))}
                      >
                        Siguiente →
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {tab === "correos" && (
          <div style={{ display: "grid", gap: "2rem" }}>
            <section className="contact-form-card">
              <h3>Agregar correo receptor de formularios</h3>
              <p className="form-sub">
                Todos los correos activos recibirán una notificación cuando un paciente
                envíe el formulario web. Por defecto está{" "}
                <strong>contacto@clinicasaez.cl</strong>.
              </p>
              <form onSubmit={handleAddNotificationEmail}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Correo electrónico</label>
                    <input
                      type="email"
                      value={newNotifyEmail}
                      onChange={(e) => setNewNotifyEmail(e.target.value)}
                      placeholder="Ej: recepcion@clinicasaez.cl"
                      maxLength={180}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Etiqueta / Área (opcional)</label>
                    <input
                      type="text"
                      value={newNotifyLabel}
                      onChange={(e) => setNewNotifyLabel(e.target.value)}
                      placeholder="Ej: Recepción / Dr. Sáez"
                      maxLength={100}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  Agregar correo
                </button>
              </form>
            </section>

            <section className="contact-form-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "1rem",
                }}
              >
                <h3 style={{ margin: 0 }}>Correos configurados</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() =>
                    handleCopyEmails(
                      notificationEmails
                        .filter((e) => e.active)
                        .map((e) => e.email)
                    )
                  }
                >
                  📋 Copiar todos los activos
                </button>
              </div>
              {notificationEmails.length === 0 ? (
                <p>No hay correos configurados.</p>
              ) : (
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {notificationEmails.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "0.75rem",
                        padding: "0.9rem 1rem",
                        borderRadius: "12px",
                        border: "1px solid rgba(56,71,53,0.16)",
                        background: item.active ? "#edf6ee" : "#fff",
                      }}
                    >
                      <div>
                        <strong>{item.email}</strong>{" "}
                        <span style={{ fontSize: "0.8rem", color: "#384735" }}>
                          ({item.active ? "Activo" : "Pausado"})
                        </span>
                        {item.label && (
                          <div style={{ fontSize: "0.82rem", color: "#5b6659" }}>
                            {item.label}
                          </div>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleCopyEmails([item.email])}
                        >
                          Copiar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => handleToggleNotificationEmail(item)}
                        >
                          {item.active ? "Pausar" : "Activar"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleDeleteNotificationEmail(item.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === "agenda" && (
          <section className="contact-form-card" style={{ maxWidth: "640px" }}>
            <h3>Configuración de Agendamiento</h3>
            <p className="form-sub">
              Define la duración de cada bloque horario en el formulario web y los
              horarios de atención.
            </p>
            <form onSubmit={handleSaveSchedule}>
              <div className="form-group">
                <label>Intervalo entre horas</label>
                <select
                  value={schedule.slotMinutes}
                  onChange={(e) =>
                    setSchedule({
                      ...schedule,
                      slotMinutes: Number(e.target.value) as 15 | 30 | 45 | 60,
                    })
                  }
                >
                  <option value={15}>Cada 15 minutos</option>
                  <option value={30}>Cada 30 minutos</option>
                  <option value={45}>Cada 45 minutos</option>
                  <option value={60}>Cada 1 hora (60 min)</option>
                </select>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "1rem",
                }}
              >
                <div className="form-group">
                  <label>Inicio Lunes a Viernes</label>
                  <input
                    type="time"
                    value={schedule.startTime}
                    onChange={(e) =>
                      setSchedule({ ...schedule, startTime: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Término Lunes a Viernes</label>
                  <input
                    type="time"
                    value={schedule.endTime}
                    onChange={(e) =>
                      setSchedule({ ...schedule, endTime: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                <input
                  type="checkbox"
                  checked={schedule.hasLunchBreak}
                  onChange={(e) =>
                    setSchedule({ ...schedule, hasLunchBreak: e.target.checked })
                  }
                />
                <span>Habilitar horario de almuerzo (deshabilita esas horas en el formulario)</span>
              </label>

              {schedule.hasLunchBreak && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "1rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <div className="form-group">
                    <label>Inicio Almuerzo</label>
                    <input
                      type="time"
                      value={schedule.lunchStart}
                      onChange={(e) =>
                        setSchedule({ ...schedule, lunchStart: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Término Almuerzo</label>
                    <input
                      type="time"
                      value={schedule.lunchEnd}
                      onChange={(e) =>
                        setSchedule({ ...schedule, lunchEnd: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              )}

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                <input
                  type="checkbox"
                  checked={schedule.allowSaturday}
                  onChange={(e) =>
                    setSchedule({ ...schedule, allowSaturday: e.target.checked })
                  }
                />
                <span>Habilitar atención los días Sábado</span>
              </label>

              {schedule.allowSaturday && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Inicio Sábado</label>
                    <input
                      type="time"
                      value={schedule.saturdayStart}
                      onChange={(e) =>
                        setSchedule({
                          ...schedule,
                          saturdayStart: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Término Sábado</label>
                    <input
                      type="time"
                      value={schedule.saturdayEnd}
                      onChange={(e) =>
                        setSchedule({
                          ...schedule,
                          saturdayEnd: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary">
                Guardar configuración de agenda
              </button>
            </form>
          </section>
        )}

        {tab === "especialistas" && (
          <div style={{ display: "grid", gap: "2rem" }}>
            <section className="contact-form-card">
              <h3>Especialistas de la Clínica</h3>
              <p className="form-sub">
                Crea y administra los médicos o especialistas que se pueden asociar a cada servicio.
              </p>
              <div style={{ display: "grid", gap: "0.85rem", marginTop: "1rem" }}>
                {specialists.length === 0 ? (
                  <p>Aún no hay especialistas registrados.</p>
                ) : (
                  specialists.map((sp) => (
                    <div
                      key={sp.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "1rem",
                        padding: "0.9rem",
                        borderRadius: "12px",
                        border: "1px solid rgba(56,71,53,0.16)",
                        background: "#fff",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", maxWidth: "520px" }}>
                        {sp.imageUrl && (
                          <img
                            src={sp.imageUrl}
                            alt={sp.name}
                            style={{
                              width: "54px",
                              height: "54px",
                              borderRadius: "50%",
                              objectFit: "cover",
                              objectPosition: "center top",
                            }}
                          />
                        )}
                        <div>
                          <strong>
                            #{sp.id} · {sp.name}
                          </strong>
                          <div style={{ fontSize: "0.84rem", color: "#8b6a2f", fontWeight: 600 }}>
                            {sp.specialty}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#5b6659" }}>
                            {sp.whatsapp ? `WhatsApp: ${sp.whatsapp}` : "Sin WhatsApp"} ·{" "}
                            {sp.email || "Sin correo"} · {sp.active ? "Activo" : "Oculto"}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => {
                            setEditingSpecId(sp.id);
                            setSpecName(sp.name);
                            setSpecSpecialty(sp.specialty);
                            setSpecBio(sp.bio || "");
                            setSpecEmail(sp.email || "");
                            setSpecWhatsapp(sp.whatsapp || "");
                            setSpecImageUrl(sp.imageUrl || "");
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleToggleSpecialist(sp)}
                        >
                          {sp.active ? "Ocultar" : "Activar"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleDeleteSpecialist(sp)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="contact-form-card" style={{ maxWidth: "680px" }}>
              <h3>
                {editingSpecId !== null
                  ? `Editar especialista #${editingSpecId}`
                  : "Agregar nuevo especialista"}
              </h3>
              <form onSubmit={handleSaveSpecialist}>
                <div className="form-group">
                  <label>Nombre completo</label>
                  <input
                    type="text"
                    placeholder="Ej. Dr. Cristian Sáez"
                    value={specName}
                    onChange={(e) => setSpecName(e.target.value)}
                    minLength={2}
                    maxLength={150}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Especialidad</label>
                  <input
                    type="text"
                    placeholder="Ej. Dermatólogo & Medicina Estética"
                    value={specSpecialty}
                    onChange={(e) => setSpecSpecialty(e.target.value)}
                    minLength={2}
                    maxLength={150}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Descripción / Reseña profesional</label>
                  <textarea
                    rows={3}
                    placeholder="Breve trayectoria o enfoque clínico..."
                    value={specBio}
                    onChange={(e) => setSpecBio(e.target.value)}
                    maxLength={2000}
                  />
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Correo electrónico</label>
                    <input
                      type="email"
                      placeholder="doctor@clinicasaez.cl"
                      value={specEmail}
                      onChange={(e) => setSpecEmail(e.target.value)}
                      maxLength={180}
                    />
                  </div>
                  <div className="form-group">
                    <label>WhatsApp (con código país)</label>
                    <input
                      type="text"
                      placeholder="56972401305"
                      value={specWhatsapp}
                      onChange={(e) => setSpecWhatsapp(e.target.value)}
                      maxLength={40}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Subir foto (se optimiza a WebP) o pegar URL</label>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadSpecImage(f);
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => setMediaPickerTarget("specialist")}
                    >
                      Biblioteca WebP
                    </button>
                  </div>
                  {uploadingSpecImg && <small>Optimizando foto a WebP...</small>}
                  <input
                    type="text"
                    placeholder="/imgs/webp/dr-cristian-saez.webp o https://..."
                    value={specImageUrl}
                    onChange={(e) => setSpecImageUrl(e.target.value)}
                    maxLength={500}
                    style={{ marginTop: "0.5rem" }}
                  />
                </div>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button type="submit" className="btn btn-primary">
                    {editingSpecId !== null ? "Guardar cambios" : "Crear especialista"}
                  </button>
                  {editingSpecId !== null && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={resetSpecForm}
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </section>
          </div>
        )}

        {tab === "registros" && (
          <section className="contact-form-card">
            <h3>Reservas y Solicitudes recibidas</h3>
            <p className="form-sub">
              Solo las reservas <strong>Confirmadas</strong> bloquean esa fecha y
              hora en el selector del formulario público.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "0.75rem",
                marginTop: "1rem",
                marginBottom: "1rem",
              }}
            >
              <input
                type="search"
                placeholder="Buscar paciente, código, servicio..."
                value={regSearch}
                onChange={(e) => {
                  setRegSearch(e.target.value);
                  setRegPage(1);
                }}
                style={{ padding: "0.55rem 0.75rem" }}
              />
              <select
                value={regStatus}
                onChange={(e) => {
                  setRegStatus(e.target.value as typeof regStatus);
                  setRegPage(1);
                }}
                style={{ padding: "0.55rem 0.75rem" }}
              >
                <option value="todos">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="confirmada">Confirmada</option>
                <option value="cancelada">Cancelada</option>
              </select>
              <input
                type="date"
                value={regDate}
                onChange={(e) => {
                  setRegDate(e.target.value);
                  setRegPage(1);
                }}
                style={{ padding: "0.55rem 0.75rem" }}
              />
              {(regSearch || regStatus !== "todos" || regDate) && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => {
                    setRegSearch("");
                    setRegStatus("todos");
                    setRegDate("");
                    setRegPage(1);
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>

            {filteredSubmissions.length === 0 ? (
              <p>No hay registros que coincidan con los filtros.</p>
            ) : (
              <>
                <div style={{ overflowX: "auto", marginTop: "0.5rem" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ textAlign: "left", borderBottom: "1px solid #d5cfc2" }}>
                        <th style={{ padding: "0.6rem" }}>Código</th>
                        <th style={{ padding: "0.6rem" }}>Día / Hora</th>
                        <th style={{ padding: "0.6rem" }}>Paciente</th>
                        <th style={{ padding: "0.6rem" }}>Servicio</th>
                        <th style={{ padding: "0.6rem" }}>Estado</th>
                        <th style={{ padding: "0.6rem" }}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedSubmissions.map((item) => (
                      <tr key={item.id} style={{ borderBottom: "1px solid #ebe6dc" }}>
                        <td style={{ padding: "0.6rem", fontSize: "0.85rem" }}>
                          <strong>{item.reservationCode || `#${item.id}`}</strong>
                        </td>
                        <td style={{ padding: "0.6rem", fontSize: "0.85rem" }}>
                          {item.appointmentDate && item.appointmentTime ? (
                            <>
                              <strong>{item.appointmentDate}</strong>
                              <br />
                              {item.appointmentTime} hrs
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ padding: "0.6rem", fontSize: "0.85rem" }}>
                          <strong>{item.patientName}</strong>
                          <br />
                          {item.patientEmail}
                          <br />
                          {item.patientPhone}
                        </td>
                        <td style={{ padding: "0.6rem", fontSize: "0.85rem" }}>
                          {item.serviceName}
                          {item.quotedPrice !== null && (
                            <div style={{ color: "#5b6659" }}>
                              {formatClp(item.quotedPrice)}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "0.6rem", fontSize: "0.82rem" }}>
                          <span
                            style={{
                              padding: "3px 10px",
                              borderRadius: "99px",
                              fontWeight: 600,
                              background:
                                item.status === "confirmada"
                                  ? "#d9f0dd"
                                  : item.status === "cancelada"
                                    ? "#f8d7da"
                                    : "#fff3cd",
                              color:
                                item.status === "confirmada"
                                  ? "#1b5e20"
                                  : item.status === "cancelada"
                                    ? "#842029"
                                    : "#664d03",
                            }}
                          >
                            {item.status.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ padding: "0.6rem" }}>
                          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                            {item.status !== "confirmada" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                onClick={() =>
                                  handleUpdateSubmissionStatus(item.id, "confirmada")
                                }
                              >
                                Confirmar
                              </button>
                            )}
                            {item.status !== "cancelada" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline"
                                onClick={() =>
                                  handleUpdateSubmissionStatus(item.id, "cancelada")
                                }
                              >
                                Cancelar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginTop: "1rem",
                  paddingTop: "0.75rem",
                  borderTop: "1px solid #ebe6dc",
                }}
              >
                <span style={{ fontSize: "0.85rem", color: "#5b6659" }}>
                  Mostrando {(safeRegPage - 1) * REG_PAGE_SIZE + 1}–
                  {Math.min(safeRegPage * REG_PAGE_SIZE, filteredSubmissions.length)} de{" "}
                  {filteredSubmissions.length} registros (máx. 15 por página)
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    disabled={safeRegPage <= 1}
                    onClick={() => setRegPage((p) => Math.max(1, p - 1))}
                  >
                    ← Anterior
                  </button>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    Página {safeRegPage} de {totalRegPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    disabled={safeRegPage >= totalRegPages}
                    onClick={() => setRegPage((p) => Math.min(totalRegPages, p + 1))}
                  >
                    Siguiente →
                  </button>
                </div>
              </div>
              </>
            )}
          </section>
        )}

        {tab === "clave" && (
          <section className="contact-form-card" style={{ maxWidth: "520px" }}>
            <h3>Cambiar contraseña</h3>
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label>Contraseña actual</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Nueva contraseña (mínimo 6 caracteres)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <div className="form-group">
                <label>Confirmar nueva contraseña</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Actualizar contraseña
              </button>
            </form>
          </section>
        )}
      </main>

      {editModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editar servicio"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999,
            background: "rgba(24, 32, 22, 0.58)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) resetServiceForm();
          }}
        >
          <div
            style={{
              background: "#faf8f3",
              borderRadius: "20px",
              width: "min(740px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.75rem",
              boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
              border: "1px solid rgba(200,168,112,0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <h3 style={{ margin: 0 }}>
                {editingServiceId !== null
                  ? `Editar servicio #${editingServiceId}`
                  : "Agregar nuevo servicio"}
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={resetServiceForm}
              >
                Cerrar ×
              </button>
            </div>

            {editingServiceId !== null && (
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`btn btn-sm ${editModalTab === "form" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setEditModalTab("form")}
                >
                  Formulario rápido
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${editModalTab === "ficha" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setEditModalTab("ficha")}
                >
                  Ficha de Procedimiento (Inputs)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${editModalTab === "json" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setEditModalTab("json")}
                >
                  JSON completo (Copiar / Pegar con ID)
                </button>
              </div>
            )}

            {editModalTab === "form" ? (
              <form onSubmit={handleCreateService}>
                <div className="form-group">
                  <label>Nombre del servicio</label>
                  <input
                    type="text"
                    value={svcName}
                    onChange={(e) => setSvcName(e.target.value)}
                    maxLength={180}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <select
                    value={svcCategory}
                    onChange={(e) => setSvcCategory(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Especialista asignado</label>
                  <select
                    value={svcSpecialistId}
                    onChange={(e) => setSvcSpecialistId(e.target.value)}
                  >
                    <option value="">Sin especialista asignado</option>
                    {specialists.map((sp) => (
                      <option key={sp.id} value={String(sp.id)}>
                        {sp.name} — {sp.specialty}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Precio CLP (opcional)</label>
                  <input
                    type="number"
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Descripción</label>
                  <textarea
                    rows={3}
                    value={svcDesc}
                    onChange={(e) => setSvcDesc(e.target.value)}
                    maxLength={1000}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Imagen del servicio (WebP optimizado · formato 3:4)</label>
                  <div
                    style={{
                      display: "flex",
                      gap: "1rem",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      padding: "0.85rem",
                      borderRadius: "12px",
                      border: "1px solid rgba(56,71,53,0.14)",
                      background: "#ffffff",
                    }}
                  >
                    {(() => {
                      const currentSvc =
                        editingServiceId !== null
                          ? services.find((x) => x.id === editingServiceId)
                          : null;
                      const previewUrl =
                        svcImageUrl.trim() || currentSvc?.effectiveImageUrl || null;
                      const isFallback =
                        !svcImageUrl.trim() && Boolean(currentSvc?.effectiveImageUrl);

                      return (
                        <>
                          <div
                            style={{
                              width: "110px",
                              aspectRatio: "3 / 4",
                              borderRadius: "10px",
                              overflow: "hidden",
                              border: "1px solid rgba(200,168,112,0.35)",
                              background: "#f3efe6",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              fontSize: "0.75rem",
                              color: "#7c877a",
                              textAlign: "center",
                              padding: previewUrl ? 0 : "0.5rem",
                            }}
                          >
                            {previewUrl ? (
                              <img
                                src={previewUrl}
                                alt={svcName || "Vista previa"}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  display: "block",
                                }}
                              />
                            ) : (
                              <span>Sin imagen</span>
                            )}
                          </div>

                          <div style={{ flex: "1 1 220px", display: "grid", gap: "0.5rem" }}>
                            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleUploadServiceImage(f);
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-outline"
                                onClick={() => setMediaPickerTarget("service")}
                              >
                                Biblioteca WebP
                              </button>
                            </div>
                            {uploadingSvcImg && (
                              <small style={{ color: "#8b6a2f" }}>
                                Optimizando y convirtiendo a WebP...
                              </small>
                            )}
                            <input
                              type="text"
                              placeholder="/imgs/webp/mi-servicio.webp o https://..."
                              value={svcImageUrl}
                              onChange={(e) => setSvcImageUrl(e.target.value)}
                              maxLength={500}
                            />
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: "0.5rem",
                              }}
                            >
                              <small style={{ color: "#6b7669" }}>
                                {isFallback
                                  ? "Mostrando imagen base del sistema"
                                  : previewUrl
                                    ? "Vista previa actual (proporción 3:4)"
                                    : "Recomendado: proporción vertical 3:4"}
                              </small>
                              {svcImageUrl.trim() && (
                                <button
                                  type="button"
                                  className="admin-action-btn"
                                  onClick={() => setSvcImageUrl("")}
                                >
                                  Quitar imagen
                                </button>
                              )}
                            </div>
                            {previewUrl && (() => {
                              const posParts = (svcImagePosition || "50% 25%").split(/\s+/);
                              const currentY = Number.parseInt(posParts[1] || "25", 10);
                              const safeY = Number.isFinite(currentY) ? Math.max(0, Math.min(100, currentY)) : 25;
                              const presets = [
                                { label: "Arriba", val: "50% 5%" },
                                { label: "Sup.", val: "50% 25%" },
                                { label: "Centro", val: "50% 50%" },
                                { label: "Abajo", val: "50% 85%" },
                              ];
                              return (
                                <div
                                  style={{
                                    marginTop: "0.35rem",
                                    padding: "0.7rem",
                                    borderRadius: "12px",
                                    background: "#f6f2ea",
                                    border: "1px solid rgba(200,168,112,0.3)",
                                    display: "grid",
                                    gap: "0.5rem",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      gap: "0.5rem",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "#243022" }}>
                                      Encuadre en tarjeta (/servicios)
                                    </span>
                                    <span style={{ fontSize: "0.72rem", color: "#6b7669" }}>
                                      Sin recortar el 3:4 original
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      width: "100%",
                                      maxWidth: "280px",
                                      height: "108px",
                                      borderRadius: "10px",
                                      overflow: "hidden",
                                      border: "1px solid rgba(42,56,38,0.18)",
                                      background: "#e9e2d3",
                                    }}
                                  >
                                    <img
                                      src={previewUrl}
                                      alt="Vista previa de encuadre"
                                      style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                        objectPosition: svcImagePosition || "50% 25%",
                                        display: "block",
                                      }}
                                    />
                                  </div>
                                  <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                                    {presets.map((p) => (
                                      <button
                                        key={p.val}
                                        type="button"
                                        className={`admin-toggle-chip ${svcImagePosition === p.val ? "is-on" : ""}`}
                                        onClick={() => setSvcImagePosition(p.val)}
                                      >
                                        {p.label}
                                      </button>
                                    ))}
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                                    <span style={{ fontSize: "0.74rem", color: "#4e584c", whiteSpace: "nowrap" }}>
                                      Posición vertical: <strong>{safeY}%</strong>
                                    </span>
                                    <input
                                      type="range"
                                      min={0}
                                      max={100}
                                      step={1}
                                      value={safeY}
                                      onChange={(e) => setSvcImagePosition(`50% ${e.target.value}%`)}
                                      aria-label="Posición vertical de la imagen en tarjeta"
                                      style={{ flex: 1, accentColor: "#2a3826" }}
                                    />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <input
                      type="checkbox"
                      checked={svcShowPrice}
                      onChange={(e) => setSvcShowPrice(e.target.checked)}
                    />
                    <span>Mostrar precio en la web</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <input
                      type="checkbox"
                      checked={svcIsFeatured}
                      onChange={(e) => setSvcIsFeatured(e.target.checked)}
                    />
                    <span>Destacar en Home (máx. 8)</span>
                  </label>
                </div>
                <div className="form-group">
                  <label>Meta description SEO (opcional, máx. 320)</label>
                  <input
                    type="text"
                    value={svcMetaDesc}
                    onChange={(e) => setSvcMetaDesc(e.target.value)}
                    maxLength={320}
                  />
                </div>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button type="submit" className="btn btn-primary">
                    Guardar cambios
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetServiceForm}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : editModalTab === "ficha" ? (
              <form onSubmit={handleSaveProcedureDetails}>
                <div className="form-group">
                  <label>Título SEO (opcional, máx. 180)</label>
                  <input
                    type="text"
                    placeholder="Ej. Tratamiento en Iquique | Clínica Sáez"
                    value={svcSeoTitle}
                    onChange={(e) => setSvcSeoTitle(e.target.value)}
                    maxLength={180}
                  />
                </div>

                <div className="form-group">
                  <label>¿En qué consiste el procedimiento? (Overview, máx. 2000)</label>
                  <textarea
                    rows={3}
                    placeholder="Explicación médica clara de cómo actúa el tratamiento..."
                    value={svcOverview}
                    onChange={(e) => setSvcOverview(e.target.value)}
                    maxLength={2000}
                  />
                </div>

                <div className="form-group">
                  <label>¿Para quién está indicado? (Audience, máx. 1000)</label>
                  <textarea
                    rows={2}
                    placeholder="Pacientes ideales para este procedimiento..."
                    value={svcAudience}
                    onChange={(e) => setSvcAudience(e.target.value)}
                    maxLength={1000}
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  <div className="form-group">
                    <label>Duración (máx. 160)</label>
                    <input
                      type="text"
                      placeholder="Ej. 30 a 45 minutos"
                      value={svcDuration}
                      onChange={(e) => setSvcDuration(e.target.value)}
                      maxLength={160}
                    />
                  </div>
                  <div className="form-group">
                    <label>Sesiones recomendadas (máx. 160)</label>
                    <input
                      type="text"
                      placeholder="Ej. 1 a 3 sesiones según evaluación"
                      value={svcSessions}
                      onChange={(e) => setSvcSessions(e.target.value)}
                      maxLength={160}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Beneficios / Qué incluye (uno por línea, máx. 20)</label>
                  <textarea
                    rows={3}
                    placeholder={"Beneficio 1\nBeneficio 2\nBeneficio 3"}
                    value={svcHighlightsText}
                    onChange={(e) => setSvcHighlightsText(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <label style={{ margin: 0 }}>Opciones de precio / dosis (máx. 12)</label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() =>
                        setSvcPriceOptions((prev) =>
                          prev.length < 12 ? [...prev, { label: "", price: "" }] : prev
                        )
                      }
                    >
                      + Agregar opción
                    </button>
                  </div>
                  <div style={{ display: "grid", gap: "0.5rem" }}>
                    {svcPriceOptions.map((opt, idx) => (
                      <div key={idx} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                        <input
                          type="text"
                          placeholder="Ej. 1 ml / 3 sesiones"
                          value={opt.label}
                          onChange={(e) => {
                            const copy = [...svcPriceOptions];
                            copy[idx] = { ...copy[idx], label: e.target.value };
                            setSvcPriceOptions(copy);
                          }}
                          style={{ flex: 2 }}
                        />
                        <input
                          type="number"
                          placeholder="Precio CLP"
                          value={opt.price}
                          onChange={(e) => {
                            const copy = [...svcPriceOptions];
                            copy[idx] = { ...copy[idx], price: e.target.value };
                            setSvcPriceOptions(copy);
                          }}
                          style={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() =>
                            setSvcPriceOptions((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <label style={{ margin: 0 }}>Pasos del procedimiento (máx. 10)</label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() =>
                        setSvcSteps((prev) =>
                          prev.length < 10 ? [...prev, { title: "", detail: "" }] : prev
                        )
                      }
                    >
                      + Agregar paso
                    </button>
                  </div>
                  <div style={{ display: "grid", gap: "0.6rem" }}>
                    {svcSteps.map((st, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "grid",
                          gap: "0.4rem",
                          padding: "0.65rem",
                          borderRadius: "10px",
                          background: "#fff",
                          border: "1px solid #e0dad0",
                        }}
                      >
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                          <input
                            type="text"
                            placeholder={`Título paso ${idx + 1}`}
                            value={st.title}
                            onChange={(e) => {
                              const copy = [...svcSteps];
                              copy[idx] = { ...copy[idx], title: e.target.value };
                              setSvcSteps(copy);
                            }}
                            style={{ flex: 1 }}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() =>
                              setSvcSteps((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            ×
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="Detalle del paso..."
                          value={st.detail}
                          onChange={(e) => {
                            const copy = [...svcSteps];
                            copy[idx] = { ...copy[idx], detail: e.target.value };
                            setSvcSteps(copy);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Cuidados posteriores (uno por línea, máx. 12)</label>
                  <textarea
                    rows={3}
                    placeholder={"Aplicar protector solar FPS 50+\nEvitar sol directo por 48 horas"}
                    value={svcAftercareText}
                    onChange={(e) => setSvcAftercareText(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <label style={{ margin: 0 }}>Preguntas frecuentes (máx. 10)</label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() =>
                        setSvcFaqs((prev) =>
                          prev.length < 10 ? [...prev, { question: "", answer: "" }] : prev
                        )
                      }
                    >
                      + Agregar pregunta
                    </button>
                  </div>
                  <div style={{ display: "grid", gap: "0.6rem" }}>
                    {svcFaqs.map((fq, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "grid",
                          gap: "0.4rem",
                          padding: "0.65rem",
                          borderRadius: "10px",
                          background: "#fff",
                          border: "1px solid #e0dad0",
                        }}
                      >
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                          <input
                            type="text"
                            placeholder="Pregunta..."
                            value={fq.question}
                            onChange={(e) => {
                              const copy = [...svcFaqs];
                              copy[idx] = { ...copy[idx], question: e.target.value };
                              setSvcFaqs(copy);
                            }}
                            style={{ flex: 1 }}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() =>
                              setSvcFaqs((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            ×
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Respuesta..."
                          value={fq.answer}
                          onChange={(e) => {
                            const copy = [...svcFaqs];
                            copy[idx] = { ...copy[idx], answer: e.target.value };
                            setSvcFaqs(copy);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button type="submit" className="btn btn-primary">
                    Guardar ficha de procedimiento
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetServiceForm}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleImportJsonSubmit}>
                <p className="form-sub" style={{ marginBottom: "0.75rem" }}>
                  Copia este JSON (incluye el <code>id</code> para no duplicar), edita o enriquece{" "}
                  <code>procedureDetails</code> con tu agente IA y pégalo aquí para actualizar la ficha completa.
                </p>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.65rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(jsonText);
                        setStatusMsg({ type: "success", text: "JSON copiado al portapapeles." });
                      } catch {
                        // ignore
                      }
                    }}
                  >
                    Copiar JSON actual
                  </button>
                </div>
                <textarea
                  rows={16}
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  style={{
                    width: "100%",
                    fontFamily: "monospace",
                    fontSize: "0.8rem",
                    padding: "0.85rem",
                    borderRadius: "10px",
                    border: "1px solid #cfc9bc",
                    background: "#ffffff",
                  }}
                  required
                />
                {jsonError && (
                  <div className="form-alert error" style={{ marginTop: "0.65rem" }}>
                    {jsonError}
                  </div>
                )}
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                  <button type="submit" className="btn btn-primary">
                    Guardar desde JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetServiceForm}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {jsonModalMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Importar o copiar plantilla JSON"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999,
            background: "rgba(24, 32, 22, 0.58)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setJsonModalMode(null);
          }}
        >
          <div
            style={{
              background: "#faf8f3",
              borderRadius: "20px",
              width: "min(720px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.75rem",
              boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
              border: "1px solid rgba(200,168,112,0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <h3 style={{ margin: 0 }}>
                {jsonModalMode === "template"
                  ? "Copiar plantilla JSON para nuevo servicio"
                  : "Pegar JSON (Crear o Actualizar servicio)"}
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setJsonModalMode(null)}
              >
                Cerrar ×
              </button>
            </div>

            {jsonModalMode === "template" ? (
              <>
                <div className="form-group">
                  <label>Categoría destino</label>
                  <select
                    value={templateCatSlug}
                    onChange={(e) => {
                      setTemplateCatSlug(e.target.value);
                      setJsonText(buildServiceTemplate(e.target.value));
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Especialista asignado</label>
                  <select
                    value={svcSpecialistId}
                    onChange={(e) => setSvcSpecialistId(e.target.value)}
                  >
                    <option value="">Sin especialista asignado</option>
                    {specialists.map((sp) => (
                      <option key={sp.id} value={String(sp.id)}>
                        {sp.name} — {sp.specialty}
                      </option>
                    ))}
                  </select>
                </div>
                <pre
                  style={{
                    background: "#ffffff",
                    border: "1px solid #d5cfc2",
                    borderRadius: "10px",
                    padding: "0.9rem",
                    fontSize: "0.78rem",
                    maxHeight: "48vh",
                    overflow: "auto",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {jsonText}
                </pre>
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(jsonText);
                        setStatusMsg({
                          type: "success",
                          text: "Plantilla JSON copiada al portapapeles.",
                        });
                        setJsonModalMode(null);
                      } catch {
                        setJsonModalMode("paste");
                      }
                    }}
                  >
                    Copiar plantilla
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setJsonModalMode("paste")}
                  >
                    Ir a Pegar JSON →
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleImportJsonSubmit}>
                <p className="form-sub" style={{ marginBottom: "0.75rem" }}>
                  Si el JSON incluye <code>id</code>, actualizará ese servicio; si no incluye{" "}
                  <code>id</code>, creará un servicio nuevo.
                </p>
                <div style={{ marginBottom: "0.65rem" }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() =>
                      setJsonText(buildServiceTemplate(categories[0]?.slug || "clinica"))
                    }
                  >
                    Cargar ejemplo base
                  </button>
                </div>
                <textarea
                  rows={15}
                  placeholder='{ "name": "...", "category": "estetica", ... }'
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  style={{
                    width: "100%",
                    fontFamily: "monospace",
                    fontSize: "0.8rem",
                    padding: "0.85rem",
                    borderRadius: "10px",
                    border: "1px solid #cfc9bc",
                    background: "#ffffff",
                  }}
                  required
                />
                {jsonError && (
                  <div className="form-alert error" style={{ marginTop: "0.65rem" }}>
                    {jsonError}
                  </div>
                )}
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                  <button type="submit" className="btn btn-primary">
                    Importar JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setJsonModalMode(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {categoriesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Categorías de Servicios"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999,
            background: "rgba(24, 32, 22, 0.58)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCategoriesModalOpen(false);
          }}
        >
          <div
            style={{
              background: "#faf8f3",
              borderRadius: "20px",
              width: "min(860px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.75rem",
              boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
              border: "1px solid rgba(200,168,112,0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "0.6rem",
              }}
            >
              <div>
                <h3 style={{ margin: 0 }}>Categorías de Servicios</h3>
                <p className="form-sub" style={{ margin: "0.2rem 0 0" }}>
                  Administra las categorías visibles en `/servicios` y su descripción.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  resetCategoryForm();
                  setCategoriesModalOpen(false);
                }}
              >
                Cerrar ×
              </button>
            </div>

            <form
              onSubmit={handleSaveCategory}
              style={{
                display: "grid",
                gap: "0.85rem",
                margin: "1.1rem 0 1.25rem",
                padding: "1.1rem",
                borderRadius: "14px",
                background: "#ffffff",
                border: editingCatId
                  ? "1.5px solid rgba(183,146,79,0.65)"
                  : "1px solid rgba(56,71,53,0.12)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <strong style={{ fontSize: "0.92rem", color: "#243022" }}>
                  {editingCatId ? `Editando categoría #${editingCatId}` : "Agregar nueva categoría"}
                </strong>
                {editingCatId && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={resetCategoryForm}
                  >
                    Cancelar edición
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1.4fr) 100px",
                  gap: "0.75rem",
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Nombre de la categoría</label>
                  <input
                    type="text"
                    placeholder="Ej. Láser Dermatológico"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Orden</label>
                  <input
                    type="number"
                    min={0}
                    value={catSortOrder}
                    onChange={(e) => setCatSortOrder(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Descripción (visible en /servicios)</label>
                <input
                  type="text"
                  placeholder="Breve descripción de esta especialidad..."
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  maxLength={600}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "0.9rem",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                {catImageUrl ? (
                  <img
                    src={catImageUrl}
                    alt="Vista previa"
                    style={{
                      width: "76px",
                      height: "54px",
                      objectFit: "cover",
                      borderRadius: "10px",
                      border: "1px solid rgba(200,168,112,0.4)",
                      background: "#f4efe6",
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "76px",
                      height: "54px",
                      borderRadius: "10px",
                      border: "1px dashed rgba(56,71,53,0.28)",
                      background: "#faf7f1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.7rem",
                      color: "#7a8478",
                      flexShrink: 0,
                    }}
                  >
                    Sin foto
                  </div>
                )}

                <div style={{ flex: "1 1 220px", display: "grid", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#4d584b" }}>
                    Imagen representativa (URL o subir WebP)
                  </label>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <input
                      type="text"
                      placeholder="/api/uploads/... o https://..."
                      value={catImageUrl}
                      onChange={(e) => setCatImageUrl(e.target.value)}
                      style={{ flex: "1 1 180px", padding: "0.45rem 0.65rem", fontSize: "0.84rem" }}
                    />
                    <label
                      className="btn btn-sm btn-outline"
                      style={{ cursor: uploadingCatImg ? "wait" : "pointer", margin: 0 }}
                    >
                      {uploadingCatImg ? "Subiendo..." : "Subir imagen"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadCategoryImage}
                        disabled={uploadingCatImg}
                        style={{ display: "none" }}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => setMediaPickerTarget("category")}
                    >
                      Biblioteca WebP
                    </button>
                    {catImageUrl && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => setCatImageUrl("")}
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ marginLeft: "auto" }}>
                  <button type="submit" className="btn btn-sm btn-primary">
                    {editingCatId ? "Guardar cambios" : "+ Agregar categoría"}
                  </button>
                </div>
              </div>
            </form>

            <div className="admin-svc-table-wrap">
              <table className="admin-svc-table" style={{ minWidth: "680px" }}>
                <thead>
                  <tr>
                    <th>Imagen</th>
                    <th>Categoría</th>
                    <th>Descripción</th>
                    <th>Estado</th>
                    <th style={{ textAlign: "right" }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr
                      key={cat.id}
                      style={
                        editingCatId === cat.id
                          ? { background: "rgba(200,168,112,0.1)" }
                          : undefined
                      }
                    >
                      <td style={{ width: "74px" }}>
                        {cat.imageUrl ? (
                          <img
                            src={cat.imageUrl}
                            alt={cat.name}
                            style={{
                              width: "60px",
                              height: "42px",
                              objectFit: "cover",
                              borderRadius: "8px",
                              display: "block",
                              border: "1px solid rgba(200,168,112,0.35)",
                            }}
                          />
                        ) : (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              width: "60px",
                              height: "42px",
                              borderRadius: "8px",
                              background: "#f4efe6",
                              border: "1px dashed rgba(56,71,53,0.22)",
                              fontSize: "0.68rem",
                              color: "#80897e",
                            }}
                          >
                            Sin foto
                          </span>
                        )}
                      </td>
                      <td>
                        <strong>{cat.name}</strong>
                        <span className="admin-svc-sub">
                          {cat.slug} · orden {cat.sortOrder ?? 0}
                        </span>
                      </td>
                      <td style={{ maxWidth: "250px" }}>
                        <span style={{ fontSize: "0.84rem", color: "#4e584c" }}>
                          {cat.description || "Sin descripción"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`admin-toggle-chip ${cat.active ? "is-on" : "is-off"}`}
                          onClick={() => handleToggleCategory(cat)}
                        >
                          {cat.active ? "Activa" : "Oculta"}
                        </button>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => startEditCategory(cat)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => handleDeleteCategory(cat)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {cropCatFile && (
        <ImageCropModal
          file={cropCatFile}
          title="Recortar imagen de categoría"
          aspectRatio={16 / 10}
          outputWidth={960}
          outputHeight={600}
          onCancel={() => setCropCatFile(null)}
          onConfirm={uploadCroppedCategoryImage}
        />
      )}
      {mediaPickerTarget && (
        <MediaLibraryModal
          title={
            mediaPickerTarget === "service"
              ? "Biblioteca WebP — Servicios"
              : mediaPickerTarget === "category"
                ? "Biblioteca WebP — Categorías"
                : mediaPickerTarget === "specialist"
                  ? "Biblioteca WebP — Especialistas"
                  : "Biblioteca WebP — Promociones"
          }
          currentUrl={
            mediaPickerTarget === "service"
              ? svcImageUrl
              : mediaPickerTarget === "category"
                ? catImageUrl
                : mediaPickerTarget === "specialist"
                  ? specImageUrl
                  : promoImg
          }
          onSelect={(url) => {
            if (mediaPickerTarget === "service") setSvcImageUrl(url);
            else if (mediaPickerTarget === "category") setCatImageUrl(url);
            else if (mediaPickerTarget === "specialist") setSpecImageUrl(url);
            else setPromoImg(url);
          }}
          onClose={() => setMediaPickerTarget(null)}
        />
      )}
    </div>
  );
}
