import { useState, useEffect } from "react";
import { pickLang, t, toLocalizedDigits, withText } from "../lib/lang";
import { PhoneCall, MapPin, Mail, Send, CheckCircle2, Clock, Calendar, Video, Building2, User, Phone } from "lucide-react";
import { SUBMIT } from "../lib/ui";
import { SlideCarousel } from "../components/SlideCarousel";
import { useLeadForm } from "../hooks/useLeadForm";
import { ClientOnly } from "../components/ClientOnly";
import { FieldError } from "../components/FieldError";
import { IconInput } from "../components/IconInput";
import { LIMITS } from "../lib/validation";
import { CONSULTATION_TOPICS, TIME_SLOTS } from "../lib/option";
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
  const message = useLeadForm(lang);
  const booking = useLeadForm(lang);
  const [formData, setFormData] = useState({ name: "", email: "", company: "", phone: "", subject: "", message: "" });
  const workingDays = getNextWorkingDays(5);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [selectedTime, setSelectedTime] = useState("10:30");
  const [selectedTopic, setSelectedTopic] = useState("bi");
  const [meetingFormat, setMeetingFormat] = useState("online");
  const [bookingGuest, setBookingGuest] = useState({ name: "", company: "", email: "", phone: "" });
  const locale = t(lang, "clock.locale");
  const [takenSlots, setTakenSlots] = useState([]);
  useEffect(() => {
    if (booking.requestId) return;
    fetch("/api/booking")
      .then((res) => res.json())
      .then((data) => setTakenSlots(data.taken || []))
      .catch(() => {});
  }, [booking.requestId, booking.error]);
  const selectedDate = workingDays[selectedDayIdx];
  const dateKey = selectedDate.toLocaleDateString("en-CA");
  const isTaken = (slot) => !booking.requestId && takenSlots.includes(`${dateKey} ${slot}`);
  const activeTime = isTaken(selectedTime) ? TIME_SLOTS.find((slot) => !isTaken(slot)) : selectedTime;
  const handleSubmit = (e) => {
    e.preventDefault();
    const { message: details, ...contact } = formData;
    message.send({ ...contact, form: "message", details: details.trim() || "-" });
  };
  const handleBookConsultation = (e) => {
    e.preventDefault();
    if (!activeTime) return;
    setSelectedTime(activeTime);
    const { service } = CONSULTATION_TOPICS.find((item) => item.id === selectedTopic);
    booking.send({ ...bookingGuest, form: "booking", service, meetingDate: dateKey, meetingTime: activeTime, meetingFormat });
  };
  const formattedSelectedDate = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(selectedDate);
  const formattedSelectedTime = activeTime ? toLocalizedDigits(activeTime, lang) : "—";
  const activeTopicObj = topics.find((t) => t.id === selectedTopic) || topics[0];
  return <SlideCarousel>
      

      <div className="relative glass-panel p-6 sm:p-8 rounded-lg border border-slate-600/30 overflow-hidden space-y-3 w-full">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-600/15 text-slate-200 text-xs font-mono border border-slate-300/30">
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


      <ClientOnly>
      <div className="w-full max-w-3xl mx-auto">
        <div className="glass-panel p-5 sm:p-6 rounded-lg border border-slate-600/30 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/70 gap-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t(lang, "contact.book_a_30_min")}</span>
            </h2>
            <span className="hidden sm:inline text-[11px] font-mono text-slate-400 shrink-0">
              {t(lang, "contact.sat_wed_08_30")}
            </span>
          </div>

          {booking.requestId ?<div role="status" className="text-center py-6 space-y-3.5 os-packet-in">
              <CheckCircle2 className="w-11 h-11 text-slate-300 mx-auto animate-bounce" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  {t(lang, "contact.discovery_meeting_reserved")}
                </h3>
                <p className="text-xs text-slate-300">
                  {t(lang, "contact.a_calendar_invite_and")}
                </p>
              </div>

              <div className="max-w-md mx-auto p-3.5 rounded-lg bg-slate-950/70 border border-slate-700/80 grid grid-cols-2 gap-2.5 text-xs text-start">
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
                  <span className="font-mono text-white truncate block">{bookingGuest.phone}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
    type="button"
    onClick={() => {
      booking.reset();
      setBookingGuest({ name: "", company: "", email: "", phone: "" });
    }}
    className="py-2 px-4 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold cursor-pointer"
  >
                  {t(lang, "contact.reschedule_book_another")}
                </button>
                <button
    type="button"
    onClick={onOpenProposalModal}
    className="py-2 px-4 rounded-lg bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs cursor-pointer"
  >
                  {t(lang, "contact.submit_project_brief")}
                </button>
              </div>
            </div> : <form noValidate onSubmit={handleBookConsultation} className="space-y-3 text-xs font-sans">

              <div role="group" aria-labelledby="booking-day" className="space-y-1.5">
                <span id="booking-day" className="block text-[13px] font-semibold text-slate-200">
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
      aria-pressed={isSelected}
      onClick={() => setSelectedDayIdx(idx)}
      className={`py-2 px-1.5 rounded-lg border text-center transition cursor-pointer ${isSelected ? "bg-slate-200 text-slate-950 border-white font-bold shadow-[0_0_12px_rgba(255,255,255,0.2)]" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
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


              <div role="group" aria-labelledby="booking-time" className="space-y-1.5">
                <span id="booking-time" className="block text-[13px] font-semibold text-slate-200">
                  {t(lang, "contact.2_select_time_slot")}
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono tabular-nums">
                  {TIME_SLOTS.map((slot) => {
    const isBooked = isTaken(slot);
    const isSelected = !isBooked && activeTime === slot;
    const displaySlot = toLocalizedDigits(slot, lang);
    return <button
      key={slot}
      type="button"
      disabled={isBooked}
      aria-pressed={isSelected}
      aria-label={isBooked ? `${displaySlot} ${t(lang, "a11y.booked")}` : undefined}
      onClick={() => setSelectedTime(slot)}
      className={`py-1.5 px-2 rounded-lg border text-xs transition ${isBooked ? "bg-slate-900/60 border-slate-800/60 text-slate-500 opacity-45 cursor-not-allowed line-through" : isSelected ? "bg-slate-200 text-slate-950 border-white font-bold cursor-pointer" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500 cursor-pointer"}`}
      title={isBooked ? t(lang, "contact.already_booked"): displaySlot}
    >
                        {displaySlot}
                      </button>;
  })}
                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                <div role="group" aria-labelledby="booking-topic" className="md:col-span-8 space-y-1">
                  <span id="booking-topic" className="block text-[13px] font-semibold text-slate-200">
                    {t(lang, "contact.3_consultation_topic")}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {topics.map((topic) => {
    const active = selectedTopic === topic.id;
    return <button
      key={topic.id}
      type="button"
      aria-pressed={active}
      onClick={() => setSelectedTopic(topic.id)}
      className={`py-1.5 px-2 rounded-lg border text-[11px] transition cursor-pointer truncate ${active ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
    >
                          {topic.label}
                        </button>;
  })}
                  </div>
                </div>

                <div role="group" aria-labelledby="booking-format" className="md:col-span-4 space-y-1">
                  <span id="booking-format" className="block text-[13px] font-semibold text-slate-200">
                    {t(lang, "contact.format")}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
    type="button"
    aria-pressed={meetingFormat === "online"}
    onClick={() => setMeetingFormat("online")}
    className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 transition cursor-pointer ${meetingFormat === "online" ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
  >
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span>{t(lang, "contact.online")}</span>
                    </button>
                    <button
    type="button"
    aria-pressed={meetingFormat === "office"}
    onClick={() => setMeetingFormat("office")}
    className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 transition cursor-pointer ${meetingFormat === "office" ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
  >
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{t(lang, "contact.office")}</span>
                    </button>
                  </div>
                </div>
              </div>


              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[["name", "text", User, t(lang, "contact.your_full_name")], ["company", "text", Building2, t(lang, "proposal.company_placeholder")], ["email", "email", Mail, "name@company.com"], ["phone", "tel", Phone, "09123456789"]].map(([field, type, Icon, placeholder]) => <IconInput
                    key={field}
                    name={field}
                    required
                    Icon={Icon}
                    label={t(lang, `proposal.${field}`)}
                    error={booking.fieldErrors[field]}
                    type={type}
                    value={bookingGuest[field]}
                    maxLength={LIMITS[field]}
                    placeholder={placeholder}
                    onChange={(e) => setBookingGuest({ ...bookingGuest, [field]: e.target.value })}
                  />)}
              </div>

              <FieldError message={booking.error} />
              <button
    disabled={booking.loading || !activeTime}
    type="submit"
    className={SUBMIT}
  >
                <Calendar className="w-4 h-4 text-slate-950" />
                <span>
                  {`${t(lang, "contact.confirm_call")} (${formattedSelectedDate} ${t(lang, "contact.time_joiner")} ${formattedSelectedTime})`}
                </span>
              </button>
            </form>}
        </div>
      </div>
      </ClientOnly>


      <div className="w-full max-w-3xl mx-auto">
        <div className="glass-panel p-5 sm:p-6 rounded-lg border border-slate-600/30 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/70">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t(lang, "contact.contact_details")}</span>
            </h2>
            <span className="text-xs font-mono text-slate-400">
              {t(lang, "contact.direct_channels")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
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

            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.phone_line")}
                </span>
                <a href="tel:02179885" className="font-mono text-sm font-bold text-white hover:underline inline-block py-0.5 -my-0.5">
                  {t(lang, "contact.021_79885_ext_106")}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.official_email")}
                </span>
                <a href="mailto:info@persolbs.com" dir="ltr" className="font-mono text-sm font-bold text-white hover:underline inline-block py-0.5 -my-0.5">
                  info@persolbs.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="p-2.5 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-600/40 shrink-0">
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
    className={SUBMIT}
  >
              <Send className="w-4 h-4 text-slate-950" />
              <span>{t(lang, "contact.request_project_proposal")}</span>
            </button>
          </div>
        </div>
      </div>


      <div className="w-full max-w-2xl mx-auto">
        <div className="glass-panel p-5 sm:p-6 rounded-lg border border-slate-600/30">
          <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-700/70">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t(lang, "contact.send_direct_message")}</span>
            </h2>
          </div>

          {message.requestId ?<div role="status" className="text-center py-8 space-y-3 os-packet-in">
              <CheckCircle2 className="w-11 h-11 text-slate-300 mx-auto animate-bounce" />
              <h3 className="text-base font-bold text-white">
                {t(lang, "contact.message_sent_successfully")}
              </h3>
              <p className="text-xs text-slate-300">
                {t(lang, "contact.we_will_respond_to")}
              </p>
              <button
    type="button"
    onClick={() => {
      message.reset();
      setFormData({ name: "", email: "", company: "", phone: "", subject: "", message: "" });
    }}
    className="mt-2 py-2 px-4 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold cursor-pointer"
  >
                {t(lang, "contact.send_another_message")}
              </button>
            </div> : <form noValidate onSubmit={handleSubmit} className="space-y-3 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <IconInput name="name" required Icon={User} label={t(lang, "contact.your_name")} error={message.fieldErrors.name} type="text" value={formData.name} maxLength={LIMITS.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t(lang, "contact.full_name")} />
                <IconInput name="email" required Icon={Mail} label={t(lang, "contact.email")} error={message.fieldErrors.email} type="email" value={formData.email} maxLength={LIMITS.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="name@company.com" />
                <IconInput name="company" required Icon={Building2} label={t(lang, "proposal.company")} error={message.fieldErrors.company} type="text" value={formData.company} maxLength={LIMITS.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} placeholder={t(lang, "proposal.company_placeholder")} />
                <IconInput name="phone" required Icon={Phone} label={t(lang, "proposal.phone")} error={message.fieldErrors.phone} type="tel" value={formData.phone} maxLength={LIMITS.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="09123456789" />
              </div>

              <IconInput label={t(lang, "contact.subject")} type="text" value={formData.subject} maxLength={150} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} placeholder={t(lang, "contact.subject_2")} />

              <IconInput as="textarea" lang={lang} rows={5} label={t(lang, "contact.message")} error={message.fieldErrors.details} value={formData.message} maxLength={1800} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder={t(lang, "contact.write_your_message")} />

              <FieldError message={message.error} />
              <button
    disabled={message.loading}
    type="submit"
    className={SUBMIT}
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
