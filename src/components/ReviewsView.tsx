import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, MessageSquarePlus, X, Heart, Sparkles, CheckCircle } from "lucide-react";
import { AppReview } from "../types";

interface ReviewsViewProps {
  reviews: AppReview[];
  onAddReview: (review: Omit<AppReview, "id" | "date">) => void;
  onBack?: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  reviews,
  onAddReview,
  onBack,
  showToast,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showThankYou, setShowThankYou] = useState(false);

  // Calculate aggregates
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      showToast ? showToast("Por favor llena todos los campos de la reseña.", "error") : alert("Por favor llena todos los campos de la reseña.");
      return;
    }

    onAddReview({
      userName: name.trim(),
      rating,
      comment: comment.trim(),
    });

    setName("");
    setRating(5);
    setComment("");
    setShowForm(false);
    setShowThankYou(true);
    setTimeout(() => setShowThankYou(false), 3000);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="reviews-view-container">
      {/* Header */}
      <div className="flex items-center justify-between" id="reviews-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="reviews-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus">Reseñas de la App</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium font-plus">Tu opinión hace crecer la plataforma</span>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition shadow-sm ${
            showForm ? "bg-[#FF6B6B] text-white" : "bg-[#EDE7FC] text-[#6C4CF1]"
          }`}
          id="toggle-create-review-btn"
        >
          {showForm ? <X className="w-5 h-5" /> : <MessageSquarePlus className="w-5 h-5" />}
        </button>
      </div>

      {/* Aggregate Score Widget */}
      <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-sm flex items-center justify-between" id="reviews-aggregate-card">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider block">Calificación Promedio</span>
          <div className="flex items-baseline space-x-1">
            <span className="text-3xl font-black text-[#1D1533] dark:text-white tracking-tight">{avgRating.toFixed(1)}</span>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-semibold">/ 5.0</span>
          </div>
          <span className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] font-semibold block">{totalReviews} calificaciones de la comunidad</span>
        </div>

        <div className="flex flex-col items-center space-y-1 bg-amber-50 rounded-2xl p-3.5">
          <div className="flex space-x-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= Math.round(avgRating) ? "text-amber-400 fill-amber-400" : "text-slate-200"
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] font-extrabold text-amber-700 uppercase tracking-wider mt-1">¡Súper valorado!</span>
        </div>
      </div>

      {/* Floating thank you confirmation */}
      <AnimatePresence>
        {showThankYou && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-[#3FCF8E] text-white rounded-2xl p-4 flex items-center space-x-3 shadow-md"
            id="review-thank-you"
          >
            <CheckCircle className="w-5 h-5 shrink-0" />
            <div className="flex-1">
              <h5 className="text-xs font-black">¡Muchas gracias por tu reseña!</h5>
              <p className="text-[10px] text-white/90 font-medium">Tus comentarios nos ayudan a seguir innovando en Finanzas+.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Write a Review Toggle Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
            id="create-review-form"
          >
            <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-xs font-black text-slate-800 flex items-center space-x-1.5 border-b border-slate-50 pb-2">
                <Heart className="text-red-500 w-4 h-4 fill-red-500" />
                <span>Escribe tu opinión de Finanzas+</span>
              </h3>

              {/* Stars selection row */}
              <div className="flex flex-col space-y-1.5 items-center justify-center py-2 bg-slate-50 dark:bg-[#251D38]/50 rounded-2xl border border-slate-100">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Tu Calificación</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((s) => {
                    const active = s <= rating;
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setRating(s)}
                        className="transition transform active:scale-90"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            active ? "text-amber-400 fill-amber-400" : "text-slate-300 hover:text-amber-200"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Tu Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Sofía Ruiz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-semibold"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Comentarios</label>
                <textarea
                  required
                  rows={3}
                  placeholder="¿Qué te gusta de la app? ¿Qué deberíamos añadir?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-medium resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#6C4CF1] text-white rounded-xl text-xs font-black shadow-md hover:bg-opacity-95 transition"
              >
                Enviar Comentarios
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews feed */}
      <div className="space-y-3.5" id="reviews-feed">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-4 flex flex-col space-y-2.5 shadow-xs"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-full bg-violet-100 text-[#6C4CF1] font-bold flex items-center justify-center text-xs">
                  {r.userName.substring(0, 1).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#1D1533] dark:text-white">{r.userName}</h4>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] font-medium">{r.date}</span>
                </div>
              </div>

              <div className="flex space-x-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= r.rating ? "text-amber-400 fill-amber-400" : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-medium leading-relaxed bg-slate-50 dark:bg-[#251D38] p-2.5 rounded-xl border border-slate-100/50">
              "{r.comment}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
