import { useState, useEffect } from "react";
import { t, toLocalizedDigits, withText } from "../lib/lang";
import { IconArt } from "../components/IconArt";
import { CHOICE_IDLE, GHOST_BUTTON, LINK_BUTTON, SELECTED, SUBMIT, SMALL_BUTTON } from "../lib/ui";
import { Trail } from "../components/ArticleArt";
import { PrivacyNote } from "../components/PrivacyNote";
import { SlideCarousel, SlideJump } from "../components/SlideCarousel";
import { useLeadForm } from "../hooks/useLeadForm";
import { useFormDraft } from "../hooks/useFormDraft";
import { ClientOnly } from "../components/ClientOnly";
import { FieldError } from "../components/FieldError";
import { IconInput } from "../components/IconInput";
import { LIMITS } from "../lib/validation";
import { CONSULTATION_TOPICS, CONTACT, LINKEDIN_URL, TIME_SLOTS, isDayOff } from "../lib/option";
import { VIEW_IDS } from "../lib/views";
import { SlideHero } from "../components/SlideHero";
import { TabPanels } from "../components/IconTabs";
function LocationArt() {
  return <svg aria-hidden="true" viewBox="0 0 120 80" fill="none" className="w-full max-w-[14rem] rounded-lg border border-slate-700 bg-slate-950 text-slate-600">
      <path d="M0 22 H120 M0 58 H120 M28 0 V80 M92 0 V80" stroke="currentColor" strokeWidth="5" />
      <path d="M0 40 H120 M60 0 V80" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" />
      <circle cx="60" cy="42" r="13" stroke="rgb(var(--theme-glow-rgb))" strokeWidth="1.5" className="art-beat" />
      <g className="art-nudge">
        <path d="M60 42 c-12-12-8-24 0-24 s12 12 0 24Z" className="fill-slate-200" />
        <circle cx="60" cy="28" r="3.5" className="fill-slate-950" />
      </g>
    </svg>;
}
const choice = (active) => active ? `${SELECTED} font-bold` : CHOICE_IDLE;
const FORMATS = [["online", "video", "contact.online"], ["office", "building", "contact.office"]];
function getNextWorkingDays(count) {
  const days = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    if (!isDayOff(new Date(`${cursor.toLocaleDateString("en-CA")}T00:00:00Z`))) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
const ContactView = ({ lang, onOpenProposalModal, onOpenCatalogModal, onNavigate }) => {
  const topics = withText(lang, "content.topics", CONSULTATION_TOPICS);
  const formTab = useState("book");
  const message = useLeadForm(lang);
  const booking = useLeadForm(lang);
  const [formData, setFormData, clearDraft] = useFormDraft("persol_draft_contact", { name: "", email: "", company: "", phone: "", subject: "", message: "" });
  useEffect(() => {
    if (message.requestId) clearDraft();
  }, [message.requestId]);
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
  const bookingCard = <ClientOnly>
      <div className="w-full">
        <div className="glass-panel p-4 rounded-lg border border-slate-600/30 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-700/70 gap-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <IconArt name="calendar" />
              <span>{t(lang, "contact.book_a_30_min")}</span>
            </h2>
            <span className="hidden sm:inline text-[11px] font-mono text-slate-400 shrink-0">
              {t(lang, "contact.sat_wed_08_30")}
            </span>
          </div>

          {booking.requestId ?<div role="status" className="text-center py-6 space-y-3.5 os-packet-in">
              <IconArt name="check-circle" size="xl" className="mx-auto animate-bounce" />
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
    className={GHOST_BUTTON}
  >
                  {t(lang, "contact.reschedule_book_another")}
                </button>
                <button
    type="button"
    onClick={onOpenProposalModal}
    className={SMALL_BUTTON}
  >
                  {t(lang, "contact.submit_project_brief")}
                </button>
              </div>
            </div> : <form noValidate onSubmit={handleBookConsultation} className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-3 items-start text-xs font-sans">
              <div className="space-y-3">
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
      className={`py-2 px-1.5 rounded-lg border text-center transition cursor-pointer ${choice(isSelected)} ${isSelected ? "shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.2)]" : ""}`}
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
      className={`py-1.5 px-2 rounded-lg border text-xs transition ${isBooked ? "bg-slate-900/60 border-slate-800/60 text-slate-500 opacity-45 cursor-not-allowed line-through" : `${choice(isSelected)} cursor-pointer`}`}
      title={isBooked ? t(lang, "contact.already_booked"): displaySlot}
    >
                        {displaySlot}
                      </button>;
  })}
                </div>
              </div>


              <div className="space-y-3">
                <div role="group" aria-labelledby="booking-topic" className="space-y-1">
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
      className={`py-1.5 px-2 rounded-lg border text-[11px] transition cursor-pointer truncate ${choice(active)}`}
    >
                          {topic.label}
                        </button>;
  })}
                  </div>
                </div>

                <div role="group" aria-labelledby="booking-format" className="space-y-1">
                  <span id="booking-format" className="block text-[13px] font-semibold text-slate-200">
                    {t(lang, "contact.format")}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {FORMATS.map(([id, icon, key]) => <button
      key={id}
      type="button"
      aria-pressed={meetingFormat === id}
      onClick={() => setMeetingFormat(id)}
      className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 transition cursor-pointer ${choice(meetingFormat === id)}`}
    >
                        <IconArt name={icon} size="xs" />
                        <span>{t(lang, key)}</span>
                      </button>)}
                  </div>
                </div>
              </div>
              </div>

              <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[["name", "text", "user", t(lang, "contact.your_full_name")], ["company", "text", "building", t(lang, "proposal.company_placeholder")], ["email", "email", "mail", "name@company.com"], ["phone", "tel", "call", "09123456789"]].map(([field, type, icon, placeholder]) => <IconInput
                    key={field}
                    name={field}
                    required
                    icon={icon}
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
                <IconArt name="calendar" still className="text-slate-950" />
                <span>
                  {`${t(lang, "contact.confirm_call")} (${formattedSelectedDate} ${t(lang, "contact.time_joiner")} ${formattedSelectedTime})`}
                </span>
              </button>
              <PrivacyNote lang={lang} />
              </div>
            </form>}
        </div>
      </div>
      </ClientOnly>;
  const details = <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="icon-tile p-2.5">
                <IconArt name="location" />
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
              <div className="icon-tile p-2.5">
                <IconArt name="call" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.phone_line")}
                </span>
                <a href={`tel:${CONTACT.localPhone}`} className="font-mono text-sm font-bold text-white hover:underline inline-block py-0.5 -my-0.5">
                  {t(lang, "contact.021_79885_ext_106")}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="icon-tile p-2.5">
                <IconArt name="mail" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-slate-400 block mb-1">
                  {t(lang, "contact.official_email")}
                </span>
                <a href={`mailto:${CONTACT.email}`} dir="ltr" className="font-mono text-sm font-bold text-white hover:underline inline-block py-0.5 -my-0.5">
                  {CONTACT.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 hover:border-slate-500 transition-colors">
              <div className="icon-tile p-2.5">
                <IconArt name="clock" />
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
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t("fa", "contact.tehran_elahiyeh_bidar_st"))}`} target="_blank" rel="noopener noreferrer" className="glass-panel p-3 rounded-lg border border-slate-700 hover:border-slate-400 transition flex flex-col items-center justify-center gap-2 text-xs font-bold text-white">
            <LocationArt />
            <span className="flex items-center gap-1.5"><IconArt name="location" />{t(lang, "visit.map")}</span>
          </a>
        </div>;
  const messageCard = <div className="w-full">
        <div className="glass-panel p-4 rounded-lg border border-slate-600/30">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-700/70">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <IconArt name="send" />
              <span>{t(lang, "contact.send_direct_message")}</span>
            </h2>
          </div>

          {message.requestId ?<div role="status" className="text-center py-8 space-y-3 os-packet-in">
              <IconArt name="check-circle" size="xl" className="mx-auto animate-bounce" />
              <h3 className="text-base font-bold text-white">
                {t(lang, "contact.message_sent_successfully")}
              </h3>
              <p className="text-xs text-slate-300">
                {t(lang, "contact.we_will_respond_to")}
              </p>
              <button
    type="button"
    onClick={message.reset}
    className={`mt-2 ${GHOST_BUTTON}`}
  >
                {t(lang, "contact.send_another_message")}
              </button>
            </div> : <form noValidate onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-3 items-start text-xs font-sans">
              <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <IconInput name="name" required icon="user" label={t(lang, "contact.your_name")} error={message.fieldErrors.name} type="text" value={formData.name} maxLength={LIMITS.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t(lang, "contact.full_name")} />
                <IconInput name="email" required icon="mail" label={t(lang, "contact.email")} error={message.fieldErrors.email} type="email" value={formData.email} maxLength={LIMITS.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="name@company.com" />
                <IconInput name="company" required icon="building" label={t(lang, "proposal.company")} error={message.fieldErrors.company} type="text" value={formData.company} maxLength={LIMITS.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} placeholder={t(lang, "proposal.company_placeholder")} />
                <IconInput name="phone" required icon="call" label={t(lang, "proposal.phone")} error={message.fieldErrors.phone} type="tel" value={formData.phone} maxLength={LIMITS.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="09123456789" />
              </div>

              <IconInput label={t(lang, "contact.subject")} type="text" value={formData.subject} maxLength={150} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} placeholder={t(lang, "contact.subject_2")} />
              </div>

              <div className="space-y-3">
              <IconInput as="textarea" lang={lang} rows={5} label={t(lang, "contact.message")} error={message.fieldErrors.details} value={formData.message} maxLength={1800} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder={t(lang, "contact.write_your_message")} />

              <FieldError message={message.error} />
              <button
    disabled={message.loading}
    type="submit"
    className={SUBMIT}
  >
                <IconArt name="send" still className="text-slate-950" />
                <span>{t(lang, "contact.send_message")}</span>
              </button>
              <PrivacyNote lang={lang} />
              </div>
            </form>}
        </div>
      </div>;
  return <SlideCarousel>
      <div className="space-y-4 w-full">
        <SlideHero icon="call" chip={t(lang, "contact.contact_persol_business")} title={t(lang, "contact.contact_us_digital_transformation")} body={t(lang, "contact.get_in_touch_with")}>
          <SlideJump to={1} onClick={() => formTab[1]("book")} className={SMALL_BUTTON}>
            <IconArt name="calendar" size="xs" still />
            <span>{t(lang, "visit.book")}</span>
          </SlideJump>
          <button type="button" onClick={onOpenProposalModal} className={LINK_BUTTON}>
            <IconArt name="send" size="xs" still />
            <span>{t(lang, "contact.request_project_proposal")}</span>
          </button>
          <button type="button" onClick={onOpenCatalogModal} className={LINK_BUTTON}>
            <IconArt name="download" size="xs" still />
            <span>{t(lang, "visit.catalog")}</span>
          </button>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={LINK_BUTTON}>
            <IconArt name="external" size="xs" still />
            <span>{t(lang, "visit.linkedin")}</span>
          </a>
        </SlideHero>
        {details}
        <Trail steps={withText(lang, "visit.steps", ["send", "call", "users"].map((icon, id) => ({ id, icon })))} />
        <nav aria-label={t(lang, "visit.sitemap")} className="flex flex-wrap items-center justify-center gap-2 text-[11px]">
          <span className="font-bold text-slate-400">{t(lang, "visit.sitemap")}</span>
          {VIEW_IDS.map((id) => <button key={id} type="button" onClick={() => onNavigate(id)} className={LINK_BUTTON}>{t(lang, `content.nav.${id}.label`)}</button>)}
        </nav>
      </div>

      <div className="space-y-4 w-full">
        <TabPanels control={formTab} tabs={[{ id: "book", art: "calendar", label: t(lang, "visit.book"), content: bookingCard }, { id: "message", art: "mail", label: t(lang, "visit.message"), content: messageCard }]} />
      </div>
    </SlideCarousel>;
};
export {
  ContactView
};
