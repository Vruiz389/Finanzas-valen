import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  FileText,
  Shield,
  Scale,
  Lock,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Building2,
  Globe2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  BookOpen,
  Eye,
  ShieldCheck,
  Award,
  Layers,
  FileCheck
} from "lucide-react";

export type LegalDocType = "terms" | "privacy";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDoc?: LegalDocType;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  initialDoc = "terms",
}) => {
  const [activeDoc, setActiveDoc] = useState<LegalDocType>(initialDoc);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Sync state if initialDoc changes when opened
  React.useEffect(() => {
    if (isOpen) {
      setActiveDoc(initialDoc);
      setSearchQuery("");
    }
  }, [isOpen, initialDoc]);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const handlePrintOrDownload = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto" id="legal-modal-overlay">
        {/* Backdrop with modern glassmorphism blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ type: "spring", damping: 26, stiffness: 320 }}
          className="relative w-full max-w-2xl bg-white dark:bg-[#151122] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
          id="legal-modal-content"
        >
          {/* Header */}
          <div className="px-5 pt-5 pb-4 border-b border-slate-100 dark:border-white/10 flex flex-col gap-3 bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] flex items-center justify-center text-white shadow-md shadow-[#6B4EF9]/20">
                  {activeDoc === "terms" ? (
                    <Scale className="w-5 h-5" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-plus leading-tight">
                    {activeDoc === "terms"
                      ? "Términos y Condiciones de Uso"
                      : "Política de Privacidad y Habeas Data"}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Ley 1581 de 2012 • Colombia
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-[#9B96B0]">
                      Vigente 2026
                    </span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-300 dark:hover:bg-white/20 transition active:scale-95"
                id="close-legal-modal-btn"
                title="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Selector Switch Tabs */}
            <div className="grid grid-cols-2 gap-1.5 bg-slate-200/60 dark:bg-white/[0.06] p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setActiveDoc("terms")}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                  activeDoc === "terms"
                    ? "bg-white dark:bg-[#231C38] text-[#6B4EF9] dark:text-[#A78BFA] shadow-xs"
                    : "text-slate-600 dark:text-[#9B96B0] hover:text-slate-900 dark:hover:text-white"
                }`}
                id="tab-terms-btn"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Términos y Condiciones</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveDoc("privacy")}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                  activeDoc === "privacy"
                    ? "bg-white dark:bg-[#231C38] text-[#6B4EF9] dark:text-[#A78BFA] shadow-xs"
                    : "text-slate-600 dark:text-[#9B96B0] hover:text-slate-900 dark:hover:text-white"
                }`}
                id="tab-privacy-btn"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Política de Privacidad</span>
              </button>
            </div>

            {/* Search filter inside document */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar artículo, norma, Habeas Data, SFC, derechos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 rounded-xl pl-9 pr-8 py-2 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-[#6B4EF9]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Body Content - Scrollable */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 text-slate-700 dark:text-slate-200 text-xs leading-relaxed" id="legal-content-body">
            {/* Quick Legal Compliance Banner */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#6B4EF9]/10 via-indigo-500/10 to-violet-500/10 border border-[#6B4EF9]/20 flex items-start gap-3 text-left">
              <Building2 className="w-5 h-5 text-[#6B4EF9] shrink-0 mt-0.5" />
              <div className="flex flex-col space-y-0.5">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  Marco Regulatorio Oficial de la República de Colombia
                </span>
                <p className="text-[11px] text-slate-600 dark:text-[#A89FBF] leading-relaxed">
                  Redactado en concordancia con la <strong>Ley 1581 de 2012</strong> (Régimen de Protección de Datos Personales), el <strong>Decreto 1377 de 2013</strong>, la <strong>Ley 1480 de 2011</strong> (Estatuto del Consumidor), la <strong>Ley 1273 de 2009</strong> (Seguridad de la Información) y directrices de la <strong>Superintendencia de Industria y Comercio (SIC)</strong> y la <strong>Superintendencia Financiera de Colombia (SFC)</strong>.
                </p>
              </div>
            </div>

            {/* DOCUMENT 1: TÉRMINOS Y CONDICIONES */}
            {activeDoc === "terms" && (
              <div className="space-y-6 text-left" id="doc-terms-body">
                {/* Section 1 */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">1</span>
                    Aceptación de los Términos y Capacidad Legal
                  </h4>
                  <p>
                    Los presentes <strong>Términos y Condiciones de Uso</strong> regulan el acceso, navegación, registro y uso de la plataforma digital y aplicación móvil <strong>Finanzas+</strong> (en adelante, la "Aplicación"), desarrollada y administrada por <strong>Valentina Ruiz</strong> (en adelante, el "Titular").
                  </p>
                  <p>
                    Al descargar, instalar, registrarse o interactuar con cualquier funcionalidad de Finanzas+, el usuario (en adelante, el "Usuario") declara haber leído, comprendido y aceptado en su totalidad estos Términos, así como la <strong>Política de Privacidad y Tratamiento de Datos Personales</strong>. Conforme al artículo 824 del Código de Comercio Colombiano y la Ley 527 de 1999 (Ley de Comercio Electrónico y Mensajes de Datos), la aceptación electrónica mediante clics o uso continuo constituye un acuerdo vinculante con plena validez jurídica.
                  </p>
                  <p className="text-slate-500 dark:text-[#9B96B0] text-[11px]">
                    <em>Requisito de Capacidad:</em> El uso está autorizado para personas mayores de 18 años con plena capacidad civil en Colombia o, en su defecto, menores de edad emancipados o con la debida representación de sus padres o tutores legales según la Ley 1098 de 2006 (Código de la Infancia y la Adolescencia).
                  </p>
                </section>

                {/* Section 2: Financial Disclaimer */}
                <section className="space-y-2.5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-amber-100">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <h4 className="text-xs font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                      2. Naturaleza del Servicio • Declaración Regulatoria Financiera (SFC)
                    </h4>
                  </div>
                  <p className="text-xs font-medium">
                    <strong>Finanzas+ es una herramienta tecnológica independiente de software para la auto-gestión contable, organización de presupuestos, metas virtuales de ahorro y educación financiera personal.</strong>
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-[11px] text-slate-700 dark:text-amber-200/90">
                    <li>
                      <strong>NO es una Entidad Bancaria ni Financiera Vigilada:</strong> Finanzas+ NO es una entidad bancaria, establecimiento de crédito, cooperativa financiera, sociedad comisionista de bolsa ni entidad sujeta a la vigilancia de la <strong>Superintendencia Financiera de Colombia (SFC)</strong>.
                    </li>
                    <li>
                      <strong>NO Realiza Captación de Fondos Públicos:</strong> La Aplicación <strong>NO capta, custodia, intermedia, transfiere ni administra dinero real del público</strong> (en estricto cumplimiento del artículo 316 del Código Penal Colombiano y el Estatuto Orgánico del Sistema Financiero / Decreto 2555 de 2010).
                    </li>
                    <li>
                      <strong>Naturaleza de los "Bolsillos", "Cuentas" y "Simulaciones":</strong> Todos los registros de saldos, bolsillos de ahorro, fondos de emergencia y proyecciones de interés compuesto corresponden a datos ingresados voluntariamente por el Usuario con propósitos estrictamente organizativos y didácticos. No constituyen depósitos a la vista, pagarés, cuentas bancarias reales ni títulos valores.
                    </li>
                    <li>
                      <strong>No Constituye Asesoría Financiera Vinculante:</strong> Los análisis, sugerencias y diagnósticos generados (incluyendo los emitidos por modelos de Inteligencia Artificial) tienen carácter estrictamente informativo y pedagógico. No deben interpretarse como asesoría legal, tributaria o bursátil profesional.
                    </li>
                  </ul>
                </section>

                {/* Section 3 */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">3</span>
                    Cuenta de Usuario, Credenciales y Seguridad
                  </h4>
                  <p>
                    El Usuario es el único responsable de salvaguardar la confidencialidad de sus credenciales de acceso, contraseñas, PIN de seguridad y mecanismos de autenticación biométrica (Face ID / Touch ID) vinculados a su dispositivo.
                  </p>
                  <p>
                    Toda transacción, movimiento, cálculo o modificación realizada desde la cuenta del Usuario se presumirá válidamente efectuada por él. Finanzas+ no responderá por accesos indebidos causados por descuido, préstamo del dispositivo móvil o negligencia del titular.
                  </p>
                </section>

                {/* Section 4 */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">4</span>
                    Uso de Inteligencia Artificial y Escaneo de Comprobantes
                  </h4>
                  <p>
                    Finanzas+ integra funcionalidades de visión multimodal e Inteligencia Artificial (IA) para la lectura óptica de recibos, facturas y tickets de compra (OCR).
                  </p>
                  <p>
                    El Usuario autoriza el procesamiento efímero de las imágenes cargadas con el único fin de extraer metadatos de gasto (monto, fecha, comercio, categoría). El Usuario garantiza que los comprobantes subidos corresponden a transacciones legítimas y no vulneran secretos comerciales ni derechos de terceros.
                  </p>
                </section>

                {/* Section 5 */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">5</span>
                    Propiedad Intelectual y Derechos de Autor
                  </h4>
                  <p>
                    Todos los derechos de propiedad intelectual, derechos de autor (conforme a la Decisión Andina 351 de 1993 y la Ley 23 de 1982), marcas, nombres comerciales, código fuente, algoritmos, interfaz gráfica de usuario (UI), diseño y logotipos de Finanzas+ son propiedad exclusiva de Valentina Ruiz.
                  </p>
                  <p>
                    Se concede al Usuario una licencia personal, no exclusiva, intransferible, revocable y limitada para el uso no comercial de la Aplicación. Queda estrictamente prohibida la ingeniería inversa, descompilación, copia o explotación no autorizada.
                  </p>
                </section>

                {/* Section 6 */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">6</span>
                    Limitación de Responsabilidad y Disponibilidad
                  </h4>
                  <p>
                    La Aplicación se proporciona en la modalidad "tal cual" y "según disponibilidad". En la máxima medida permitida por la Ley 1480 de 2011 (Estatuto del Consumidor de Colombia), Finanzas+ no garantiza la ausencia total de interrupciones o errores técnicos derivados de fallas de conectividad a internet, proveedores de infraestructura en la nube o fuerza mayor.
                  </p>
                </section>

                {/* Section 7 */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">7</span>
                    Ley Aplicable, Domicilio y Jurisdicción
                  </h4>
                  <p>
                    Estos Términos y Condiciones se rigen e interpretan bajo las leyes de la <strong>República de Colombia</strong>. Cualquier controversia, diferencia o reclamo derivado de la ejecución del presente contrato será sometido prioritariamente a un mecanismo de conciliación prejudicial ante un centro debidamente acreditado en Colombia o, en su defecto, ante los jueces de la República de Colombia.
                  </p>
                </section>
              </div>
            )}

            {/* DOCUMENT 2: POLÍTICA DE PRIVACIDAD & HABEAS DATA */}
            {activeDoc === "privacy" && (
              <div className="space-y-6 text-left" id="doc-privacy-body">
                {/* Intro Section */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">1</span>
                    Marco Normativo • Régimen de Protección de Datos (Ley 1581)
                  </h4>
                  <p>
                    La presente <strong>Política de Tratamiento y Protección de Datos Personales</strong> ha sido elaborada en cumplimiento estricto del <strong>Artículo 15 de la Constitución Política de Colombia</strong> (Derecho Fundamental al Habeas Data), la <strong>Ley Estatutaria 1581 de 2012</strong>, el <strong>Decreto Reglamentario 1377 de 2013</strong>, el <strong>Decreto Único 1074 de 2015</strong>, y las disposiciones de seguridad de la <strong>Ley 1273 de 2009</strong> (Delitos Informáticos).
                  </p>
                  <p>
                    Asimismo, incorpora estándares internacionales de privacidad equivalentes al <strong>Reglamento General de Protección de Datos (RGPD / GDPR de la Unión Europea)</strong> y directrices de la <strong>Superintendencia de Industria y Comercio (SIC)</strong> de Colombia.
                  </p>
                </section>

                {/* Section 2: Data Controller Info */}
                <section className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 space-y-2">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#6B4EF9]" />
                    2. Identificación del Responsable del Tratamiento
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 font-bold block">Responsable del Tratamiento:</span>
                      <strong className="text-slate-800 dark:text-white">Valentina Ruiz / Finanzas+</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block">Canal Oficial de Atención PQR / Habeas Data:</span>
                      <a href="mailto:vruiz389@gmail.com" className="text-[#6B4EF9] font-bold underline">vruiz389@gmail.com</a>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block">País de Domicilio:</span>
                      <span className="text-slate-800 dark:text-white">República de Colombia</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block">Autoridad de Control:</span>
                      <span className="text-slate-800 dark:text-white">Superintendencia de Industria y Comercio (SIC)</span>
                    </div>
                  </div>
                </section>

                {/* Section 3: Data Collected */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">3</span>
                    Categorías de Datos Personales Tratados
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-[11px]">
                    <li>
                      <strong>Datos de Identificación y Perfil:</strong> Nombre de usuario, dirección de correo electrónico, fotografía o avatar configurado por el usuario.
                    </li>
                    <li>
                      <strong>Datos Financieros de Registro Personal:</strong> Registros manuales de ingresos, gastos, descripciones, categorías (e.g. alimentación, transporte), presupuestos mensuales, fechas, bolsillos de ahorro y registros de deudas/préstamos.
                    </li>
                    <li>
                      <strong>Imágenes de Facturas y Comprobantes:</strong> Archivos multimedia o fotos de tickets capturadas voluntariamente para extracción de montos y categorías con IA.
                    </li>
                    <li>
                      <strong>Datos Técnicos de Configuración Local:</strong> Preferencia de moneda predeterminada, modo de visualización (claro/oscuro), estado de notificaciones y activación de bloqueo biométrico en el dispositivo.
                    </li>
                  </ul>
                </section>

                {/* Section 4: Purposes */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">4</span>
                    Finalidades del Tratamiento de Información
                  </h4>
                  <p>
                    Los datos personales recopilados se tratan exclusivamente con las siguientes finalidades legítimas:
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-[11px]">
                    <li>Permitir la creación y administración de la cuenta de usuario en Finanzas+.</li>
                    <li>Generar reportes estadísticos, gráficos analíticos y cálculos automáticos de balance y patrimonio neto personal.</li>
                    <li>Procesar de forma segura y confidencial los recibos escaneados mediante modelos OCR para el autollenado de movimientos.</li>
                    <li>Ofrecer recomendaciones y análisis inteligentes de hábitos financieros a solicitud del usuario.</li>
                    <li>Atender solicitudes, peticiones, quejas, reclamos (PQR) y consultas de soporte técnico.</li>
                  </ol>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">
                    🔒 Compromiso de No Comercialización: Finanzas+ NO comercializa, vende, arrienda ni transfiere sus datos personales ni historiales financieros a centrales de riesgo (Datacrédito, TransUnion), bancos, anunciantes o terceros para fines de lucro.
                  </div>
                </section>

                {/* Section 5: Habeas Data Rights */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">5</span>
                    Derechos del Titular de los Datos (Art. 8 Ley 1581)
                  </h4>
                  <p>
                    En virtud del artículo 8 de la Ley 1581 de 2012 y de las normas internacionales de privacidad, el Usuario cuenta con los siguientes derechos inalienables:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                      <strong className="text-slate-900 dark:text-white block">✓ Conocer, Actualizar y Rectificar:</strong>
                      <span>Acceder y modificar sus datos personales en cualquier momento desde los ajustes de perfil.</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                      <strong className="text-slate-900 dark:text-white block">✓ Solicitar Prueba de Autorización:</strong>
                      <span>Requerir constancia del consentimiento previo e informado otorgado para el tratamiento.</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                      <strong className="text-slate-900 dark:text-white block">✓ Revocatoria y Supresión (Olvido):</strong>
                      <span>Revocar la autorización o solicitar la eliminación total de su cuenta y base de datos con el botón "Borrar todos mis datos".</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                      <strong className="text-slate-900 dark:text-white block">✓ Portabilidad de Datos:</strong>
                      <span>Descargar de forma inmediata todos sus registros contables en formato estándar CSV/JSON.</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 sm:col-span-2">
                      <strong className="text-slate-900 dark:text-white block">✓ Quejas ante la SIC:</strong>
                      <span>Presentar reclamaciones ante la Superintendencia de Industria y Comercio si considera vulnerados sus derechos de Habeas Data.</span>
                    </div>
                  </div>
                </section>

                {/* Section 6: PQR Procedure and Times */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">6</span>
                    Procedimiento y Tiempos de Respuesta para PQR (Arts. 14 y 15)
                  </h4>
                  <p>
                    Para ejercer cualquiera de sus derechos, el titular o su apoderado pueden remitir una comunicación formal al correo oficial <strong>vruiz389@gmail.com</strong> detallando: Nombre completo, correo asociado a la cuenta, descripción clara de la solicitud y pretensión.
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-center text-[11px] pt-1">
                    <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                      <span className="text-[10px] font-black text-[#6B4EF9] uppercase block">Consultas</span>
                      <strong className="text-xs text-slate-900 dark:text-white">Máximo 10 días hábiles</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">(Prorrogables máx. 5 días)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                      <span className="text-[10px] font-black text-indigo-500 uppercase block">Reclamos y Supresión</span>
                      <strong className="text-xs text-slate-900 dark:text-white">Máximo 15 días hábiles</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">(Prorrogables máx. 8 días)</span>
                    </div>
                  </div>
                </section>

                {/* Section 7: Security & Encryption */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">7</span>
                    Seguridad de la Información y Cifrado (Ley 1273 de 2009)
                  </h4>
                  <p>
                    En concordancia con la Ley 1273 de 2009 sobre Delitos Informáticos, Finanzas+ implementa medidas técnicas, humanas y administrativas de alto nivel:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-[11px]">
                    <li>Cifrado de datos en reposo y en tránsito mediante protocolos robustos de seguridad (TLS 1.3 / SSL y almacenamiento encriptado).</li>
                    <li>Soporte de autenticación biométrica local (Touch ID / Face ID) para prevenir accesos físicos no autorizados.</li>
                    <li>Aislamiento de bases de datos por usuario en entornos sandbox protegidos.</li>
                  </ul>
                </section>

                {/* Section 8: Kids Data */}
                <section className="space-y-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-white/10 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-[#6B4EF9] text-white flex items-center justify-center text-[10px] font-extrabold">8</span>
                    Tratamiento de Datos de Menores de Edad
                  </h4>
                  <p>
                    En virtud del artículo 7 de la Ley 1581 de 2012 y la jurisprudencia de la Corte Constitucional Colombiana, el tratamiento de datos de niños, niñas y adolescentes responderá y respetará siempre el interés superior de los mismos y sus derechos prevalentes.
                  </p>
                </section>
              </div>
            )}
          </div>

          {/* Footer Controls & Quick Actions */}
          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-[#9B96B0]">
              <span className="font-semibold">Contacto Legal:</span>
              <a
                href="mailto:vruiz389@gmail.com?subject=Consulta%20Legal%20Finanzas%2B"
                className="font-bold text-[#6B4EF9] dark:text-[#A78BFA] hover:underline flex items-center gap-1"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>vruiz389@gmail.com</span>
              </a>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handlePrintOrDownload}
                className="flex-1 sm:flex-none py-2 px-3 rounded-xl bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 dark:hover:bg-white/15 transition flex items-center justify-center gap-1.5"
                title="Imprimir o guardar como PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Guardar PDF</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none py-2 px-5 rounded-xl bg-gradient-to-r from-[#6B4EF9] to-[#8C6FF7] text-white text-xs font-extrabold shadow-md shadow-[#6B4EF9]/20 hover:opacity-95 active:scale-95 transition flex items-center justify-center gap-1.5"
                id="legal-modal-accept-btn"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Entendido y Cerrar</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
