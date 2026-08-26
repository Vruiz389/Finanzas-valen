import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera,
  Upload,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Calendar,
  DollarSign,
  Utensils,
  Car,
  Film,
  ShoppingBag,
  Zap,
  HeartPulse,
  Grid,
  Briefcase,
  Laptop,
  ArrowLeftRight,
  Tag,
  Loader2,
  ArrowLeft,
  Plus,
  Palette,
  Check,
  CreditCard,
  PiggyBank,
  BookOpen,
  Home,
  Receipt,
  TrendingUp,
  ChevronDown
} from "lucide-react";
import {
  Movement,
  MovementType,
  CATEGORIES_GASTO,
  CATEGORIES_INGRESO,
  ALL_CURRENCIES,
  AppSettings,
  CategoryInfo
} from "../types";
import { getCategoryIcon } from "./HomeView";
import { db } from "../db";
import { formatNumberWithDots, parseFormattedNumber } from "../utils";

interface AddMovementViewProps {
  settings: AppSettings;
  onSave: (movement: Movement) => void;
  onBack?: () => void; // Optional if opened inside a modal
}

export const AddMovementView: React.FC<AddMovementViewProps> = ({
  settings,
  onSave,
  onBack,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Form states
  const [type, setType] = useState<MovementType>("gasto");
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState(false);
  const [shakeForm, setShakeForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("comida");
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [photo, setPhoto] = useState<string | null>(null);

  // Split expenses states
  const [splitActive, setSplitActive] = useState(false);
  const [splitType, setSplitType] = useState<"me_deben" | "debo">("me_deben");
  const [personNameInput, setPersonNameInput] = useState("");
  const [personAmountInput, setPersonAmountInput] = useState("");
  const [splitPeople, setSplitPeople] = useState<{ personName: string; amount: number }[]>([]);

  // Category learning automatic pre-fill lookup
  const handleMerchantChange = (val: string) => {
    setMerchant(val);
    if (val.trim()) {
      const corrections = db.getMerchantCategoryCorrections();
      const correctedCat = corrections[val.toLowerCase().trim()];
      if (correctedCat) {
        setSelectedCategory(correctedCat);
      }
    }
  };

  // IA scanning states
  const [isScanning, setIsScanning] = useState(false);
  const [iaStatus, setIaStatus] = useState<{
    status: "idle" | "success" | "error";
    message: string;
  }>({ status: "idle", message: "" });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Custom categories state
  const [customGasto, setCustomGasto] = useState(db.getCustomCategoriesGasto());
  const [customIngreso, setCustomIngreso] = useState(db.getCustomCategoriesIngreso());

  // Modal states for custom category creation
  const [showCustomCategoryModal, setShowCustomCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#6C4CF1");
  const [newCatIcon, setNewCatIcon] = useState("Grid");

  // Categories list based on active type
  const activeCategories: Record<string, CategoryInfo> = type === "gasto"
    ? { ...CATEGORIES_GASTO, ...customGasto }
    : { ...CATEGORIES_INGRESO, ...customIngreso };

  // Toggle type and adjust category if needed
  const handleTypeChange = (newType: MovementType) => {
    setType(newType);
    setSelectedCategory(newType === "gasto" ? "comida" : "salario");
  };

  const handleCreateCustomCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const id = newCatName.trim().toLowerCase().replace(/\s+/g, "_");
    const newCategory: CategoryInfo = {
      id,
      name: newCatName.trim(),
      color: newCatColor,
      icon: newCatIcon,
    };

    if (type === "gasto") {
      db.saveCustomCategoryGasto(newCategory);
      setCustomGasto(db.getCustomCategoriesGasto());
    } else {
      db.saveCustomCategoryIngreso(newCategory);
      setCustomIngreso(db.getCustomCategoriesIngreso());
    }

    setSelectedCategory(id);
    setNewCatName("");
    setShowCustomCategoryModal(false);
  };

  // Handle Photo upload/capture
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = reader.result as string;
      setPhoto(base64String);
      // Strip off the data:image/*;base64, prefix for the raw base64 data needed by Gemini
      const rawBase64 = base64String.split(",")[1];
      await scanReceiptWithGemini(rawBase64, file.type);
    };
    reader.readAsDataURL(file);
  };

  // Call the server-side Gemini scanner
  const scanReceiptWithGemini = async (base64Image: string, mimeType: string) => {
    setIsScanning(true);
    setIaStatus({ status: "idle", message: "" });

    try {
      const response = await fetch("/api/scan-ticket", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: base64Image,
          mimeType: mimeType,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Error al procesar con Gemini.");
      }

      const scanResult = await response.json();

      // Scan success! Update states with detected values
      const detectedType = scanResult.movementType?.toLowerCase() === "ingreso" ? "ingreso" : "gasto";
      setType(detectedType);

      if (scanResult.merchant) {
        setMerchant(scanResult.merchant);
        // Apply category learning pre-fill if available
        const corrections = db.getMerchantCategoryCorrections();
        const correctedCat = corrections[scanResult.merchant.toLowerCase().trim()];
        if (correctedCat) {
          setSelectedCategory(correctedCat);
          setIaStatus({
            status: "success",
            message: `Detectado como ${detectedType === "gasto" ? "gasto" : "ingreso"} por la IA — Se aplicó tu categoría preferida para "${scanResult.merchant}".`,
          });
          return;
        }
      }

      if (scanResult.amount) {
        setAmount(formatNumberWithDots(String(scanResult.amount)));
      }

      if (scanResult.date) {
        setDate(scanResult.date);
      }

      // Ensure the category exists in the appropriate type set
      const categoriesToCheck = detectedType === "gasto" ? CATEGORIES_GASTO : CATEGORIES_INGRESO;
      const detectedCat = scanResult.category?.toLowerCase();
      if (detectedCat && categoriesToCheck[detectedCat]) {
        setSelectedCategory(detectedCat);
      } else {
        setSelectedCategory(detectedType === "gasto" ? "comida" : "salario");
      }

      setIaStatus({
        status: "success",
        message: `Detectado como ${detectedType === "gasto" ? "gasto" : "ingreso"} por la IA — Revisa y ajusta los campos si es necesario.`,
      });
    } catch (error: any) {
      console.error(error);
      setIaStatus({
        status: "error",
        message: error.message || "La IA no pudo procesar este archivo. Puedes llenarlo manualmente.",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = parseFormattedNumber(amount);
    if (!cleanAmount || isNaN(cleanAmount) || cleanAmount <= 0) {
      setAmountError(true);
      setShakeForm(true);
      window.setTimeout(() => setShakeForm(false), 500);
      return;
    }
    setAmountError(false);

    // Save category correction for merchant learning (Feature 10)
    if (merchant.trim()) {
      db.saveMerchantCategoryCorrection(merchant.trim(), selectedCategory);
    }

    const newMovement: Movement = {
      id: `m-${Date.now()}`,
      type,
      merchant: merchant.trim() || (type === "gasto" ? "Gasto sin concepto" : "Ingreso sin concepto"),
      amount: cleanAmount,
      category: selectedCategory,
      date,
      photoUri: photo || undefined,
      splitWith: (type === "gasto" && splitActive && splitPeople.length > 0) ? splitPeople : undefined,
      splitType: (type === "gasto" && splitActive && splitPeople.length > 0) ? splitType : undefined,
    };

    onSave(newMovement);
  };

  return (
    <div className="flex flex-col pb-16 font-plus px-4 md:px-6 w-full max-w-md mx-auto" id="add-movement-container">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-4 font-plus pt-2" id="add-movement-header">
        {onBack && (
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-[#EDE7FC] text-[#1D1533] dark:text-white flex items-center justify-center hover:bg-[#DDD5FA] transition active:scale-95"
            id="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <h2 className="text-lg font-extrabold text-[#1D1533] dark:text-white font-plus">Agregar Movimiento</h2>
      </div>

      {/* Segmented Control */}
      <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-1 flex mb-4 shadow-app font-plus" id="segmented-control">
        <button
          type="button"
          onClick={() => handleTypeChange("gasto")}
          className={`flex-1 py-2 text-center rounded-xl font-bold text-xs transition relative overflow-hidden font-plus ${
            type === "gasto"
              ? "bg-[#6C4CF1] text-white shadow-md shadow-indigo-100"
              : "text-[#7A7191] dark:text-[#A89FBF] hover:text-[#1D1533] dark:text-white"
          }`}
          id="segment-gasto"
        >
          Gasto
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange("ingreso")}
          className={`flex-1 py-2 text-center rounded-xl font-bold text-xs transition relative overflow-hidden font-plus ${
            type === "ingreso"
              ? "bg-[#3FCF8E] text-white shadow-md shadow-emerald-50"
              : "text-[#7A7191] dark:text-[#A89FBF] hover:text-[#1D1533] dark:text-white"
          }`}
          id="segment-ingreso"
        >
          Ingreso
        </button>
      </div>

      {/* Multimodal Photo Scanning Section */}
      <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-4 mb-4 shadow-app flex flex-col space-y-3 font-plus" id="ticket-scanner-section">
        <div className="flex justify-between items-center font-plus">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#6C4CF1]" />
            <span className="text-xs font-bold text-[#1D1533] dark:text-white font-plus">Escáner IA</span>
          </div>
          <span className="text-[9px] bg-[#EDE7FC] text-[#6C4CF1] px-2 py-0.5 rounded-full font-bold font-plus">CON IA</span>
        </div>

        <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
          Sube foto de ticket para autocompletar.
        </p>

        {/* Hidden File Input (supports capture on mobile) */}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          id="camera-file-input"
        />

        {/* Big scan button or preview */}
        <div className="relative font-plus" id="scanner-preview-wrapper">
          {photo ? (
            <div className="relative w-full h-32 rounded-2xl overflow-hidden border border-[#EDE7FC] dark:border-[#2D2442] bg-slate-50 dark:bg-[#251D38]">
              <img
                src={photo}
                alt="Ticket escaneado"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />

              {/* Loading Scan Overlay */}
              {isScanning && (
                <div className="absolute inset-0 bg-[#1D1533]/70 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-2 font-plus">
                  <Loader2 className="w-6 h-6 text-[#FF9142] animate-spin" />
                  <span className="text-[10px] font-bold animate-pulse font-plus">Identificando...</span>
                </div>
              )}

              {/* Change photo option */}
              {!isScanning && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-white dark:bg-[#1E182D]/95 text-slate-700 px-2 py-1 rounded-lg text-[10px] font-bold shadow-md hover:bg-white dark:bg-[#1E182D] active:scale-95 font-plus"
                >
                  Cambiar
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-24 border-2 border-dashed border-[#EDE7FC] dark:border-[#2D2442] hover:border-[#6C4CF1] hover:bg-violet-50/20 rounded-2xl flex flex-col items-center justify-center space-y-1 transition active:scale-[0.99] group bg-slate-50 dark:bg-[#251D38] font-plus"
              id="upload-ticket-button"
            >
              <div className="w-8 h-8 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center group-hover:bg-violet-100 group-hover:scale-105 transition">
                <Camera className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-[#1D1533] dark:text-white font-plus">Subir ticket</span>
            </button>
          )}
        </div>

        {/* AI Processing Status Indicator */}
        <AnimatePresence mode="wait">
          {iaStatus.status !== "idle" && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className={`flex items-start space-x-2 p-2 rounded-lg border text-[10px] leading-normal font-medium font-plus ${
                iaStatus.status === "success"
                  ? "bg-emerald-50 border-emerald-100 text-emerald-800"
                  : "bg-red-50 border-red-100 text-red-800"
              }`}
              id="scanner-status-alert"
            >
              {iaStatus.status === "success" ? (
                <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-3 h-3 text-red-500 shrink-0 mt-0.5" />
              )}
              <span>{iaStatus.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Editable Form */}
      <form onSubmit={handleSave} className={`flex flex-col space-y-3 font-plus ${shakeForm ? "animate-shake" : ""}`} id="add-movement-form">
        {/* Description / Merchant */}
        <div className="flex flex-col space-y-1">
          <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Comercio</label>
          <input
            type="text"
            required
            placeholder="Ej. Starbucks..."
            value={merchant}
            onChange={(e) => handleMerchantChange(e.target.value)}
            className="w-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2.5 text-xs text-[#1D1533] dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6C4CF1] font-medium font-plus"
            id="input-merchant"
          />
        </div>

        {/* Amount */}
        <div className="flex flex-col space-y-1">
          <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Monto ({currency.code})</label>
          <div className="relative font-plus">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
              {currency.symbol}
            </div>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="0"
              value={amount}
              onChange={(e) => { 
                const val = e.target.value.replace(/\D/g, "");
                setAmount(formatNumberWithDots(val)); 
                if (amountError) setAmountError(false); 
              }}
              aria-invalid={amountError}
              className="w-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl pl-8 pr-3 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6C4CF1] font-plus tabular"
              id="input-amount"
            />
          </div>
          {amountError && (
            <p className="text-[10px] text-[#FF6B6B] font-semibold animate-fade-up">Ingresa un monto válido mayor a 0</p>
          )}
        </div>

        {/* Date */}
        <div className="flex flex-col space-y-1">
          <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Fecha</label>
          <div className="relative font-plus">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3 h-3" />
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#6C4CF1] font-plus tabular"
              id="input-date"
            />
          </div>
        </div>
                {/* Category custom dropdown selection */}
        <div className="flex flex-col space-y-2.5 font-plus relative">
          <label className="text-xs font-bold text-[#7A7191] dark:text-[#A89FBF]">Categoría</label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
              className="w-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-4 py-3 flex items-center justify-between text-left transition"
              style={{
                borderColor: isCategoryDropdownOpen ? '#6C4CF1' : undefined
              }}
            >
              <div className="flex items-center space-x-3">
                <span className="shrink-0">{getCategoryIcon(selectedCategory, type)}</span>
                <span className="text-sm font-bold text-[#1D1533] dark:text-white">
                  {activeCategories[selectedCategory]?.name || 'Selecciona...'}
                </span>
              </div>
              <ChevronDown className={`w-5 h-5 text-[#7A7191] dark:text-[#A89FBF] transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isCategoryDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl shadow-xl z-50 max-h-64 overflow-y-auto scrollbar-none py-2"
                >
                  {Object.entries(activeCategories).map(([key, cat]) => {
                    const isSelected = selectedCategory === key;
                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => {
                          setSelectedCategory(key);
                          setIsCategoryDropdownOpen(false);
                        }}
                        className={`w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition ${
                          isSelected ? "bg-slate-50 dark:bg-slate-800" : ""
                        }`}
                      >
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                          style={{ backgroundColor: cat.color }}
                        >
                          <span className="scale-75 origin-center block">
                            {getCategoryIcon(key, type)}
                          </span>
                        </div>
                        <span className={`text-sm font-bold ${isSelected ? 'text-[#6C4CF1]' : 'text-[#1D1533] dark:text-white'}`}>
                          {cat.name}
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#6C4CF1] ml-auto" />
                        )}
                      </button>
                    );
                  })}
                  
                  {/* Custom Category Trigger in Dropdown */}
                  <div className="px-4 py-2 mt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCategoryDropdownOpen(false);
                        setShowCustomCategoryModal(true);
                      }}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl border border-dashed border-[#6C4CF1] text-[#6C4CF1] hover:bg-[#6C4CF1]/10 text-xs font-bold transition duration-200"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nueva Categoría</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* FEATURE 4: GASTOS COMPARTIDOS (DIVIDIR GASTO) */}
        {type === "gasto" && (
          <div className="bg-slate-50 dark:bg-[#251D38] rounded-3xl p-5 border border-[#EDE7FC] dark:border-[#2D2442] flex flex-col space-y-4" id="split-expense-block">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[#1D1533] dark:text-white">Dividir con alguien</span>
                <span className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] font-medium">Reparte este gasto con amigos o familiares</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={splitActive}
                  onChange={(e) => setSplitActive(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-[#1E182D] after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6C4CF1]"></div>
              </label>
            </div>

            {splitActive && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4 pt-2 border-t border-slate-200/60"
              >
                {/* Split Type Selector */}
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">¿Quién pagó el gasto?</label>
                  <div className="grid grid-cols-2 gap-2 bg-white dark:bg-[#1E182D] p-1 rounded-xl border border-slate-200/50">
                    <button
                      type="button"
                      onClick={() => setSplitType("me_deben")}
                      className={`py-2 text-center text-xs font-bold rounded-lg transition ${
                        splitType === "me_deben"
                          ? "bg-[#6C4CF1] text-white"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      Pagué yo (Me deben)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitType("debo")}
                      className={`py-2 text-center text-xs font-bold rounded-lg transition ${
                        splitType === "debo"
                          ? "bg-[#FF6B6B] text-white"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      Pagó otra persona (Debo)
                    </button>
                  </div>
                </div>

                {/* Add participant inputs */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Agregar personas a dividir</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Nombre de la persona"
                      value={personNameInput}
                      onChange={(e) => setPersonNameInput(e.target.value)}
                      className="w-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white placeholder-slate-400 font-semibold focus:outline-none"
                    />
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">{currency.symbol}</span>
                      <input
                        type="number"
                        placeholder="Monto"
                        value={personAmountInput}
                        onChange={(e) => setPersonAmountInput(e.target.value)}
                        className="w-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl pl-6 pr-3 py-2 text-xs text-[#1D1533] dark:text-white placeholder-slate-400 font-semibold focus:outline-none"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!personNameInput.trim()) {
                          alert("Por favor ingresa un nombre.");
                          return;
                        }
                        const val = parseFloat(personAmountInput) || 0;
                        setSplitPeople([...splitPeople, { personName: personNameInput.trim(), amount: val }]);
                        setPersonNameInput("");
                        setPersonAmountInput("");
                      }}
                      className="flex-1 py-2 bg-indigo-50 border border-indigo-100 text-[#6C4CF1] hover:bg-indigo-100/60 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar Persona
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const totalVal = parseFloat(amount);
                        if (isNaN(totalVal) || totalVal <= 0) {
                          alert("Por favor ingresa un monto primero para poder dividirlo equitativamente.");
                          return;
                        }
                        if (splitPeople.length === 0) {
                          alert("Por favor agrega al menos una persona para dividir la cuenta.");
                          return;
                        }
                        const numPeople = splitPeople.length + 1;
                        const share = parseFloat((totalVal / numPeople).toFixed(2));
                        const updated = splitPeople.map((p) => ({
                          ...p,
                          amount: share,
                        }));
                        setSplitPeople(updated);
                      }}
                      className="py-2 px-3 bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] text-slate-600 hover:bg-slate-50 dark:bg-[#251D38] rounded-xl text-xs font-bold transition"
                      title="Divide el monto total en partes iguales entre todos"
                    >
                      Dividir Equitativo
                    </button>
                  </div>
                </div>

                {/* List of current participants */}
                {splitPeople.length > 0 && (
                  <div className="bg-white dark:bg-[#1E182D] rounded-2xl p-3 border border-slate-200/40 space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">
                      <span>Participantes</span>
                      <span>Su parte ({currency.code})</span>
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {splitPeople.map((p, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 dark:bg-[#251D38]/50 p-2 rounded-xl text-xs font-semibold text-[#1D1533] dark:text-white">
                          <span className="capitalize">{p.personName}</span>
                          <div className="flex items-center space-x-2">
                            <span>{currency.symbol}{p.amount.toLocaleString()}</span>
                            <button
                              type="button"
                              onClick={() => setSplitPeople(splitPeople.filter((_, i) => i !== index))}
                              className="text-red-500 hover:text-red-700 font-extrabold px-1.5 py-0.5 rounded-lg hover:bg-red-50 transition"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}

        {/* Guardar Button */}
        <div className="pt-4">
          <button
            type="submit"
            className={`w-full py-4 rounded-2xl font-bold text-sm text-white shadow-app transition transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-99 font-plus ${
              type === "ingreso"
                ? "bg-[#3FCF8E] shadow-emerald-100 hover:bg-[#32be80]"
                : "grad-primary shadow-indigo-100 hover:opacity-95"
            }`}
            id="save-movement-button"
          >
            {type === "ingreso" ? "Guardar ingreso" : "Guardar gasto"}
          </button>
        </div>
      </form>

      {/* Beautiful Dialog for creating custom categories */}
      <AnimatePresence>
        {showCustomCategoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 font-plus"
            id="custom-category-modal-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-[#1E182D] rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-slate-100 flex flex-col space-y-4"
              id="custom-category-modal"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-slate-800">Nueva Categoría ({type === "gasto" ? "Gasto" : "Ingreso"})</h3>
                <button
                  type="button"
                  onClick={() => setShowCustomCategoryModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  Cerrar
                </button>
              </div>

              <form onSubmit={handleCreateCustomCategory} className="space-y-4">
                {/* Name */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Nombre de categoría</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Gimnasio, Mascotas..."
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#251D38] border border-slate-100 focus:bg-white dark:bg-[#1E182D] focus:border-[#6C4CF1] rounded-xl px-3 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white outline-hidden transition"
                  />
                </div>

                {/* Color Picker */}
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Color visual</label>
                  <div className="flex flex-wrap gap-2">
                    {["#6C4CF1", "#FF9142", "#FF6B6B", "#3FCF8E", "#F5B700", "#3EC6E0", "#EC4899", "#3B82F6", "#EF4444", "#10B981"].map((color) => {
                      const isSelected = newCatColor === color;
                      return (
                        <button
                          type="button"
                          key={color}
                          onClick={() => setNewCatColor(color)}
                          className="w-7 h-7 rounded-full flex items-center justify-center transition border border-transparent active:scale-90"
                          style={{ backgroundColor: color }}
                        >
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Icon Picker */}
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Icono representativo</label>
                  <div className="grid grid-cols-6 gap-2 bg-slate-50 dark:bg-[#251D38] p-2 rounded-2xl border border-slate-100">
                    {[
                      { id: "Utensils", icon: Utensils },
                      { id: "Car", icon: Car },
                      { id: "Film", icon: Film },
                      { id: "ShoppingBag", icon: ShoppingBag },
                      { id: "Zap", icon: Zap },
                      { id: "HeartPulse", icon: HeartPulse },
                      { id: "Briefcase", icon: Briefcase },
                      { id: "Laptop", icon: Laptop },
                      { id: "CreditCard", icon: CreditCard },
                      { id: "PiggyBank", icon: PiggyBank },
                      { id: "BookOpen", icon: BookOpen },
                      { id: "Home", icon: Home },
                      { id: "Receipt", icon: Receipt },
                      { id: "TrendingUp", icon: TrendingUp },
                      { id: "Grid", icon: Grid }
                    ].map(({ id, icon: IconComponent }) => {
                      const isSelected = newCatIcon === id;
                      return (
                        <button
                          type="button"
                          key={id}
                          onClick={() => setNewCatIcon(id)}
                          className={`p-2 rounded-xl flex items-center justify-center transition ${
                            isSelected
                              ? "bg-[#6C4CF1] text-white"
                              : "text-slate-400 hover:text-slate-600 bg-white dark:bg-[#1E182D] hover:bg-slate-50 dark:bg-[#251D38] border border-slate-100"
                          }`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Save Button */}
                <button
                  type="submit"
                  className="w-full py-3 bg-[#6C4CF1] text-white rounded-xl text-xs font-extrabold shadow-md hover:bg-opacity-95 transition"
                >
                  Crear Categoría
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
