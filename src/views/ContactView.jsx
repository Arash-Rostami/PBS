import { useState, useMemo } from "react";
import { pickLang, t, toLocalizedDigits, withText } from "../lib/lang";
import { PhoneCall, MapPin, Mail, Send, CheckCircle2, Clock, Calendar, Video, Building2 } from "lucide-react";
import { SlideCarousel } from "../components/SlideCarousel";
const TIME_SLOTS = ["09:00", "10:30", "12:00", "14:00", "15:30", "16:30"];
const CONSULTATION_TOPICS = [
  { id: "ai" },
  { id: "bi" },
  { id: "web" },
  { id: "bpm" }
];
function getNextWorkingDays(count) {
  const days = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 4 && dayOfWeek !== 5) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
const ContactView = ({ lang, onOpenProposalModal }) => {
  const topics = withText(lang, "content.topics", CONSULTATION_TOPICS);
  const [msgSent, setMsgSent] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const workingDays = useMemo(() => getNextWorkingDays(5), []);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [selectedTime, setSelectedTime] = useState("10:30");
  const [selectedTopic, setSelectedTopic] = useState("bi");
  const [meetingFormat, setMeetingFormat] = useState("online");
  const [bookingGuest, setBookingGuest] = useState({ name: "", contact: "" });
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const locale = t(lang, "clock.locale");
  const bookedSlotForDay = TIME_SLOTS[(selectedDayIdx * 2 + 1) % TIME_SLOTS.length];
  const handleSelectDay = (idx) => {
    setSelectedDayIdx(idx);
    const unavailable = TIME_SLOTS[(idx * 2 + 1) % TIME_SLOTS.length];
    if (selectedTime === unavailable) {
      const firstOpen = TIME_SLOTS.find((slot) => slot !== unavailable) || TIME_SLOTS[0];
      setSelectedTime(firstOpen);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setMsgSent(true);
  };
  const handleBookConsultation = (e) => {
    e.preventDefault();
    if (!bookingGuest.name.trim() || !bookingGuest.contact.trim()) return;
    setBookingConfirmed(true);
  };
  const selectedDate = workingDays[selectedDayIdx];
  const formattedSelectedDate = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(selectedDate);
  const formattedSelectedTime = toLocalizedDigits(selectedTime, lang);
  const activeTopicObj = topics.find((t) => t.id === selectedTopic) || topics[0];
  return <SlideCarousel>
      

      <div className="relative glass-panel p-6 sm:p-8 rounded-xl border border-slate-600/30 overflow-hidden space-y-3 w-full">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-600/15 text-slate-200 text-xs font-mono border border-slate-300/30">
          <PhoneCall className="w-4 h-4 text-slate-300" />
          <span>{t(lang, "contact.contact_persol_business")}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
          {t(lang, "contact.contact_us_digital_transformation")}
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed hover-electric-vibrate">
          {t(lang, "contact.get_in_touch_with")}
        </p>
      </div>


      <div className="w-full max-w-3xl mx-auto">
        <div className="glass-panel p-5 sm:p-6 rounded-xl border border-slate-600/30 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/70 gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t(lang, "contact.book_a_30_min")}</span>
            </h3>
            <span className="hidden sm:inline text-[11px] font-mono text-slate-400 shrink-0">
              {t(lang, "contact.sat_wed_08_30")}
            </span>
          </div>

          {bookingConfirmed ? <div className="text-center py-6 space-y-3.5 os-packet-in">
              <CheckCircle2 className="w-11 h-11 text-slate-300 mx-auto animate-bounce" />
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">
                  {t(lang, "contact.discovery_meeting_reserved")}
                </h4>
                <p className="text-xs text-slate-300">
                  {t(lang, "contact.a_calendar_invite_and")}
                </p>
              </div>

              <div className="max-w-md mx-auto p-3.5 rounded-xl bg-slate-950/70 border border-slate-700/80 grid grid-cols-2 gap-2.5 text-xs text-start">
                <div>
                  <span className="text-[10px] text-slate-400 block">{t(lang, "contact.date_time")}</span>
                  <span className="font-bold text-white font-mono">
                    {formattedSelectedDate} · {formattedSelectedTime}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">{t(lang, "contact.topic_format")}</span>
                  <span className="font-bold text-white">
                    {activeTopicObj.label} ·{" "}
                    {meetingFormat === "online" ? t(lang, "contact.online"): t(lang, "contact.in_office")}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">{t(lang, "contact.attendee")}</span>
                  <span className="font-semibold text-white truncate block">{bookingGuest.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">{t(lang, "contact.contact")}</span>
                  <span className="font-mono text-white truncate block">{bookingGuest.contact}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
    type="button"
    onClick={() => {
      setBookingConfirmed(false);
      setBookingGuest({ name: "", contact: "" });
    }}
    className="py-2 px-4 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold cursor-pointer"
  >
                  {t(lang, "contact.reschedule_book_another")}
                </button>
                <button
    type="button"
    onClick={onOpenProposalModal}
    className="py-2 px-4 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs cursor-pointer"
  >
                  {t(lang, "contact.submit_project_brief")}
                </button>
              </div>
            </div> : <form onSubmit={handleBookConsultation} className="space-y-3 text-xs font-sans">

              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold text-slate-400">
                  {t(lang, "contact.1_select_working_day")}
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {workingDays.map((day, idx) => {
    const isSelected = idx === selectedDayIdx;
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(day);
    const dayNum = new Intl.DateTimeFormat(locale, { day: "numeric" }).format(day);
    const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(day);
    return <button
      key={idx}
      type="button"
      onClick={() => handleSelectDay(idx)}
      className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${isSelected ? "bg-slate-200 text-slate-950 border-white font-bold shadow-[0_0_12px_rgba(255,255,255,0.2)]" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
    >
                        <span className={`block text-[10px] ${isSelected ? "opacity-80" : "text-slate-400"}`}>
                          {weekday}
                        </span>
                        <span className="block text-sm font-black font-mono tabular-nums leading-tight my-0.5">
                          {dayNum}
                        </span>
                        <span className={`block text-[10px] ${isSelected ? "opacity-80" : "text-slate-400"}`}>
                          {month}
                        </span>
                      </button>;
  })}
                </div>
              </div>


              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold text-slate-400">
                  {t(lang, "contact.2_select_time_slot")}
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono tabular-nums">
                  {TIME_SLOTS.map((slot) => {
    const isBooked = slot === bookedSlotForDay;
    const isSelected = !isBooked && selectedTime === slot;
    const displaySlot = toLocalizedDigits(slot, lang);
    return <button
      key={slot}
      type="button"
      disabled={isBooked}
      onClick={() => setSelectedTime(slot)}
      className={`py-1.5 px-2 rounded-xl border text-xs transition-all ${isBooked ? "bg-slate-900/60 border-slate-800/60 text-slate-500 opacity-45 cursor-not-allowed line-through" : isSelected ? "bg-slate-200 text-slate-950 border-white font-bold cursor-pointer" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500 cursor-pointer"}`}
      title={isBooked ? t(lang, "contact.already_booked"): displaySlot}
    >
                        {displaySlot}
                      </button>;
  })}
                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                <div className="md:col-span-8 space-y-1">
                  <span className="block text-[11px] font-semibold text-slate-400">
                    {t(lang, "contact.3_consultation_topic")}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {topics.map((topic) => {
    const active = selectedTopic === topic.id;
    return <button
      key={topic.id}
      type="button"
      onClick={() => setSelectedTopic(topic.id)}
      className={`py-1.5 px-2 rounded-xl border text-[11px] transition-all cursor-pointer truncate ${active ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
    >
                          {topic.label}
                        </button>;
  })}
                  </div>
                </div>

                <div className="md:col-span-4 space-y-1">
                  <span className="block text-[11px] font-semibold text-slate-400">
                    {t(lang, "contact.format")}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
    type="button"
    onClick={() => setMeetingFormat("online")}
    className={`py-1.5 px-2 rounded-xl border text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer ${meetingFormat === "online" ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
  >
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span>{t(lang, "contact.online")}</span>
                    </button>
                    <button
    type="button"
    onClick={() => setMeetingFormat("office")}
    className={`py-1.5 px-2 rounded-xl border text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer ${meetingFormat === "office" ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
  >
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{t(lang, "contact.office")}</span>
                    </button>
                  </div>
                </div>
              </div>


              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
    required
    type="text"
    value={bookingGuest.name}
    onChange={(e) => setBookingGuest({ ...bookingGuest, name: e.target.value })}
    placeholder={t(lang, "contact.your_full_name")}
    className="w-full py-2 px-3 rounded-xl bg-slate-950 text-white border border-slate-700 focus:border-slate-300 focus:outline-none"
  />
                <input
    required
    type="text"
    value={bookingGuest.contact}
    onChange={(e) => setBookingGuest({ ...bookingGuest, contact: e.target.value })}
    placeholder={t(lang, "contact.email_or_phone_number")}
    className="w-full py-2 px-3 rounded-xl bg-slate-950 text-white border border-slate-700 focus:border-slate-300 focus:outline-none"
  />
              </div>

              <button
    type="submit"
    className="w-full py-2.5 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.25)] transition-all"
  >
                <Calendar className="w-4 h-4 text-slate-950" />
                <span>
                  {`${t(lang, "contact.confirm_call")} (${formattedSelectedDate} ${t(lang, "contact.time_joiner")} ${formattedSelectedTime})`}
                </span>
              </button>
            </form>}
        </div>
      </div>


      <div className="w-full max-w-3xl mx-auto">
        <div className="glass-panel p-5 sm:p-6 rounded-xl border border-slate-600/30 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/70">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t(lang, "contact.contact_details")}</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {t(lang, "contact.direct_channels")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-xl bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.main_office_address")}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white leading-relaxed block">
                  {t(lang, "contact.tehran_elahiyeh_bidar_st")}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-xl bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.phone_line")}
                </span>
                <a href="tel:02179885" className="font-mono text-sm font-bold text-white hover:underline inline-block">
                  {t(lang, "contact.021_79885_ext_106")}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-xl bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.official_email")}
                </span>
                <a href="mailto:info@persolbs.com" dir="ltr" className="font-mono text-sm font-bold text-white hover:underline inline-block">
                  info@persolbs.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-xl bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.working_hours")}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white block">
                  {t(lang, "contact.sat_wed_08_30_2")}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <button
    onClick={onOpenProposalModal}
    className="w-full py-2.5 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.25)] transition-all"
  >
              <Send className="w-4 h-4 text-slate-950" />
              <span>{t(lang, "contact.request_project_proposal")}</span>
            </button>
          </div>
        </div>
      </div>


      <div className="w-full max-w-2xl mx-auto">
        <div className="glass-panel p-5 sm:p-6 rounded-xl border border-slate-600/30">
          <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-700/70">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t(lang, "contact.send_direct_message")}</span>
            </h3>
          </div>

          {msgSent ? <div className="text-center py-8 space-y-3 os-packet-in">
              <CheckCircle2 className="w-11 h-11 text-slate-300 mx-auto animate-bounce" />
              <h4 className="text-base font-bold text-white">
                {t(lang, "contact.message_sent_successfully")}
              </h4>
              <p className="text-xs text-slate-300">
                {t(lang, "contact.we_will_respond_to")}
              </p>
              <button
    type="button"
    onClick={() => {
      setMsgSent(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }}
    className="mt-2 py-2 px-4 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold cursor-pointer"
  >
                {t(lang, "contact.send_another_message")}
              </button>
            </div> : <form onSubmit={handleSubmit} className="space-y-3 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-semibold mb-1">{t(lang, "contact.your_name")}</label>
                  <input
    required
    type="text"
    value={formData.name}
    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
    placeholder={t(lang, "contact.full_name")}
    className="w-full py-2 px-3 rounded-xl bg-slate-950 text-white border border-slate-700 focus:border-slate-300 focus:outline-none"
  />
                </div>

                <div>
                  <label className="block text-white font-semibold mb-1">{t(lang, "contact.email")}</label>
                  <input
    required
    type="email"
    value={formData.email}
    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
    placeholder="email@example.com"
    className="w-full py-2 px-3 rounded-xl bg-slate-950 text-white border border-slate-700 focus:border-slate-300 focus:outline-none"
  />
                </div>
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">{t(lang, "contact.subject")}</label>
                <input
    required
    type="text"
    value={formData.subject}
    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
    placeholder={t(lang, "contact.subject_2")}
    className="w-full py-2 px-3 rounded-xl bg-slate-950 text-white border border-slate-700 focus:border-slate-300 focus:outline-none"
  />
              </div>

              <div>
                <label className="block text-white font-semibold mb-1">{t(lang, "contact.message")}</label>
                <textarea
    required
    rows={3}
    value={formData.message}
    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
    placeholder={t(lang, "contact.write_your_message")}
    className="w-full py-2 px-3 rounded-xl bg-slate-950 text-white border border-slate-700 focus:border-slate-300 focus:outline-none resize-none"
  />
              </div>

              <button
    type="submit"
    className="w-full py-2.5 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.25)] transition-all"
  >
                <Send className="w-4 h-4 text-slate-950" />
                <span>{t(lang, "contact.send_message")}</span>
              </button>
            </form>}
        </div>
      </div>

    </SlideCarousel>;
};
export {
  ContactView
};
